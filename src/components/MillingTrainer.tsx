import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, Line, OrbitControls } from '@react-three/drei'
import { parseMillingGCode } from '../cnc/millingGcode'
import GCodeDiagnostics from './GCodeDiagnostics'
import ProgramInsights from './ProgramInsights'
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

function MillingScene({ point, segments }: {
  point: [number, number, number]
  segments: { from: [number, number, number]; to: [number, number, number]; motion: string }[]
}) {
  return (
    <>
      <color attach="background" args={['#0b1216']} />
      <fog attach="fog" args={['#0b1216', 12, 23]} />
      <ambientLight intensity={0.82} />
      <hemisphereLight args={['#dce8ed', '#202a30', 1.1]} />
      <directionalLight position={[5, 9, 6]} intensity={2.3} />
      <pointLight position={[-4, 3, -3]} intensity={0.9} color="#ffb36a" />
      <pointLight position={[3, 2, 4]} intensity={0.5} color="#82aab7" />
      <Grid position={[0, -1.45, 0]} args={[16, 16]} cellSize={0.5} cellColor="#263a42" sectionSize={2} sectionColor="#46606a" fadeDistance={18} infiniteGrid />

      {/* Machine foundation and chip pan */}
      <mesh position={[0, -1.12, 0]}>
        <boxGeometry args={[5.6, 0.52, 4.5]} />
        <meshStandardMaterial color="#26343a" metalness={0.7} roughness={0.38} />
      </mesh>
      <mesh position={[0, -0.83, 0]}>
        <boxGeometry args={[5.25, 0.12, 4.12]} />
        <meshStandardMaterial color="#647178" metalness={0.78} roughness={0.34} />
      </mesh>
      {/* Enclosure columns and top beam */}
      {[-2.35, 2.35].map((x) => <group key={x}>
        <mesh position={[x, 1.15, -1.65]}><boxGeometry args={[0.34, 4.2, 0.38]} /><meshStandardMaterial color="#4a5960" metalness={0.68} roughness={0.34} /></mesh>
        <mesh position={[x, 1.15, 1.65]}><boxGeometry args={[0.34, 4.2, 0.38]} /><meshStandardMaterial color="#4a5960" metalness={0.68} roughness={0.34} /></mesh>
      </group>)}
      <mesh position={[0, 3.25, -1.65]}><boxGeometry args={[5.05, 0.42, 0.42]} /><meshStandardMaterial color="#35434a" metalness={0.72} roughness={0.32} /></mesh>
      <mesh position={[0, 3.25, 1.65]}><boxGeometry args={[5.05, 0.42, 0.42]} /><meshStandardMaterial color="#35434a" metalness={0.72} roughness={0.32} /></mesh>
      {/* Rear safety panel and observation window */}
      <mesh position={[0, 1.05, -2.05]}><boxGeometry args={[4.8, 3.5, 0.08]} /><meshStandardMaterial color="#202d33" metalness={0.38} roughness={0.48} /></mesh>
      <mesh position={[0, 1.38, -2.0]}><boxGeometry args={[3.95, 2.45, 0.035]} /><meshStandardMaterial color="#7896a0" transparent opacity={0.16} roughness={0.18} metalness={0.12} /></mesh>
      {/* Work table with visible T slots */}
      <mesh position={[0, -0.42, 0]}>
        <boxGeometry args={[4.35, 0.34, 3.15]} />
        <meshStandardMaterial color="#68777d" metalness={0.82} roughness={0.28} />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((z) => <mesh key={z} position={[0, -0.239, z]}>
        <boxGeometry args={[4.05, 0.018, 0.055]} />
        <meshStandardMaterial color="#202a2f" metalness={0.82} roughness={0.28} />
      </mesh>)}
      {/* Workpiece and clamps */}
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[3.5, 0.42, 2.4]} />
        <meshStandardMaterial color="#a4b2b7" metalness={0.74} roughness={0.26} />
      </mesh>
      {[-1.82, 1.82].map((x) => <group key={x} position={[x, -0.12, 0]}>
        <mesh position={[0, -0.1, 0]}><boxGeometry args={[0.2, 0.34, 0.48]} /><meshStandardMaterial color="#d09a50" metalness={0.75} roughness={0.3} /></mesh>
        <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.36, 0.08, 0.62]} /><meshStandardMaterial color="#75838a" metalness={0.85} roughness={0.24} /></mesh>
      </group>)}
      {/* Gantry beam with a moving X/Y spindle carriage */}
      <mesh position={[0, 2.65, -1.58]}><boxGeometry args={[4.5, 0.48, 0.5]} /><meshStandardMaterial color="#59686f" metalness={0.78} roughness={0.3} /></mesh>
      <mesh position={[0, 2.38, -1.25]}><boxGeometry args={[4.2, 0.08, 0.18]} /><meshStandardMaterial color="#aab6ba" metalness={0.9} roughness={0.2} /></mesh>
      {/* Tool head follows the parsed X/Y/Z coordinates in the educational scene */}
      <group position={[point[0], point[1] + 0.4, point[2]]}>
        <mesh position={[0, 1.62, 0]}><boxGeometry args={[1.12, 0.56, 0.86]} /><meshStandardMaterial color="#89969b" metalness={0.82} roughness={0.25} /></mesh>
        <mesh position={[0, 1.12, 0]}><boxGeometry args={[0.82, 0.48, 0.72]} /><meshStandardMaterial color="#526168" metalness={0.8} roughness={0.28} /></mesh>
        <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.28, 0.28, 0.42, 48]} /><meshStandardMaterial color="#aeb9bc" metalness={0.92} roughness={0.2} /></mesh>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.2, 0.2, 0.42, 40]} /><meshStandardMaterial color="#aebbc0" metalness={0.92} roughness={0.2} /></mesh>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.15, 0.17, 0.16, 40]} /><meshStandardMaterial color="#4c5a61" metalness={0.88} roughness={0.24} /></mesh>
        <mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.09, 0.09, 0.32, 24]} /><meshStandardMaterial color="#d6a65c" metalness={0.82} roughness={0.22} /></mesh>
        <mesh position={[0, -0.34, 0]}><coneGeometry args={[0.09, 0.12, 24]} /><meshStandardMaterial color="#e2d2a9" metalness={0.7} roughness={0.22} /></mesh>
      </group>
      {/* Rendered toolpath with distinct rapid and feed sections */}
      {segments.map((segment, index) => <Line key={index} points={[segment.from, segment.to]} color={segment.motion === 'G00' ? '#69a9c2' : '#f0a14f'} lineWidth={segment.motion === 'G00' ? 1.4 : 2.5} />)}
      {segments.length > 0 && <mesh position={segments[segments.length - 1].to}><sphereGeometry args={[0.055, 16, 16]} /><meshStandardMaterial color="#7de4ae" emissive="#276747" emissiveIntensity={0.8} /></mesh>}
      {/* Front access door frame */}
      {[-2.48, 2.48].map((x) => <mesh key={x} position={[x, 1.05, 2.08]}><boxGeometry args={[0.1, 3.45, 0.1]} /><meshStandardMaterial color="#d39a4e" metalness={0.5} roughness={0.34} /></mesh>)}
      <mesh position={[0, 2.78, 2.08]}><boxGeometry args={[5.05, 0.1, 0.1]} /><meshStandardMaterial color="#d39a4e" metalness={0.5} roughness={0.34} /></mesh>
      <mesh position={[0, 1.15, 2.02]}><boxGeometry args={[4.7, 2.8, 0.025]} /><meshStandardMaterial color="#8ca8b0" transparent opacity={0.09} roughness={0.16} /></mesh>
      {/* Side control pendant */}
      <group position={[2.9, 0.65, 0.95]}>
        <mesh><boxGeometry args={[0.42, 1.38, 0.78]} /><meshStandardMaterial color="#253239" metalness={0.62} roughness={0.32} /></mesh>
        <mesh position={[0, 0.28, 0.405]}><boxGeometry args={[0.3, 0.46, 0.025]} /><meshStandardMaterial color="#10191d" /></mesh>
        <mesh position={[0, 0.3, 0.425]}><boxGeometry args={[0.24, 0.34, 0.012]} /><meshStandardMaterial color="#76a99a" emissive="#244b3c" emissiveIntensity={0.65} /></mesh>
        {[-0.1, 0.08, 0.26].map((x, i) => <mesh key={i} position={[x, -0.28, 0.42]}><cylinderGeometry args={[0.045, 0.045, 0.05, 18]} /><meshStandardMaterial color={i === 0 ? '#d85b4b' : '#d39a4e'} /></mesh>)}
      </group>
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} rotateSpeed={0.72} zoomSpeed={0.85}
        enablePan minDistance={5} maxDistance={14} minPolarAngle={0.28} maxPolarAngle={Math.PI * 0.78}
        target={[0, 0.5, 0]} />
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
  const [view, setView] = useState<'iso' | 'front' | 'top'>('iso')
  const [expanded, setExpanded] = useState(false)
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
  const segments = useMemo(() => {
    let previous = { x: 0, y: 0, z: 0 }
    const output: { from: [number, number, number]; to: [number, number, number]; motion: string }[] = []
    for (const item of result.steps.slice(0, safeCurrent + 1)) {
      if (item.movement) {
        output.push({
          from: toPoint(previous.x, previous.y, previous.z),
          to: toPoint(item.state.x, item.state.y, item.state.z),
          motion: item.state.motion,
        })
        previous = { x: item.state.x, y: item.state.y, z: item.state.z }
      }
    }
    return output
  }, [result.steps, safeCurrent])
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
    if (!playing || safeCurrent >= total - 1) return
    const timer = window.setInterval(() => {
      const next = Math.min(total - 1, safeCurrent + 1)
      setCurrent(next)
      if (next >= total - 1) setPlaying(false)
    }, 1100 / speed)
    return () => window.clearInterval(timer)
  }, [playing, safeCurrent, total, speed])


  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.visibilityState === 'hidden') setPlaying(false)
    }
    const pauseOnPageHide = () => setPlaying(false)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    window.addEventListener('pagehide', pauseOnPageHide)
    return () => {
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      window.removeEventListener('pagehide', pauseOnPageHide)
    }
  }, [])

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
        <div className="milling-view-toolbar" role="group" aria-label="Ракурс модели">
          <button type="button" className={view === 'iso' ? 'active' : ''} aria-pressed={view === 'iso'} onClick={() => setView('iso')}>3D</button>
          <button type="button" className={view === 'front' ? 'active' : ''} aria-pressed={view === 'front'} onClick={() => setView('front')}>Спереди</button>
          <button type="button" className={view === 'top' ? 'active' : ''} aria-pressed={view === 'top'} onClick={() => setView('top')}>Сверху</button>
        </div>
        <div className={expanded ? "milling-viewport expanded" : "milling-viewport"}>
          <button type="button" className="milling-expand" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? "Свернуть" : "На весь экран"}</button>
          <Canvas key={view} camera={{ position: view === 'front' ? [0, 2, 9] : view === 'top' ? [0, 9, 0.02] : [5, 4, 6], up: view === 'top' ? [0, 0, -1] : [0, 1, 0], fov: 42 }} dpr={[1, 1.15]} frameloop="demand">
            <MillingScene point={point} segments={segments} />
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
          <button type="button" onClick={reset}>Сначала</button>
          <button type="button" disabled={safeCurrent <= 0} onClick={() => { setPlaying(false); setCurrent(v => Math.max(0, v - 1)) }}>← Шаг</button>
          <button type="button" className="milling-start" aria-label={playing ? "Приостановить демонстрацию" : "Запустить демонстрацию"} disabled={total < 2} onClick={() => {
            if (safeCurrent >= total - 1) setCurrent(0)
            setPlaying(value => !value)
          }}>{playing ? 'Ⅱ Пауза' : '▶ Старт'}</button>
          <button type="button" disabled={safeCurrent >= total - 1} onClick={() => { setPlaying(false); setCurrent(v => Math.min(total - 1, v + 1)) }}>Шаг →</button>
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
      <div className="milling-step-info" aria-live="polite" aria-atomic="true">
        <strong>Строка {step?.line ?? '—'} · Шаг {total ? safeCurrent + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
      </div>
      <ProgramInsights steps={result.steps} currentIndex={safeCurrent} errors={result.errors} axes={['x', 'y', 'z']} />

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
