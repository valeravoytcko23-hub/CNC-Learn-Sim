import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import './studio.css'

type PartId = 'enclosure' | 'bed' | 'headstock' | 'spindle' | 'carriage' | 'tailstock' | 'console'
type PartInfo = { id: PartId; name: string; role: string; detail: string }

const PARTS: PartInfo[] = [
  { id: 'enclosure', name: 'Защитный корпус', role: 'Внешняя оболочка учебной модели', detail: 'Показывает общий принцип отделения рабочей зоны от пространства вокруг станка. В модели панели полупрозрачны, чтобы было удобно рассматривать внутреннюю компоновку.' },
  { id: 'bed', name: 'Станина', role: 'Несущая основа', detail: 'На схеме это длинная базовая часть конструкции, относительно которой расположены основные узлы. Геометрия условная и не является чертежом.' },
  { id: 'headstock', name: 'Шпиндельная бабка', role: 'Узел в передней части модели', detail: 'Крупный корпусной узел. В учебной модели выделен отдельно, чтобы изучать его место в общей компоновке.' },
  { id: 'spindle', name: 'Шпиндельная группа', role: 'Центральный вращательный узел (схематично)', detail: 'Показана как отдельный визуальный объект для изучения терминологии. Модель не демонстрирует рабочие режимы и не описывает настройку оборудования.' },
  { id: 'carriage', name: 'Суппортная группа', role: 'Подвижный узел в общей компоновке', detail: 'Схематичный блок на станине. Здесь можно изучить его расположение и взаимное положение с другими крупными узлами.' },
  { id: 'tailstock', name: 'Задняя бабка', role: 'Узел на противоположной стороне', detail: 'Показана как отдельный корпусной элемент. Пропорции и детали условные, не предназначены для изготовления или настройки.' },
  { id: 'console', name: 'Пульт управления', role: 'Интерфейсная часть корпуса', detail: 'Визуальное представление операторского интерфейса без действующих команд, подключения к контроллеру или управления приводами.' },
]

type CameraView = 'overview' | 'front' | 'top'

function CameraPreset({ view }: { view: CameraView }) {
  const { camera, controls, invalidate } = useThree()
  useEffect(() => {
    const orbit = controls as (THREE.EventDispatcher & { target: THREE.Vector3; update: () => void }) | null
    const presets: Record<CameraView, [number, number, number]> = {
      overview: [8, 6, 9],
      front: [0, 3.2, 12],
      top: [0, 13, 0.01],
    }
    const [x, y, z] = presets[view]
    camera.position.set(x, y, z)
    camera.lookAt(0, 1.3, 0)
    if (orbit) {
      orbit.target.set(0, 1.3, 0)
      orbit.update()
    }
    invalidate()
  }, [camera, controls, invalidate, view])
  return null
}

