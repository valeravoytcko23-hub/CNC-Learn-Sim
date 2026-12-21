import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { score, TASKS } from '../sim/tasks.ts'
import { CELL, FACE, GRIP, MATERIALS, TOOLS, cellZ, compile, duration, simulate, type Stock, type ToolId } from '../sim/turning.ts'
import { load, save } from './store.ts'

const Scene = lazy(() => import('./Scene.tsx'))
const BLANK = 'T0101\nG97 S1200 M03\n'
const KEYS = ['G00 ', 'G01 ', 'G02 ', 'G03 ', 'X', 'Z', 'R', 'F', 'S', '-', '.', 'M03', 'M05', 'M30', 'T0101', '\n']

function ToolIcon({ id }: { id: ToolId }) {
  const points = { rough: '6,30 24,28 26,10 8,12', finish: '6,30 23,25 33,4 16,9', groove: '14,30 22,30 22,6 14,6' }[id]
  return <svg viewBox="0 0 40 36" width="40" height="36" aria-hidden><polygon points={points} fill="#e9b949" /></svg>
}

function Drawing({ stock, radius, target, tip }: { stock: Stock; radius: Float32Array; target?: Float32Array; tip: { x: number; z: number } }) {
  const half = stock.diameter / 2 + 8
  const outline = (values: Float32Array, sign: number) => Array.from(values, (r, i) => `${cellZ(stock, i) - CELL / 2},${-sign * r} ${cellZ(stock, i) + CELL / 2},${-sign * r}`).join(' ')
  const full = (values: Float32Array) => `${-stock.length},0 ${outline(values, 1)} ${FACE},0 ${outline(values, -1).split(' ').reverse().join(' ')}`
  const marks = Array.from({ length: Math.floor(stock.length / 10) + 1 }, (_, i) => -i * 10)
  return <svg className="drawing" viewBox={`${-stock.length - 4} ${-half - 4} ${stock.length + 16} ${half * 2 + 8}`}>
    <polygon points={full(radius)} fill="#3a3a3c" stroke="#f2f2f7" strokeWidth="0.3" />
    {target && <polygon points={full(target)} fill="none" stroke="#0a84ff" strokeWidth="0.45" strokeDasharray="1.5 1" />}
    <rect x={-stock.length} y={-half + 4} width={GRIP} height={half * 2 - 8} fill="#ff453a" opacity="0.12" />
    <line x1={-stock.length - 3} x2="10" y1="0" y2="0" stroke="#8e8e93" strokeWidth="0.2" strokeDasharray="3 1 0.5 1" />
    {marks.map(z => <g key={z}><line x1={z} x2={z} y1={half - 4} y2={half - 2} stroke="#8e8e93" strokeWidth="0.2" /><text x={z} y={half + 1.5} fontSize="3" textAnchor="middle" fill="#8e8e93">Z{z}</text></g>)}
    {tip.z <= 10 && tip.x / 2 <= half && <circle cx={tip.z} cy={-tip.x / 2} r="1.1" fill="#e9b949" />}
  </svg>
}

