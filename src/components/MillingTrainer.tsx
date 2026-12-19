import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, Line, OrbitControls } from '@react-three/drei'
import { parseMillingGCode } from '../cnc/millingGcode'
import GCodeDiagnostics from './GCodeDiagnostics'
import './MillingTrainer.css'

const example = `%
G21 G90
G17
G00 X-20 Y-12 Z15
G01 Z2 F120
G01 X20
G01 Y12
G01 X-20
G00 Z15
M30
%`

function MillingScene({ point, path }: {
  point: [number, number, number]
  path: [number, number, number][]
}) {
  return (
    <>
      <color attach="background" args={['#101719']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 7, 5]} intensity={2} castShadow />
      <pointLight position={[-3, 2, -3]} intensity={0.55} color="#ff9b43" />
      <Grid position={[0, -1.15, 0]} args={[12, 12]} cellSize={0.5}
        cellColor="#34444a" sectionSize={2} sectionColor="#53656b"
        fadeDistance={14} infiniteGrid />
      <mesh position={[0, -0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.42, 3.4]} />
        <meshStandardMaterial color="#53636a" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, -0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.12, 2.4]} />
        <meshStandardMaterial color="#9aa7ad" metalness={0.68} roughness={0.3} />
      </mesh>
      {path.length > 1 && (
        <Line points={path} color="#7de4ae" lineWidth={2.5} />
      )}
      <group position={point}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.72, 32]} />
          <meshStandardMaterial color="#c2cbd0" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.02, 0]} castShadow>
          <coneGeometry args={[0.19, 0.32, 8]} />
          <meshStandardMaterial color="#d6a14f" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>
      <OrbitControls makeDefault enablePan minDistance={4} maxDistance={13}
        minPolarAngle={0.25} maxPolarAngle={Math.PI * 0.88} />
    </>
  )
}

