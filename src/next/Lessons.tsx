import { useState } from 'react'
import { LESSONS, type Art, type Lesson } from './lessons.ts'

const ART_LABELS: Record<Art, string> = {
  structure: 'СОСТАВ СИСТЕМЫ',
  coordinates: 'КООРДИНАТНАЯ СХЕМА',
  drawing: 'ТЕХНИЧЕСКИЙ ЧЕРТЁЖ',
  measurement: 'ИЗМЕРЕНИЕ',
  tools: 'ЭЛЕМЕНТЫ ИНСТРУМЕНТА',
  safety: 'КУЛЬТУРА БЕЗОПАСНОСТИ',
}

function Picture({ art }: { art: Art }) {
  return <div className="lesson-visual">
    <svg className="art" viewBox="0 0 320 180" role="img" aria-label={ART_LABELS[art]}>
      <defs>
        <linearGradient id="lesson-metal" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#71808c"/><stop offset="1" stopColor="#303d49"/></linearGradient>
      </defs>
      {art === 'structure' && <>
        <rect x="28" y="45" width="264" height="100" rx="12" fill="#27333e" stroke="#8796a2"/>
        <rect x="45" y="64" width="64" height="62" rx="6" fill="url(#lesson-metal)"/>
        <rect x="119" y="83" width="112" height="24" rx="5" fill="#687985"/>
        <rect x="240" y="63" width="34" height="63" rx="5" fill="#4b5b67"/>
        <path d="M40 153H280" stroke="#d99a48" strokeWidth="3"/>
        <text x="77" y="36" fill="#d99a48" fontSize="10" textAnchor="middle">УЗЛЫ</text>
        <text x="176" y="73" fill="#dce5eb" fontSize="10" textAnchor="middle">КОМПОНОВКА</text>
      </>}
      {art === 'coordinates' && <>
        <path d="M160 145V28M160 145H290" stroke="#d99a48" strokeWidth="3"/>
        <path d="M160 28L154 38M160 28L166 38M290 145L280 139M290 145L280 151" stroke="#d99a48" strokeWidth="3"/>
        <path d="M160 145L82 78" stroke="#83b6e5" strokeWidth="3" strokeDasharray="6 5"/>
        <circle cx="160" cy="145" r="7" fill="#e5aa59"/>
        <circle cx="220" cy="92" r="6" fill="#83b6e5"/>
        <text x="174" y="24" fill="#dce5eb" fontSize="12">Ось</text><text x="294" y="160" fill="#dce5eb" fontSize="12">Ось</text>
        <text x="177" y="132" fill="#e5aa59" fontSize="10">Начало</text>
      </>}
      {art === 'drawing' && <>
        <rect x="48" y="22" width="224" height="136" rx="4" fill="#e7edf0"/>
        <path d="M78 62H224V112H78Z" fill="none" stroke="#344653" strokeWidth="2"/>
        <path d="M78 48V35M224 48V35M78 40H224M65 62H52M65 112H52M58 62V112" stroke="#d18d3e" strokeWidth="1.5"/>
        <text x="151" y="32" fill="#344653" fontSize="10" textAnchor="middle">Размер</text>
        <text x="160" y="137" fill="#344653" fontSize="10" textAnchor="middle">Условное изображение</text>
      </>}
      {art === 'measurement' && <>
        <rect x="52" y="68" width="216" height="32" rx="7" fill="#657783"/>
        <rect x="80" y="48" width="12" height="73" rx="4" fill="#d99a48"/>
        <rect x="228" y="48" width="12" height="73" rx="4" fill="#d99a48"/>
        <path d="M92 84H228" stroke="#dce5eb" strokeWidth="3"/>
        <path d="M160 45V124" stroke="#83b6e5" strokeWidth="2" strokeDasharray="4 4"/>
        <text x="160" y="27" fill="#dce5eb" fontSize="11" textAnchor="middle">Результат + ограничения</text>
      </>}
      {art === 'tools' && <>
        <path d="M65 126L108 52L150 126Z" fill="#d99a48" stroke="#f2c783" strokeWidth="2"/>
        <path d="M170 126L212 52L254 126Z" fill="#687985" stroke="#b9c6cf" strokeWidth="2"/>
        <path d="M65 140H254" stroke="#dce5eb" strokeWidth="2"/>
        <text x="108" y="155" fill="#dce5eb" fontSize="10" textAnchor="middle">Форма</text>
        <text x="212" y="155" fill="#dce5eb" fontSize="10" textAnchor="middle">Элемент</text>
      </>}
      {art === 'safety' && <>
        <path d="M160 24L250 56V105Q235 139 160 160Q85 139 70 105V56Z" fill="#344653" stroke="#d99a48" strokeWidth="3"/>
        <path d="M160 54V104" stroke="#f1c27b" strokeWidth="8" strokeLinecap="round"/>
        <circle cx="160" cy="124" r="5" fill="#f1c27b"/>
        <path d="M105 86H215" stroke="#83b6e5" strokeWidth="2" strokeDasharray="5 5"/>
      </>}
    </svg>
    <span>{ART_LABELS[art]}</span>
  </div>
}

