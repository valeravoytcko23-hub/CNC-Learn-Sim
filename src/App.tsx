import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import './App.css'
import './ios.css'
import './next/precision.css'
import Lessons from './next/Lessons.tsx'
import { LESSONS } from './next/lessons.ts'
import { load, save } from './next/store.ts'

const WorkshopStudio = lazy(() => import('./next/WorkshopStudio.tsx'))
type Tab = 'home' | 'academy' | 'studio' | 'reference' | 'progress'

const REFERENCE = [
  { title: 'Станина', group: 'Конструкция', text: 'Несущая часть, которая объединяет и поддерживает основные узлы учебной модели.' },
  { title: 'Шпиндельная бабка', group: 'Конструкция', text: 'Корпусной узел, который в общей компоновке располагается в передней части токарной модели.' },
  { title: 'Суппортная группа', group: 'Конструкция', text: 'Общее название группы узлов, которую изучают по расположению и составу на схеме.' },
  { title: 'Задняя бабка', group: 'Конструкция', text: 'Отдельный узел, расположенный на противоположной стороне условной рабочей зоны.' },
  { title: 'Координатная система', group: 'Основы', text: 'Соглашение об осях и начале отсчёта, позволяющее описывать положение точки.' },
  { title: 'База отсчёта', group: 'Основы', text: 'Выбранный элемент или начало, относительно которого рассматривают размеры и положение.' },
  { title: 'Допуск', group: 'Контроль', text: 'Установленная область допустимых значений характеристики. Конкретные требования читают в документации.' },
  { title: 'Разрешение прибора', group: 'Контроль', text: 'Наименьший шаг, который прибор способен отобразить. Не равен гарантированной точности.' },
  { title: 'Погрешность', group: 'Контроль', text: 'Разница между результатом измерения и истинным значением; на практике её оценивают с учётом метода и прибора.' },
  { title: 'Режущая геометрия', group: 'Инструмент', text: 'Форма и взаимное расположение элементов режущей части. В этом справочнике изучается только терминология.' },
  { title: 'Державка', group: 'Инструмент', text: 'Корпусная часть инструмента, предназначенная для удержания рабочей части в соответствующей системе.' },
  { title: 'Ограждение', group: 'Безопасность', text: 'Элемент защитной системы, который отделяет рабочую зону. Учебная модель не оценивает его реальную эффективность.' },
]

