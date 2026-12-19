import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import './MillingTrainer.css'

const route = [
  { x: -1.05, z: -0.42, y: -0.42, label: 'Подход к зоне обработки' },
  { x: -1.05, z: -0.42, y: -0.58, label: 'Учебное погружение по оси Y' },
  { x: -0.35, z: -0.42, y: -0.58, label: 'Перемещение по оси X' },
  { x: 0.35, z: -0.42, y: -0.58, label: 'Продолжение прохода по X' },
  { x: 1.05, z: -0.42, y: -0.58, label: 'Завершение прохода' },
  { x: 1.05, z: 0.42, y: -0.58, label: 'Переход по оси Z' },
  { x: 0.35, z: 0.42, y: -0.58, label: 'Обратный проход по X' },
  { x: -0.35, z: 0.42, y: -0.58, label: 'Обратный проход по X' },
  { x: -1.05, z: 0.42, y: -0.58, label: 'Завершение учебной траектории' },
]

function Block({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#8d9ba1" metalness={0.68} roughness={0.32} />
    </mesh>
  )
}

function MillingScene({ step }: { step: number }) {
  const point = route[step] ?? route[0]

  return (
    <>
      <color attach="background" args={['#101719']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 7, 5]} intensity={2} castShadow />
      <pointLight position={[-3, 2, -3]} intensity={0.65} color="#ff9b43" />
      <Grid
        position={[0, -1.08, 0]}
        args={[12, 12]}
        cellSize={0.5}
        cellColor="#34444a"
        sectionSize={2}
        sectionColor="#53656b"
        fadeDistance={14}
        infiniteGrid
      />
      <Block position={[0, -0.88, 0]} size={[4, 0.18, 2.6]} />
      <Block position={[-1.6, -0.52, 0]} size={[0.8, 0.54, 2.6]} />
      <Block position={[1.6, -0.52, 0]} size={[0.8, 0.54, 2.6]} />
      <Block position={[0, -0.52, -0.9]} size={[2.4, 0.54, 0.8]} />
      <Block position={[0, -0.52, 0.9]} size={[2.4, 0.54, 0.8]} />
      <mesh position={[0, -0.755, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.05, 1.0]} />
        <meshStandardMaterial color="#35474b" metalness={0.45} roughness={0.6} />
      </mesh>
      <group position={[point.x, point.y, point.z]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.58, 32]} />
          <meshStandardMaterial color="#c2cbd0" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.22, 8]} />
          <meshStandardMaterial color="#d6a14f" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>
      <OrbitControls
        makeDefault
        enablePan
        minDistance={4}
        maxDistance={12}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.88}
      />
    </>
  )
}

export default function MillingTrainer() {
  const [current, setCurrent] = useState(() => {
    try {
      const value = Number(localStorage.getItem('cnc-learn-sim:milling-step') ?? 0)
      return Number.isInteger(value) ? Math.max(0, Math.min(route.length - 1, value)) : 0
    } catch {
      return 0
    }
  })
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:milling-step', String(current))
    } catch {
      // Keep the simulator usable if storage is unavailable.
    }
  }, [current])

  useEffect(() => {
    if (!playing) return
    if (current >= route.length - 1) {
      setPlaying(false)
      return
    }
    const timer = window.setInterval(() => {
      setCurrent(value => Math.min(route.length - 1, value + 1))
    }, 1000 / speed)
    return () => window.clearInterval(timer)
  }, [playing, current, speed])

  const reset = () => {
    setPlaying(false)
    setCurrent(0)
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
            <MillingScene step={current} />
          </Canvas>
          <div className="milling-hint">Поворот: перетаскивание · Масштаб: жест двумя пальцами</div>
        </div>
        <div className="milling-readout">
          <div><small>X</small><strong>{route[current].x.toFixed(2)}</strong></div>
          <div><small>Y</small><strong>{route[current].y.toFixed(2)}</strong></div>
          <div><small>Z</small><strong>{route[current].z.toFixed(2)}</strong></div>
        </div>
      </div>

      <div className="milling-playback">
        <div className="milling-actions">
          <button onClick={reset}>Сначала</button>
          <button disabled={current <= 0} onClick={() => { setPlaying(false); setCurrent(value => Math.max(0, value - 1)) }}>← Шаг</button>
          <button className="milling-start" onClick={() => {
            if (current >= route.length - 1) setCurrent(0)
            setPlaying(value => !value)
          }}>{playing ? 'Ⅱ Пауза' : '▶ Старт'}</button>
          <button disabled={current >= route.length - 1} onClick={() => { setPlaying(false); setCurrent(value => Math.min(route.length - 1, value + 1)) }}>Шаг →</button>
        </div>
        <div className="milling-progress-title">
          <strong>Этап траектории</strong>
          <span>{current + 1} / {route.length}</span>
        </div>
        <input
          type="range"
          min="0"
          max={route.length - 1}
          value={current}
          onChange={event => { setPlaying(false); setCurrent(Number(event.target.value)) }}
          aria-label="Этап фрезерной траектории"
        />
        <div className="milling-step-note">{route[current].label}</div>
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

      <div className="notice-card">
        <span>ⓘ</span>
        <p>Это учебная демонстрация трёх осей и условной траектории фрезы. Геометрия заготовки упрощена; симулятор не рассчитывает реальные режимы резания и не управляет оборудованием.</p>
      </div>
    </section>
  )
}