export default function Shop() {
  const [taskId, setTaskId] = useState(() => load('task', 'face'))
  const task = TASKS.find(t => t.id === taskId)
  const [programs, setPrograms] = useState<Record<string, string>>(() => load('programs', {}))
  const [best, setBest] = useState<Record<string, number>>(() => load('scores', {}))
  const [free, setFree] = useState<Stock>(() => load('stock', { diameter: 40, length: 60 }))
  const [material, setMaterial] = useState(MATERIALS[0].id)
  const [tool, setTool] = useState<ToolId>(task?.tool ?? 'rough')
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState<'3d' | '2d'>('3d')
  const [paths, setPaths] = useState(true)
  const [hints, setHints] = useState(0)
  const [result, setResult] = useState<number | null>(null)
  const editor = useRef<HTMLTextAreaElement>(null)

  const key = task?.id ?? 'free'
  const code = programs[key] ?? BLANK
  const stock = task?.stock ?? free
  const program = useMemo(() => compile(code, tool), [code, tool])
  const total = duration(program)
  const state = useMemo(() => simulate(program, stock, time), [program, stock, time])
  const target = useMemo(() => {
    if (!task) return undefined
    const ideal = compile(task.solution, task.tool)
    return simulate(ideal, task.stock, duration(ideal)).radius
  }, [task])
  const issues = [...program.issues, ...state.issues]

  useEffect(() => { save('task', taskId); save('programs', programs); save('scores', best); save('stock', free) }, [taskId, programs, best, free])

  useEffect(() => {
    if (!playing) return
    let frame = 0, last = performance.now()
    const tick = (now: number) => {
      // 30 кадров/с хватает для снятия стружки и бережёт батарею.
      if (now - last >= 32) {
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        setTime(t => Math.min(total, t + dt * speed))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, total])
  if (playing && time >= total) setPlaying(false)

  const stop = () => { setPlaying(false); setTime(0); setResult(null) }
  const setCode = (value: string) => { stop(); setPrograms(p => ({ ...p, [key]: value })) }
  const choose = (id: string) => { stop(); setHints(0); setTaskId(id); setTool(TASKS.find(t => t.id === id)?.tool ?? 'rough') }
  const insert = (text: string) => {
    const el = editor.current
    const from = el?.selectionStart ?? code.length, to = el?.selectionEnd ?? code.length
    setCode(code.slice(0, from) + text + code.slice(to))
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(from + text.length, from + text.length) })
  }
  const check = () => {
    if (!task) return
    const done = simulate(program, stock, total)
    const failed = [...program.issues, ...done.issues].some(i => i.level === 'error')
    const value = failed ? Math.min(50, score(task, done.radius)) : score(task, done.radius)
    setPlaying(false); setTime(total); setResult(value)
    setBest(b => ({ ...b, [task.id]: Math.max(value, b[task.id] ?? 0) }))
  }

  return <>
    <h1>Мастерская</h1>
    <div className="chips">
      {TASKS.map((t, i) => <button key={t.id} className={t.id === taskId ? 'on' : ''} onClick={() => choose(t.id)}>{(best[t.id] ?? 0) >= 95 ? '✓' : i + 1} {t.title}</button>)}
      <button className={!task ? 'on' : ''} onClick={() => choose('free')}>Свободный режим</button>
    </div>
    {task ? <p className="card">{task.goal}<small>Заготовка Ø{stock.diameter}, вылет из кулачков {stock.length - GRIP} мм, припуск на торце {FACE} мм</small></p>
      : <div className="card">
        {([['diameter', 'Диаметр', 20, 60], ['length', 'Длина', 30, 100]] as const).map(([field, label, min, max]) =>
          <label key={field} className="slider">{label}: <b>{free[field]} мм</b><input type="range" min={min} max={max} value={free[field]} onChange={e => { stop(); setFree({ ...free, [field]: Number(e.target.value) }) }} /></label>)}
      </div>}
    <div className="segment">{MATERIALS.map(m => <button key={m.id} className={m.id === material ? 'on' : ''} onClick={() => setMaterial(m.id)}>{m.name}</button>)}</div>
    <div className="tools">{TOOLS.map(t => <button key={t.id} className={t.id === tool ? 'on' : ''} onClick={() => { stop(); setTool(t.id); if (/T0\d0\d/i.test(code)) setCode(code.replace(/T0\d0\d/i, `T0${t.t}0${t.t}`)) }}>
      <ToolIcon id={t.id} /><b>{t.name}</b><small>T0{t.t}0{t.t}</small></button>)}</div>
    <p className="note">{TOOLS.find(t => t.id === tool)!.insert}. {TOOLS.find(t => t.id === tool)!.about} Ориентир Vc для материала: {MATERIALS.find(m => m.id === material)!.speed} м/мин.</p>

    <div className="viewer">
      {view === '3d'
        ? <Suspense fallback={<div className="loading">Загружаю 3D…</div>}><Scene stock={stock} radius={state.radius} color={MATERIALS.find(m => m.id === material)!.color} tool={state.line ? state.tool : tool} tip={state.tip} program={program} paths={paths} /></Suspense>
        : <Drawing stock={stock} radius={state.radius} target={target} tip={state.tip} />}
      <div className="overlay">
        <button onClick={() => setView(view === '3d' ? '2d' : '3d')}>{view === '3d' ? 'Чертёж' : '3D'}</button>
        {view === '3d' && <button onClick={() => setPaths(!paths)}>{paths ? 'Скрыть путь' : 'Показать путь'}</button>}
      </div>
    </div>
    <div className="readout"><span>X <b>{state.tip.x.toFixed(2)}</b></span><span>Z <b>{state.tip.z.toFixed(2)}</b></span><span>Кадр <b>{state.line || '—'}</b></span></div>
    <code className="current">{state.line ? code.split('\n')[state.line - 1] : 'Напиши программу и нажми «Пуск»'}</code>
    <div className="controls">
      <button onClick={stop}>Сброс</button>
      <button className="primary" disabled={!total} onClick={() => { if (time >= total) setTime(0); setPlaying(!playing) }}>{playing ? 'Пауза' : 'Пуск'}</button>
      <button onClick={() => setSpeed(speed === 4 ? 1 : speed * 2)}>{speed}×</button>
    </div>

    {issues.map((issue, i) => <p key={i} className={`issue ${issue.level}`}>Строка {issue.line}: {issue.text}</p>)}
    <textarea ref={editor} className="editor" spellCheck={false} autoCapitalize="characters" autoCorrect="off" rows={Math.max(8, code.split('\n').length + 1)} value={code} onChange={e => setCode(e.target.value)} aria-label="Программа G-code" />
    <div className="keys">{KEYS.map(k => <button key={k} onPointerDown={e => e.preventDefault()} onClick={() => insert(k)}>{k === '\n' ? '⏎' : k.trim()}</button>)}</div>

    {task && <>
      <button className="wide primary" disabled={!total} onClick={check}>Проверить деталь</button>
      {result !== null && <p className={`card result ${result >= 95 ? 'good' : ''}`}><b>{result}%</b>{result >= 95 ? 'Деталь годная!' : 'Открой «Чертёж»: синий пунктир показывает, какой должна быть деталь.'}{best[task.id] > result && <small>Лучший результат: {best[task.id]}%</small>}</p>}
      {task.hints.slice(0, hints).map((h, i) => <p key={i} className="card">💡 {h}</p>)}
      {hints < task.hints.length
        ? <button className="wide" onClick={() => setHints(hints + 1)}>Подсказка {hints + 1} из {task.hints.length}</button>
        : <button className="wide" onClick={() => { if (confirm('Заменить твою программу готовым решением?')) setCode(task.solution) }}>Показать решение</button>}
    </>}
    <p className="note">Учебная модель: не проверяет столкновения державки и не заменяет проверку программы на настоящем станке.</p>
  </>
}