function Reference() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Все')
  const groups = ['Все', ...new Set(REFERENCE.map(item => item.group))]
  const found = REFERENCE.filter(item => (group === 'Все' || item.group === group) && (item.title + item.text).toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <h1>Справочник</h1>
    <p className="page-lead">Краткие определения и профессиональная терминология. Материал помогает ориентироваться в понятиях, но не является инструкцией по работе с оборудованием.</p>
    <input className="search" placeholder="Найти термин…" value={query} onChange={event => setQuery(event.target.value)} />
    <div className="reference-filters">{groups.map(item => <button key={item} className={group === item ? 'on' : ''} onClick={() => setGroup(item)}>{item}</button>)}</div>
    <div className="reference-list">{found.map(item => <article className="reference-item" key={item.title}><span>{item.group}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
    {found.length === 0 && <p className="empty-state">По этому запросу ничего не найдено.</p>}
  </>
}

function Progress({ done }: { done: string[] }) {
  const percent = Math.round(done.length / LESSONS.length * 100)
  return <>
    <h1>Мой прогресс</h1>
    <section className="progress-hero"><span>ОСНОВЫ ПРОФЕССИИ</span><strong>{percent}%</strong><div><i style={{ width: percent + '%' }} /></div><p>Завершено {done.length} из {LESSONS.length} учебных тем</p></section>
    <div className="progress-list">{LESSONS.map((lesson, index) => <div key={lesson.id}><span className={done.includes(lesson.id) ? 'complete' : ''}>{done.includes(lesson.id) ? '✓' : String(index + 1).padStart(2, '0')}</span><section><b>{lesson.title}</b><small>{done.includes(lesson.id) ? 'Завершено' : 'Ещё предстоит изучить'}</small></section></div>)}</div>
    <p className="page-lead">Прогресс хранится локально на устройстве. Он не является оценкой квалификации и не подтверждает готовность к самостоятельной работе на реальном оборудовании.</p>
  </>
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [lesson, setLesson] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>(() => load('lessons', []))
  useEffect(() => { save('lessons', done) }, [done])
  const percent = Math.round(done.length / LESSONS.length * 100)
  const nextLesson = LESSONS.find(item => !done.includes(item.id))
  const go = (next: Tab) => { setTab(next); setLesson(null); window.scrollTo(0, 0) }
  const nav = useRef({ tab, lesson })
  useEffect(() => { nav.current = { tab, lesson } }, [tab, lesson])
  const exitLesson = useCallback(() => setLesson(null), [])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const handle = CapacitorApp.addListener('backButton', () => {
      const now = nav.current
      if (now.lesson) exitLesson()
      else if (now.tab !== 'home') setTab('home')
      else void CapacitorApp.exitApp()
    })
    return () => { void handle.then(listener => listener.remove()) }
  }, [exitLesson])

  return <div className="ios precision-app">
    <header className="precision-topbar">
      <div className="precision-brand"><span className="precision-mark">C<span>N</span>C</span><div><b>CNC LEARN <i>SIM</i></b><small>PERSONAL LEARNING STUDIO</small></div></div>
      <span className="precision-status"><i /> OFFLINE READY</span>
    </header>
    <main>
      {tab === 'home' && <>
        <div className="home-eyebrow">ТВОЯ УЧЕБНАЯ СРЕДА</div>
        <h1 className="home-title">Понимай устройство.<br/><span>Осваивай профессию.</span></h1>
        <p className="home-copy">Последовательное изучение станочных систем, технических чертежей, измерений и профессиональной терминологии.</p>
        <section className="home-progress">
          <div><span>ТВОЙ МАРШРУТ</span><b>{percent}%</b></div>
          <div className="progress-track"><i style={{ width: percent + '%' }} /></div>
          <small>{done.length} из {LESSONS.length} тем завершено</small>
        </section>
        <div className="home-actions">
          <button className="home-primary" onClick={() => { go('academy'); setLesson(nextLesson?.id ?? null) }}><span><small>СЛЕДУЮЩИЙ ШАГ</small><b>{nextLesson?.title ?? 'Повторить академию'}</b></span><i>↗</i></button>
          <button className="home-secondary" onClick={() => go('studio')}><span><small>ИНТЕРАКТИВНАЯ 3D-ЛАБОРАТОРИЯ</small><b>Изучить токарный станок</b></span><i>◈</i></button>
        </div>
        <div className="section-heading"><span>ТВОИ РАЗДЕЛЫ</span><small>01 — 05</small></div>
        <div className="home-grid">
          <button onClick={() => go('academy')}><i>01</i><b>Академия</b><small>Уроки и проверки</small></button>
          <button onClick={() => go('studio')}><i>02</i><b>3D-студия</b><small>Осмотр узлов</small></button>
          <button onClick={() => go('reference')}><i>03</i><b>Справочник</b><small>Термины и понятия</small></button>
          <button onClick={() => go('progress')}><i>04</i><b>Прогресс</b><small>Твой маршрут</small></button>
        </div>
        <p className="safety-note">CNC Learn Sim — учебная среда. Виртуальные модели не управляют реальным оборудованием и не заменяют инструктаж, документацию и надзор преподавателя.</p>
      </>}
      {tab === 'academy' && <Lessons done={done} open={lesson} onOpen={id => { setLesson(id); window.scrollTo(0, 0) }} onDone={id => setDone(items => items.includes(id) ? items : [...items, id])} />}
      {tab === 'studio' && <Suspense fallback={<p className="loading">Подготавливаю 3D-студию…</p>}><WorkshopStudio /></Suspense>}
      {tab === 'reference' && <Reference />}
      {tab === 'progress' && <Progress done={done} />}
    </main>
    <nav className="precision-nav">{([['home','⌂','Главная'],['academy','▤','Академия'],['studio','◈','3D-студия'],['reference','⌕','Справочник'],['progress','◷','Прогресс']] as const).map(([id, icon, name]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}><span>{icon}</span>{name}</button>)}</nav>
  </div>
}