function Machine({ selected, onSelect }: { selected: PartId; onSelect: (id: PartId) => void }) {
  const shell = '#303b46'
  const metal = '#9ba8b2'
  const accent = '#d99a48'
  const highlight = (id: PartId) => selected === id ? '#f4bd67' : undefined
  const common = { metalness: 0.68, roughness: 0.32 }
  return <group position={[0, -0.45, 0]} rotation={[0, -0.38, 0]}>
    <group onClick={e => { e.stopPropagation(); onSelect('bed') }}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[6.4, 0.65, 1.45]} />
        <meshStandardMaterial color={highlight('bed') ?? shell} {...common} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[6.65, 0.18, 1.6]} />
        <meshStandardMaterial color="#1c252d" {...common} />
      </mesh>
      {[-2.45, -1.25, 0, 1.25, 2.45].map(x => <mesh key={x} position={[x, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.12, 1.5]} />
        <meshStandardMaterial color="#65727e" {...common} />
      </mesh>)}
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('headstock') }}>
      <mesh position={[-2.35, 1.28, 0]}>
        <boxGeometry args={[1.35, 1.65, 1.55]} />
        <meshStandardMaterial color={highlight('headstock') ?? '#485664'} {...common} />
      </mesh>
      <mesh position={[-2.35, 2.15, 0]}>
        <boxGeometry args={[1.05, 0.12, 1.2]} />
        <meshStandardMaterial color="#778692" {...common} />
      </mesh>
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('spindle') }}>
      <mesh position={[-1.57, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.34, 0.34, 0.72, 48]} />
        <meshStandardMaterial color={highlight('spindle') ?? metal} {...common} />
      </mesh>
      <mesh position={[-1.13, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.48, 0.48, 0.2, 48]} />
        <meshStandardMaterial color={highlight('spindle') ?? '#697782'} {...common} />
      </mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[-1.0, 1.35 + Math.cos(i * Math.PI * 2 / 3) * 0.28, Math.sin(i * Math.PI * 2 / 3) * 0.28]}>
        <boxGeometry args={[0.24, 0.12, 0.12]} />
        <meshStandardMaterial color={accent} {...common} />
      </mesh>)}
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('carriage') }}>
      <mesh position={[0.2, 1.0, 0]}>
        <boxGeometry args={[1.45, 0.55, 1.1]} />
        <meshStandardMaterial color={highlight('carriage') ?? '#65727e'} {...common} />
      </mesh>
      <mesh position={[0.2, 1.42, 0]}>
        <boxGeometry args={[0.88, 0.32, 0.82]} />
        <meshStandardMaterial color="#3b4853" {...common} />
      </mesh>
      <mesh position={[0.2, 1.72, 0]}>
        <boxGeometry args={[0.48, 0.28, 0.48]} />
        <meshStandardMaterial color={accent} {...common} />
      </mesh>
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('tailstock') }}>
      <mesh position={[2.45, 1.08, 0]}>
        <boxGeometry args={[1.05, 1.05, 1.25]} />
        <meshStandardMaterial color={highlight('tailstock') ?? '#53616d'} {...common} />
      </mesh>
      <mesh position={[1.83, 1.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 0.58, 32]} />
        <meshStandardMaterial color={metal} {...common} />
      </mesh>
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('console') }}>
      <mesh position={[3.45, 1.48, 0.65]} rotation={[0, -0.22, 0]}>
        <boxGeometry args={[0.72, 1.05, 0.28]} />
        <meshStandardMaterial color={highlight('console') ?? '#26343f'} {...common} />
      </mesh>
      <mesh position={[3.45, 1.65, 0.81]} rotation={[0, -0.22, 0]}>
        <boxGeometry args={[0.53, 0.38, 0.025]} />
        <meshStandardMaterial color="#142b31" emissive="#16414a" emissiveIntensity={0.25} />
      </mesh>
      {[-0.18, 0, 0.18].map(x => <mesh key={x} position={[3.45 + x, 1.23, 0.82]}>
        <cylinderGeometry args={[0.045, 0.045, 0.035, 20]} />
        <meshStandardMaterial color={accent} />
      </mesh>)}
    </group>
    <group onClick={e => { e.stopPropagation(); onSelect('enclosure') }}>
      <mesh position={[0, 2.0, -0.78]}>
        <boxGeometry args={[6.2, 2.85, 0.08]} />
        <meshStandardMaterial color={highlight('enclosure') ?? '#8da0ad'} transparent opacity={selected === 'enclosure' ? 0.24 : 0.12} metalness={0.25} roughness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.15, 3.42, -0.78]}>
        <boxGeometry args={[6.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#87949e" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[-0.15, 2.0, -0.78]}>
        <boxGeometry args={[0.08, 2.8, 0.08]} />
        <meshStandardMaterial color="#87949e" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  </group>
}

export default function WorkshopStudio() {
  const [selected, setSelected] = useState<PartId>('bed')
  const [cameraView, setCameraView] = useState<CameraView>('overview')
  const active = PARTS.find(p => p.id === selected) ?? PARTS[0]
  return <section className="studio">
    <header className="studio-heading">
      <div><span className="studio-kicker">SPATIAL LEARNING / 01</span><h2>Токарный станок</h2><p>Интерактивная учебная модель · условная компоновка</p></div>
      <span className="studio-state">3D LAB</span>
    </header>
    <div className="studio-viewport">
      <Canvas dpr={[1, 1.25]} frameloop="demand" camera={{ position: [8, 6, 9], fov: 38 }} gl={{ antialias: false, powerPreference: 'low-power', alpha: false }}>
        <color attach="background" args={['#111820']} />
        <fog attach="fog" args={['#111820', 12, 24]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 9, 7]} intensity={1.8} />
        <pointLight position={[-5, 4, -3]} intensity={0.7} color="#8fc6ff" />
        <Suspense fallback={null}>
          <Machine selected={selected} onSelect={setSelected} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.39, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#18232c" roughness={0.96} /></mesh>
        </Suspense>
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} enablePan={false} minDistance={5} maxDistance={17} maxPolarAngle={Math.PI * 0.49} />
        <CameraPreset view={cameraView} />
      </Canvas>
      <div className="studio-camera-controls" role="group" aria-label="Ракурс модели">
        <button type="button" aria-pressed={cameraView === 'overview'} onClick={() => setCameraView('overview')}>Обзор</button>
        <button type="button" aria-pressed={cameraView === 'front'} onClick={() => setCameraView('front')}>Спереди</button>
        <button type="button" aria-pressed={cameraView === 'top'} onClick={() => setCameraView('top')}>Сверху</button>
      </div>
      <div className="studio-hint">Перетаскивай для осмотра · масштабируй двумя пальцами</div>
    </div>
    <div className="studio-layout">
      <div className="studio-parts">
        <div className="studio-panel-title">УЗЛЫ МОДЕЛИ <span>{PARTS.length}</span></div>
        {PARTS.map((part, index) => <button key={part.id} className={selected === part.id ? 'selected' : ''} onClick={() => setSelected(part.id)}>
          <span className="studio-part-index">{String(index + 1).padStart(2, '0')}</span><span>{part.name}</span><span className="studio-chevron">↗</span>
        </button>)}
      </div>
      <article className="studio-inspector">
        <span className="studio-kicker">COMPONENT INSPECTOR</span>
        <h3>{active.name}</h3>
        <p className="studio-role">{active.role}</p>
        <p>{active.detail}</p>
        <span className="studio-model-note">Учебная визуализация. Не является чертежом, инструкцией по эксплуатации или цифровым двойником оборудования.</span>
      </article>
    </div>
  </section>
}
