import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { LatheGeometry, Vector2 } from 'three'
import { parseGCode } from '../cnc/gcode'
import GCodeDiagnostics from './GCodeDiagnostics'
import ProgramInsights from './ProgramInsights'
import './LatheTrainer.css'

const example = `%
G21
G90
G00 X30 Z5
G01 Z0 F80
G01 X20
G01 Z-15
G00 X30 Z5
M30
%`

type StepState = {
  x: number
  z: number
  motion: string
}

function Workpiece({ profile }: { profile: Vector2[] }) {
  const geometry = useMemo(() => new LatheGeometry(profile, 96), [profile])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#9aa7ad" metalness={0.78} roughness={0.28} />
    </mesh>
  )
}

function LatheScene({ step, profile }: { step: StepState; profile: Vector2[] }) {
  const toolAxis = Math.max(-2.7, Math.min(2.8, -step.z * 0.12 - 1.2))
  const toolRadius = Math.max(0.12, Math.min(2.2, step.x * 0.03))
  const toolPostHeight = toolRadius + 1.72

  return (
    <>
      <color attach="background" args={['#0b1216']} />
      <fog attach="fog" args={['#0b1216', 12, 23]} />
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#dce8ed', '#202a30', 1.05]} />
      <directionalLight position={[5, 9, 6]} intensity={2.2} />
      <pointLight position={[-4, 3, -3]} intensity={0.95} color="#ffb36a" />
      <Grid position={[0, -2.85, 0]} args={[14, 14]} cellSize={0.5}
        cellColor="#263a42" sectionSize={2} sectionColor="#46606a" fadeDistance={17} infiniteGrid />
      {/* Machine base and precision bed */}
      <mesh position={[0, -2.45, 0]}>
        <boxGeometry args={[8.2, 0.62, 2.5]} />
        <meshStandardMaterial color="#27343a" metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[0, -2.08, 0]}>
        <boxGeometry args={[7.9, 0.16, 2.2]} />
        <meshStandardMaterial color="#66747a" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Bed ways */}
      {[-0.58, 0.58].map((z) => <group key={z}>
        <mesh position={[0, -1.91, z]}><boxGeometry args={[7.4, 0.18, 0.18]} /><meshStandardMaterial color="#aab5b8" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[0, -1.8, z]}><boxGeometry args={[7.35, 0.035, 0.045]} /><meshStandardMaterial color="#d5dddd" metalness={0.95} roughness={0.16} /></mesh>
      </group>)}
      {/* Headstock and spindle housing */}
      <group position={[-3.15, -0.95, 0]}>
        <mesh><boxGeometry args={[1.35, 2.0, 1.75]} /><meshStandardMaterial color="#58676e" metalness={0.72} roughness={0.32} /></mesh>
        <mesh position={[0.05, 0.94, 0]}><boxGeometry args={[1.12, 0.12, 1.5]} /><meshStandardMaterial color="#87949a" metalness={0.8} roughness={0.28} /></mesh>
        <mesh position={[0.68, 0.2, 0.05]}><boxGeometry args={[0.06, 1.2, 0.95]} /><meshStandardMaterial color="#26343a" metalness={0.65} /></mesh>
        <mesh position={[0.7, -0.25, 0.08]}><boxGeometry args={[0.08, 0.38, 0.62]} /><meshStandardMaterial color="#d29a4d" metalness={0.5} /></mesh>
      </group>
      {/* Spindle nose and three-jaw chuck, axis X */}
      <group position={[-2.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh><cylinderGeometry args={[0.82, 0.82, 0.22, 64]} /><meshStandardMaterial color="#9da9ad" metalness={0.92} roughness={0.2} /></mesh>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.68, 0.68, 0.16, 64]} /><meshStandardMaterial color="#48565d" metalness={0.86} roughness={0.24} /></mesh>
        <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.48, 0.48, 0.06, 64]} /><meshStandardMaterial color="#c0c9ca" metalness={0.94} roughness={0.18} /></mesh>
        {[0, 1, 2].map((i) => <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
          <mesh position={[0.25, 0.31, 0]}><boxGeometry args={[0.24, 0.2, 0.22]} /><meshStandardMaterial color="#aeb9bc" metalness={0.9} roughness={0.23} /></mesh>
          <mesh position={[0.38, 0.4, 0]}><boxGeometry args={[0.16, 0.12, 0.18]} /><meshStandardMaterial color="#59666c" metalness={0.86} /></mesh>
        </group>)}
      </group>
      {/* Workpiece axis is horizontal: LatheGeometry is rotated onto X */}
      <group position={[-1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <Workpiece profile={profile} />
      </group>
      {/* Tailstock body and quill */}
      <group position={[1.65, -1.03, 0]}>
        <mesh><boxGeometry args={[1.05, 1.72, 1.55]} /><meshStandardMaterial color="#596970" metalness={0.76} roughness={0.32} /></mesh>
        <mesh position={[0, 0.88, 0]}><boxGeometry args={[0.88, 0.1, 1.3]} /><meshStandardMaterial color="#a3afb2" metalness={0.86} /></mesh>
        <mesh position={[-0.62, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.5, 32]} /><meshStandardMaterial color="#c0c9ca" metalness={0.92} roughness={0.2} /></mesh>
        <mesh position={[-0.91, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.13, 0.28, 24]} /><meshStandardMaterial color="#d3dada" metalness={0.9} /></mesh>
      </group>
      {/* Cross slide, adjustable tool post and holder support */}
      <group position={[toolAxis, -1.72, 0]}>
        <mesh><boxGeometry args={[1.3, 0.36, 1.25]} /><meshStandardMaterial color="#68767c" metalness={0.82} roughness={0.3} /></mesh>
        <mesh position={[0, 0.24, 0]}><boxGeometry args={[0.92, 0.14, 0.9]} /><meshStandardMaterial color="#a0abad" metalness={0.88} roughness={0.23} /></mesh>
        <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.68, 0.24, 0.68]} /><meshStandardMaterial color="#424f55" metalness={0.8} roughness={0.28} /></mesh>
        <mesh position={[0, toolPostHeight / 2 - 0.12, 0]}><boxGeometry args={[0.34, toolPostHeight, 0.42]} /><meshStandardMaterial color="#69767b" metalness={0.84} roughness={0.27} /></mesh>
        <mesh position={[0, toolPostHeight - 0.12, 0]} rotation={[0, 0, 0.08]}><boxGeometry args={[0.56, 0.16, 0.42]} /><meshStandardMaterial color="#d29a4d" metalness={0.8} roughness={0.25} /></mesh>
      </group>
      <group position={[toolAxis, toolRadius + 0.48, 0]}>
        <mesh position={[0, 0.22, 0]}><boxGeometry args={[0.86, 0.22, 0.32]} /><meshStandardMaterial color="#4b5960" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[-0.34, 0.04, 0]} rotation={[0, 0, -0.45]}><boxGeometry args={[0.45, 0.2, 0.34]} /><meshStandardMaterial color="#d18b43" metalness={0.82} roughness={0.24} /></mesh>
        <mesh position={[-0.52, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.18, 0.16, 0.2]} /><meshStandardMaterial color="#e6d6aa" metalness={0.78} roughness={0.2} /></mesh>
      </group>
      {/* Rear splash guard and front safety screen */}
      <mesh position={[0, 0.9, -1.0]}><boxGeometry args={[7.2, 3.0, 0.12]} /><meshStandardMaterial color="#27353a" metalness={0.42} roughness={0.45} /></mesh>
      <mesh position={[0, 0.9, -0.92]}><boxGeometry args={[6.4, 2.35, 0.025]} /><meshStandardMaterial color="#7896a0" transparent opacity={0.14} roughness={0.18} /></mesh>
      <mesh position={[0, 0.8, 1.0]}><boxGeometry args={[7.2, 2.75, 0.06]} /><meshStandardMaterial color="#8ca8b0" transparent opacity={0.08} roughness={0.18} /></mesh>
      {/* Operator console */}
      <group position={[3.75, -0.3, 0.8]}>
        <mesh><boxGeometry args={[0.34, 1.65, 0.9]} /><meshStandardMaterial color="#26343a" metalness={0.65} roughness={0.32} /></mesh>
        <mesh position={[-0.19, 0.32, 0]}><boxGeometry args={[0.025, 0.55, 0.62]} /><meshStandardMaterial color="#10191d" /></mesh>
        <mesh position={[-0.21, 0.33, 0]}><boxGeometry args={[0.015, 0.42, 0.48]} /><meshStandardMaterial color="#79aa9a" emissive="#1b493a" emissiveIntensity={0.6} /></mesh>
        {[-0.22, -0.02, 0.18].map((z, i) => <mesh key={i} position={[-0.2, -0.38, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.055, 0.06, 18]} /><meshStandardMaterial color={i === 0 ? '#d85b4b' : '#d29a4d'} /></mesh>)}
      </group>
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} rotateSpeed={0.72} zoomSpeed={0.85}
        enablePan minDistance={5} maxDistance={14} minPolarAngle={0.28} maxPolarAngle={Math.PI * 0.78}
        target={[0, -0.25, 0]} />
    </>
  )
}