export default function MillingTrainer() {
  const [program, setProgram] = useState(() => {
    try { return localStorage.getItem('cnc-learn-sim:milling-program') ?? example }
    catch { return example }
  })
  const [current, setCurrent] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('cnc-learn-sim:milling-step') ?? 0)
      return Number.isInteger(saved) && saved >= 0 ? saved : 0
    } catch { return 0 }
  })
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const result = useMemo(() => parseMillingGCode(program), [program])
  const total = result.steps.length
  const safeCurrent = Math.min(current, Math.max(0, total - 1))
  const step = result.steps[safeCurrent]
  const state = step?.state ?? {
    x: 0, y: 0, z: 0, motion: 'G00' as const,
    feed: 0, units: 'mm' as const, absolute: true,
  }
  const toPoint = (x: number, y: number, z: number): [number, number, number] =>
    [x * 0.055, z * 0.055 - 0.12, y * 0.055]
  const path = useMemo(() => result.steps.slice(0, safeCurrent + 1)
    .filter(item => item.movement)
    .map(item => toPoint(item.state.x, item.state.y, item.state.z)),
  [result.steps, safeCurrent])
  const point = toPoint(state.x, state.y, state.z)

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:milling-program', program)
      localStorage.setItem('cnc-learn-sim:milling-step', String(safeCurrent))
    } catch {
      // Keep the trainer usable when storage is unavailable.
    }
  }, [program, safeCurrent])

  useEffect(() => {
    if (!playing) return
    if (safeCurrent >= total - 1) {
      setPlaying(false)
      return
    }
    const timer = window.setInterval(() => {
      setCurrent(value => Math.min(total - 1, value + 1))
    }, 1100 / speed)
    return () => window.clearInterval(timer)
  }, [playing, safeCurrent, total, speed])

  const jumpToLine = (line: number) => {
    const editor = editorRef.current
    if (!editor) return
    const lines = program.split(/\r?\n/)
    const start = lines.slice(0, line - 1).reduce((total, item) => total + item.length + 1, 0)
    const end = start + (lines[line - 1]?.length ?? 0)
    editor.focus()
    editor.setSelectionRange(start, end)
    editor.scrollTop = Math.max(0, (line - 1) * 23)
  }

  const reset = () => { setPlaying(false); setCurrent(0) }
  const updateProgram = (value: string) => {
    setProgram(value)
    setCurrent(0)
    setPlaying(false)
  }

  return (
    <section className="milling-trainer">
      <div className="milling-heading">
        <div>
          <span className="eyebrow">CNC CORE · MODULE 02</span>
          <h2>3D-фрезерный станок</h2>
        </div>
        <span className="milling-status">● 3 AXIS</span>
      </div>

      <div className="milling-machine">
        <div className="milling-label">УЧЕБНАЯ ТРАЕКТОРИЯ · ОСИ X / Y / Z</div>
        <div className="milling-viewport">
          <Canvas camera={{ position: [5, 4, 6], fov: 42 }} shadows dpr={[1, 1.7]}>
            <MillingScene point={point} path={path} />
          </Canvas>
          <div className="milling-hint">Поворот: перетаскивание · Масштаб: жест двумя пальцами</div>
        </div>
        <div className="milling-readout">
          <div><small>X · ММ</small><strong>{state.x.toFixed(2)}</strong></div>
          <div><small>Y · ММ</small><strong>{state.y.toFixed(2)}</strong></div>
          <div><small>Z · ММ</small><strong>{state.z.toFixed(2)}</strong></div>
        </div>
        <div className="milling-readout milling-secondary">
          <span>ДВИЖЕНИЕ: {state.motion}</span>
          <span>ПОДАЧА: {state.feed}</span>
          <span>{state.absolute ? 'G90' : 'G91'} · {state.units}</span>
        </div>
      </div>

      <div className="milling-playback">
        <div className="milling-actions">
          <button onClick={reset}>Сначала</button>
          <button disabled={safeCurrent <= 0} onClick={() => { setPlaying(false); setCurrent(v => Math.max(0, v - 1)) }}>← Шаг</button>
          <button className="milling-start" disabled={!total} onClick={() => {
            if (safeCurrent >= total - 1) setCurrent(0)
            setPlaying(value => !value)
          }}>{playing ? 'Ⅱ Пауза' : '▶ Старт'}</button>
          <button disabled={safeCurrent >= total - 1} onClick={() => { setPlaying(false); setCurrent(v => Math.min(total - 1, v + 1)) }}>Шаг →</button>
        </div>
        <div className="milling-progress-title">
          <strong>Выполнение программы</strong>
          <span>{total ? safeCurrent + 1 : 0} / {total}</span>
        </div>
        <input type="range" min="0" max={Math.max(0, total - 1)} value={safeCurrent}
          onChange={event => { setPlaying(false); setCurrent(Number(event.target.value)) }}
          aria-label="Шаг выполнения фрезерной программы" />
        <div className="milling-step-note">{step?.note ?? 'Нет распознанных команд'}</div>
        <div className="milling-speed">
          <label htmlFor="milling-speed">Скорость демонстрации</label>
          <select id="milling-speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
            <option value="4">4×</option>
          </select>
        </div>
      </div>

      <div className="milling-editor-heading">
        <strong>Редактор фрезерного G-кода</strong>
        <span>{total} шагов</span>
      </div>
      <textarea ref={editorRef} className="milling-editor" spellCheck={false} value={program}
        onChange={event => updateProgram(event.target.value)} aria-label="Редактор фрезерного G-кода" />
      <div className="milling-step-info">
        <strong>Строка {step?.line ?? '—'} · Шаг {total ? safeCurrent + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
      </div>
      <GCodeDiagnostics
        errors={result.errors}
        onJumpToLine={jumpToLine}
        successText="Команды распознаны в рамках учебного набора G00, G01, G17, G20, G21, G90, G91 и M30."
      />
      <div className="notice-card">
        <span>ⓘ</span>
        <p>Это учебная визуализация координатной траектории, а не расчёт реального фрезерования. Не моделирует силы резания, столкновения или режимы обработки; не подключается к станку и не предназначена для управления оборудованием.</p>
      </div>
    </section>
  )
}
