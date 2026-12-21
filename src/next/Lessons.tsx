import { useState } from 'react'
import { LESSONS, type Art, type Lesson } from './lessons.ts'

function Picture({ art }: { art: Art }) {
  const label = (x: number, y: number, text: string, color = '#f2f2f7') => <text x={x} y={y} fill={color} fontSize="12" textAnchor="middle">{text}</text>
  const tool = <path d="M0 0 L14 -4 L18 -20 L4 -16 Z" fill="#e9b949" />
  const move = (path: string, dur = '3s') => <g>{tool}<animateMotion path={path} dur={dur} repeatCount="indefinite" /></g>
  return <svg className="art" viewBox="0 0 320 180" role="img">
    <rect x="10" y="70" width="34" height="100" rx="4" fill="#48484a" />
    <rect x="44" y="90" width="180" height="60" fill="#8e8e93" />
    <line x1="20" x2="300" y1="120" y2="120" stroke="#636366" strokeDasharray="10 4 2 4" />
    {art === 'axes' && <><path d="M224 120H290M224 120V30" stroke="#0a84ff" strokeWidth="3" />{label(296, 112, '+Z', '#0a84ff')}{label(240, 36, '+X', '#0a84ff')}<circle cx="224" cy="120" r="5" fill="#ff453a" />{label(244, 138, 'ноль', '#ff453a')}</>}
    {art === 'moves' && <><path d="M280 40L232 78" stroke="#ff9f0a" strokeWidth="2" strokeDasharray="6 4" /><path d="M232 90H90" stroke="#30d158" strokeWidth="3" />{move('M280 40L232 78L232 90L90 90L90 70L280 40', '4s')}{label(276, 70, 'G00', '#ff9f0a')}{label(160, 82, 'G01', '#30d158')}</>}
    {art === 'modes' && <><g transform="translate(134 120)">{[0, 1, 2].map(i => <ellipse key={i} rx="6" ry="30" cx={(i - 1) * 45} fill="none" stroke="#0a84ff" strokeDasharray="20 12"><animate attributeName="stroke-dashoffset" from="0" to="64" dur="0.8s" repeatCount="indefinite" /></ellipse>)}</g>{move('M250 90L70 90')}{label(160, 40, 'n = 1000·Vc / (π·D)')}</>}
    {art === 'tools' && <g fill="#e9b949">{[['80°', 'M70 20L105 27L100 60L65 53Z', 84], ['35°', 'M160 18L172 22L170 66L150 40Z', 162], ['3 мм', 'M232 20H248V62H232Z', 240]].map(([name, d, x]) => <g key={name}><path d={String(d)}><animate attributeName="opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite" /></path>{label(Number(x), 80, String(name))}</g>)}</g>}
    {art === 'arcs' && <><path d="M44 90H194Q224 90 224 120" fill="none" stroke="#30d158" strokeWidth="4" />{move('M224 120Q224 90 194 90L80 90', '3s')}{label(246, 92, 'G03 R', '#30d158')}</>}
    {art === 'program' && <g fontFamily="monospace" fontSize="14" fill="#f2f2f7">{['T0101', 'S1200 M03', 'G00 → G01', 'M05 M30'].map((t, i) => <text key={t} x="236" y={30 + i * 34} opacity="0.3">{t}<animate attributeName="opacity" values="0.3;1;0.3;0.3;0.3" dur="4s" begin={`${i}s`} repeatCount="indefinite" /></text>)}</g>}
  </svg>
}

function Player({ lesson, onDone, onBack }: { lesson: Lesson; onDone: () => void; onBack: () => void }) {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const total = lesson.points.length + lesson.quiz.length
  const quiz = lesson.quiz[step - lesson.points.length]
  const next = () => { setStep(step + 1); setPicked(null) }
  return <>
    <button className="back" onClick={onBack}>‹ Уроки</button>
    <div className="bar"><span style={{ width: `${Math.min(step, total) / total * 100}%` }} /></div>
    <h1>{lesson.title}</h1>
    <Picture art={lesson.art} />
    {step < lesson.points.length ? <><p className="card big" key={step}>{lesson.points[step]}</p><button className="wide primary" onClick={next}>Дальше</button></>
      : quiz ? <div key={step}>
        <p className="card big">{quiz.q}</p>
        {quiz.options.map((option, i) => <button key={option} disabled={picked !== null} className={`wide answer ${picked === null ? '' : i === quiz.answer ? 'good' : i === picked ? 'wrong' : ''}`} onClick={() => { setPicked(i); if (i === quiz.answer) setRight(right + 1) }}>{option}</button>)}
        {picked !== null && <><p className="card">{quiz.why}</p><button className="wide primary" onClick={() => { if (step === total - 1 && right === lesson.quiz.length) onDone(); next() }}>Дальше</button></>}
      </div>
      : <><p className={`card result ${right === lesson.quiz.length ? 'good' : ''}`}><b>{right} из {lesson.quiz.length}</b>{right === lesson.quiz.length ? 'Урок пройден!' : 'Чтобы засчитать урок, нужны все верные ответы.'}</p>
        <button className="wide primary" onClick={right === lesson.quiz.length ? onBack : () => { setStep(0); setRight(0) }}>{right === lesson.quiz.length ? 'К урокам' : 'Пройти ещё раз'}</button></>}
  </>
}

export default function Lessons({ done, open, onOpen, onDone }: { done: string[]; open: string | null; onOpen: (id: string | null) => void; onDone: (id: string) => void }) {
  const lesson = LESSONS.find(l => l.id === open)
  if (lesson) return <Player key={lesson.id} lesson={lesson} onDone={() => onDone(lesson.id)} onBack={() => onOpen(null)} />
  return <>
    <h1>Уроки</h1>
    <div className="list">{LESSONS.map((l, i) => <button key={l.id} onClick={() => onOpen(l.id)}><i className={done.includes(l.id) ? 'done' : ''}>{done.includes(l.id) ? '✓' : i + 1}</i><span><b>{l.title}</b><small>{l.subtitle}</small></span><em>›</em></button>)}</div>
  </>
}
