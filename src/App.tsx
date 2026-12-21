import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import './App.css'
import './ios.css'
import Lessons from './next/Lessons.tsx'
import { LESSONS } from './next/lessons.ts'
import { load, save } from './next/store.ts'
import { TASKS } from './sim/tasks.ts'

const Shop = lazy(() => import('./next/Shop.tsx'))
const Classic = lazy(() => import('./Classic.tsx'))
type Tab = 'home' | 'lessons' | 'shop' | 'codes' | 'more'

const CODES = [
  ['G00', 'Быстрое перемещение'], ['G01', 'Рабочий ход по прямой'], ['G02', 'Дуга по часовой'], ['G03', 'Дуга против часовой'],
  ['G21', 'Размеры в миллиметрах'], ['G28', 'Возврат в референтную точку'], ['G54', 'Рабочая система координат'], ['G71', 'Цикл черновой обточки (Fanuc)'],
  ['G70', 'Чистовой цикл (Fanuc)'], ['G76', 'Цикл нарезания резьбы (Fanuc)'], ['G96', 'Постоянная скорость резания'], ['G97', 'Постоянные обороты'],
  ['G99', 'Подача в мм на оборот'], ['M00', 'Программный стоп'], ['M03', 'Шпиндель по часовой'], ['M04', 'Шпиндель против часовой'],
  ['M05', 'Стоп шпинделя'], ['M08', 'СОЖ включить'], ['M09', 'СОЖ выключить'], ['M30', 'Конец программы'],
]

function Codes() {
  const [query, setQuery] = useState('')
  const found = CODES.filter(c => c.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <h1>Коды</h1>
    <input className="search" placeholder="Поиск: G01 или «шпиндель»" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="list">{found.map(([code, text]) => <div key={code}><i>{code}</i><span>{text}</span></div>)}</div>
    <p className="note">Стиль Fanuc для токарного станка. На других стойках и системах G-кодов часть значений отличается. Циклы G70–G76 в тренажёре пока не работают.</p>
  </>
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [lesson, setLesson] = useState<string | null>(null)
  const [classic, setClassic] = useState(false)
  const [done, setDone] = useState<string[]>(() => load('lessons', []))
  useEffect(() => { save('lessons', done) }, [done])
  const scores = load<Record<string, number>>('scores', {})
  const solved = TASKS.filter(t => (scores[t.id] ?? 0) >= 95).length
  const percent = Math.round((done.length + solved) / (LESSONS.length + TASKS.length) * 100)
  const nextLesson = LESSONS.find(l => !done.includes(l.id))
  const go = (next: Tab) => { setTab(next); setLesson(null); window.scrollTo(0, 0) }
  const exitClassic = useCallback(() => setClassic(false), [])

  const nav = useRef({ tab, lesson, classic })
  useEffect(() => { nav.current = { tab, lesson, classic } }, [tab, lesson, classic])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const handle = CapacitorApp.addListener('backButton', () => {
      const now = nav.current
      if (now.classic) return // у классического режима свой обработчик
      if (now.lesson) setLesson(null)
      else if (now.tab !== 'home') setTab('home')
      else void CapacitorApp.exitApp()
    })
    return () => { void handle.then(h => h.remove()) }
  }, [])

  if (classic) return <Suspense fallback={null}><Classic onExit={exitClassic} /></Suspense>

  return <div className="ios">
    <main>
      {tab === 'home' && <>
        <h1>Привет 👋</h1>
        <section className="hero">
          <div className="ring" style={{ background: `conic-gradient(#fff ${percent}%, #ffffff33 0)` }}><b>{percent}%</b></div>
          <div><b>Токарь ЧПУ с нуля</b><small>Уроки {done.length}/{LESSONS.length} · детали {solved}/{TASKS.length}</small></div>
        </section>
        <div className="list">
          <button onClick={() => { go('lessons'); setLesson(nextLesson?.id ?? null) }}><i>▶</i><span><b>{nextLesson ? 'Продолжить урок' : 'Повторить уроки'}</b><small>{nextLesson?.title ?? 'Всё пройдено'}</small></span><em>›</em></button>
          <button onClick={() => go('shop')}><i>⚙</i><span><b>В мастерскую</b><small>Заготовка, резец, G-код, 3D</small></span><em>›</em></button>
        </div>
      </>}
      {tab === 'lessons' && <Lessons done={done} open={lesson} onOpen={id => { setLesson(id); window.scrollTo(0, 0) }} onDone={id => setDone(d => d.includes(id) ? d : [...d, id])} />}
      {tab === 'shop' && <Suspense fallback={<p className="loading">Открываю мастерскую…</p>}><Shop /></Suspense>}
      {tab === 'codes' && <Codes />}
      {tab === 'more' && <>
        <h1>Ещё</h1>
        <div className="list"><button onClick={() => setClassic(true)}><i>▤</i><span><b>Классический режим</b><small>Академия, фрезерный, 3D-лаборатория, справочник</small></span><em>›</em></button></div>
      </>}
    </main>
    <nav>{([['home', '⌂', 'Главная'], ['lessons', '▤', 'Уроки'], ['shop', '⚙', 'Мастерская'], ['codes', '⌕', 'Коды'], ['more', '⋯', 'Ещё']] as const).map(([id, icon, name]) =>
      <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}><span>{icon}</span>{name}</button>)}</nav>
  </div>
}
