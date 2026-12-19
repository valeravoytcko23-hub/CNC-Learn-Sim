import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { LatheGeometry, Vector2 } from 'three'
import { parseGCode } from '../cnc/gcode'
import GCodeDiagnostics from './GCodeDiagnostics'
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
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color="#9aa7ad" metalness={0.78} roughness={0.28} />
    </mesh>
  )
}

function LatheScene({ step, profile }: { step: StepState; profile: Vector2[] }) {
  const toolY = Math.max(-2.7, Math.min(1.1, step.z * 0.12))
  const toolRadius = Math.max(0.12, Math.min(2.2, step.x * 0.03))

  return (
    <>
      <color attach="background" args={['#101719']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 7, 6]} intensity={2.1} castShadow />
      <pointLight position={[-4, 1, -3]} intensity={0.65} color="#ff9b43" />
      <Grid
        position={[0, -2.85, 0]}
        args={[12, 12]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#34444a"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#53656b"
        fadeDistance={16}
        infiniteGrid
      />
      <Workpiece profile={profile} />
      <group position={[toolRadius + 0.48, toolY, 0]}>
        <mesh position={[0.42, 0, 0]} castShadow>
          <boxGeometry args={[0.9, 0.2, 0.34]} />
          <meshStandardMaterial color="#4d5960" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[-0.12, -0.08, 0]} rotation={[0, 0, -0.55]} castShadow>
          <coneGeometry args={[0.22, 0.42, 4]} />
          <meshStandardMaterial color="#e5a84e" metalness={0.72} roughness={0.25} />
        </mesh>
      </group>
      <OrbitControls
        makeDefault
        enablePan
        minDistance={4}
        maxDistance={13}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.88}
      />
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
        <div className="lathe-viewport">
          <Canvas camera={{ position: [5.2, 3.4, 6.2], fov: 42 }} shadows dpr={[1, 1.7]}>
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
          <button onClick={reset}>Сначала</button>
          <button disabled={safeCurrent <= 0} onClick={() => { setPlaying(false); setCurrent(v => Math.max(0, v - 1)) }}>← Шаг</button>
          <button
            className="trainer-next"
            disabled={!total}
            onClick={() => {
              if (safeCurrent >= total - 1) setCurrent(0)
              setPlaying(value => !value)
            }}
          >
            {playing ? 'Ⅱ Пауза' : '▶ Старт'}
          </button>
          <button disabled={safeCurrent >= total - 1} onClick={() => { setPlaying(false); setCurrent(v => Math.min(total - 1, v + 1)) }}>Шаг →</button>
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

      <div className="step-info">
        <strong>Текущий шаг: {total ? safeCurrent + 1 : 0} / {total}</strong>
        <span>{step?.note ?? 'Нет выполняемых команд'}</span>
        <code>{step?.source ?? '—'}</code>
        <small>Строка программы: {step?.line ?? '—'}</small>
      </div>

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