function Player({ lesson, onDone, onBack }: { lesson: Lesson; onDone: () => void; onBack: () => void }) {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const total = lesson.points.length + lesson.quiz.length
  const quiz = lesson.quiz[step - lesson.points.length]
  const next = () => { setStep(value => value + 1); setPicked(null) }
  return <>
    <button className="back" onClick={onBack}>‹ Академия</button>
    <div className="bar"><span style={{ width: `${Math.min(step, total) / total * 100}%` }} /></div>
    <h1>{lesson.title}</h1>
    <Picture art={lesson.art} />
    {step < lesson.points.length ? <><p className="card big" key={step}>{lesson.points[step]}</p><button className="wide primary" onClick={next}>Дальше</button></>
      : quiz ? <div key={step}>
        <p className="card big">{quiz.q}</p>
        {quiz.options.map((option, i) => <button key={option} disabled={picked !== null} className={`wide answer ${picked === null ? '' : i === quiz.answer ? 'good' : i === picked ? 'wrong' : ''}`} onClick={() => { setPicked(i); if (i === quiz.answer) setRight(value => value + 1) }}>{option}</button>)}
        {picked !== null && <><p className="card">{quiz.why}</p><button className="wide primary" onClick={() => { if (step === total - 1 && right + (picked === quiz.answer ? 1 : 0) === lesson.quiz.length) onDone(); next() }}>Дальше</button></>}
      </div>
      : <><p className={`card result ${right === lesson.quiz.length ? 'good' : ''}`}><b>{right} из {lesson.quiz.length}</b>{right === lesson.quiz.length ? 'Урок пройден!' : 'Для зачёта повтори вопросы и попробуй ещё раз.'}</p>
        <button className="wide primary" onClick={right === lesson.quiz.length ? onBack : () => { setStep(0); setRight(0) }}>{right === lesson.quiz.length ? 'К академии' : 'Повторить урок'}</button></>}
  </>
}

export default function Lessons({ done, open, onOpen, onDone }: { done: string[]; open: string | null; onOpen: (id: string | null) => void; onDone: (id: string) => void }) {
  const lesson = LESSONS.find(l => l.id === open)
  if (lesson) return <Player key={lesson.id} lesson={lesson} onDone={() => onDone(lesson.id)} onBack={() => onOpen(null)} />
  return <>
    <h1>Академия</h1>
    <p className="academy-intro">Последовательный маршрут: от понимания конструкции и чертежей к профессиональной терминологии и культуре безопасности.</p>
    <div className="list">{LESSONS.map((l, i) => <button key={l.id} onClick={() => onOpen(l.id)}><i className={done.includes(l.id) ? 'done' : ''}>{done.includes(l.id) ? '✓' : String(i + 1).padStart(2, '0')}</i><span><b>{l.title}</b><small>{l.subtitle}</small></span><em>›</em></button>)}</div>
  </>
}