export default function LatheTrainer() {
  const [program, setProgram] = useState(() => {
    try {
      return localStorage.getItem('cnc-learn-sim:lathe-program') ?? example
    } catch {
      return example
    }
  })
  const [current, setCurrent] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('cnc-learn-sim:lathe-step') ?? 0)
      return Number.isFinite(saved) && saved >= 0 ? saved : 0
    } catch {
      return 0
    }
  })
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState<'iso' | 'front' | 'top'>('iso')
  const [expanded, setExpanded] = useState(false)

  const result = useMemo(() => parseGCode(program), [program])
  const total = result.steps.length
  const safeCurrent = Math.min(current, Math.max(0, total - 1))
  const step = result.steps[safeCurrent]
  const state = step?.state ?? { x: 30, z: 5, motion: 'G00' as const, feed: 0, units: 'mm' as const, absolute: true }

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:lathe-program', program)
      localStorage.setItem('cnc-learn-sim:lathe-step', String(safeCurrent))
    } catch {
      // The trainer remains usable when browser storage is unavailable.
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

  const profile = useMemo(() => {
    const executed = result.steps.slice(0, safeCurrent + 1)
    const segments: {
      from: { x: number; z: number }
      to: { x: number; z: number }
    }[] = []
    let previous = { x: 0, z: 0 }
    let stockDiameter = 30
    let minZ = 0
    let maxZ = 0

    for (const item of executed) {
      stockDiameter = Math.max(stockDiameter, item.state.x)
      if (item.movement) {
        minZ = Math.min(minZ, previous.z, item.state.z)
        maxZ = Math.max(maxZ, previous.z, item.state.z)
        if (item.state.motion === 'G01') {
          segments.push({
            from: { ...previous },
            to: { x: item.state.x, z: item.state.z },
          })
        }
      }
      previous = { x: item.state.x, z: item.state.z }
    }

    const startZ = (minZ - 3) * 0.12
    const endZ = (maxZ + 3) * 0.12
    const stockRadius = Math.max(0.45, stockDiameter * 0.03)
    const sampleCount = 100
    const surface: Vector2[] = []

    for (let index = 0; index <= sampleCount; index += 1) {
      const z = startZ + ((endZ - startZ) * index) / sampleCount
      let radius = stockRadius

      for (const segment of segments) {
        const fromZ = segment.from.z * 0.12
        const toZ = segment.to.z * 0.12
        const fromRadius = Math.max(0.12, segment.from.x * 0.03)
        const toRadius = Math.max(0.12, segment.to.x * 0.03)

        if (Math.abs(toZ - fromZ) < 0.0001) {
          if (Math.abs(z - fromZ) <= 0.09 && toRadius < fromRadius) {
            radius = Math.min(radius, toRadius)
          }
          continue
        }

        const low = Math.min(fromZ, toZ)
        const high = Math.max(fromZ, toZ)
        if (z < low || z > high) continue

        const t = (z - fromZ) / (toZ - fromZ)
        const cutRadius = fromRadius + (toRadius - fromRadius) * t
        radius = Math.min(radius, Math.max(0.12, cutRadius))
      }

      surface.push(new Vector2(radius, z))
    }

    return [
      new Vector2(0, startZ),
      ...surface,
      new Vector2(0, endZ),
    ]
  }, [result.steps, safeCurrent])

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

  const updateProgram = (value: string) => {
    setProgram(value)
    setCurrent(0)
    setPlaying(false)
  }

  const reset = () => {
    setPlaying(false)
    setCurrent(0)
  }

  return (
    <section className="lathe-trainer">
      <div className="trainer-heading">
        <div>
          <span className="eyebrow">CNC CORE · MODULE 01</span>
          <h2>3D-токарный станок</h2>
        </div>
        <span className="trainer-status">● SIMULATOR</span>
      </div>

      <div className="trainer-machine">
        <div className="machine-label">3D-ЗАГОТОВКА · УЧЕБНАЯ МОДЕЛЬ СНЯТИЯ МАТЕРИАЛА</div>
        <div className="lathe-view-toolbar" role="group" aria-label="Ракурс модели">
          <button type="button" className={view === 'iso' ? 'active' : ''} aria-pressed={view === 'iso'} onClick={() => setView('iso')}>3D</button>
          <button type="button" className={view === 'front' ? 'active' : ''} aria-pressed={view === 'front'} onClick={() => setView('front')}>Спереди</button>
          <button type="button" className={view === 'top' ? 'active' : ''} aria-pressed={view === 'top'} onClick={() => setView('top')}>Сверху</button>
        </div>
        <div className={expanded ? "lathe-viewport expanded" : "lathe-viewport"}>
          <button type="button" className="lathe-expand" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? "Свернуть" : "На весь экран"}</button>
          <Canvas key={view} camera={{ position: view === 'front' ? [0, 1.5, 9] : view === 'top' ? [0, 9, 0.02] : [5.2, 3.4, 6.2], up: view === 'top' ? [0, 0, -1] : [0, 1, 0], fov: 42 }} dpr={[1, 1.15]} frameloop="demand">
            <LatheScene
              step={{ x: state.x, z: state.z, motion: state.motion }}
              profile={profile}
            />
          </Canvas>
          <div className="viewport-hint">Поворот: касание и перетаскивание · Масштаб: два пальца</div>
        </div>
        <div className="machine-readout">
          <div><small>X</small><strong>{state.x.toFixed(2)}</strong></div>
          <div><small>Z</small><strong>{state.z.toFixed(2)}</strong></div>
          <div><small>ПОДАЧА</small><strong>{state.feed ?? 0}</strong></div>
        </div>
        <div className="machine-readout secondary">
          <span>ДВИЖЕНИЕ: {state.motion}</span>
          <span>ЕДИНИЦЫ: {state.units}</span>
          <span>{state.absolute ? 'G90' : 'G91'}</span>
        </div>
      </div>

      <div className="playback-panel">
        <div className="playback-actions">
          <button type="button" onClick={reset}>Сначала</button>
          <button type="button" disabled={safeCurrent <= 0} onClick={() => { setPlaying(false); setCurrent(v => Math.max(0, v - 1)) }}>← Шаг</button>
          <button
            type="button"
            className="trainer-next"
            aria-label={playing ? "Приостановить симуляцию" : "Запустить симуляцию"}
            disabled={total < 2}
            onClick={() => {
              if (safeCurrent >= total - 1) setCurrent(0)
              setPlaying(value => !value)
            }}
          >
            {playing ? 'Ⅱ Пауза' : '▶ Старт'}
          </button>
          <button type="button" disabled={safeCurrent >= total - 1} onClick={() => { setPlaying(false); setCurrent(v => Math.min(total - 1, v + 1)) }}>Шаг →</button>
        </div>
        <div className="progress-heading">
          <strong>Выполнение программы</strong>
          <span>{total ? safeCurrent + 1 : 0} / {total}</span>
        </div>
        <input
          className="progress-range"
          type="range"
          min="0"
          max={Math.max(0, total - 1)}
          value={safeCurrent}
          onChange={event => { setPlaying(false); setCurrent(Number(event.target.value)) }}
          aria-label="Шаг выполнения программы"
        />
        <div className="speed-row">
          <label htmlFor="simulation-speed">Скорость симуляции</label>
          <select id="simulation-speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
            <option value="4">4×</option>
          </select>
        </div>
      </div>

      <div className="editor-heading">
        <strong>Редактор G-кода</strong>
        <span>{total} шагов</span>
      </div>
      <textarea
        ref={editorRef}
        className="gcode-editor"
        spellCheck={false}
        value={program}
        onChange={event => updateProgram(event.target.value)}
        aria-label="Редактор G-кода"
      />

      <div className="step-info" aria-live="polite" aria-atomic="true">
        <strong>Текущий шаг: {total ? safeCurrent + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
        <small>Строка программы: {step?.line ?? '—'}</small>
      </div>

      <ProgramInsights steps={result.steps} currentIndex={safeCurrent} errors={result.errors} axes={['x', 'z']} />

      <GCodeDiagnostics
        errors={result.errors}
        onJumpToLine={jumpToLine}
        successText="Команды распознаны в рамках учебного набора."
      />

      <div className="notice-card">
        <span>ⓘ</span>
        <p>Профиль детали упрощённо рассчитывается по выполненным линейным перемещениям G01. Это учебная визуализация, а не точная кинематическая модель промышленного станка. Поддерживаются G00, G01, G20, G21, G90, G91 и M30. Не подключается к реальному оборудованию и не предназначена для управления станком.</p>
      </div>
    </section>
  )
}
