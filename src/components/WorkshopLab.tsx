import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Grid, Html, OrbitControls } from '@react-three/drei'
import { CylinderGeometry } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import './WorkshopLab.css'
import MachineParts from './MachineParts'
import ToolGuide from './ToolGuide'
import { getLabPanelStatus } from '../learning/labPanel'
import { getGraphicsProfile, type GraphicsQuality } from '../learning/graphicsQuality'

type InsertShape = 'triangle' | 'square' | 'diamond80' | 'diamond55' | 'round'
type ToolKind = 'turning' | 'boring' | 'grooving' | 'threading'
type Stock = 'steel' | 'aluminium' | 'stainless' | 'brass' | 'plastic'
type MachineSize = 'compact' | 'standard' | 'large'
type MachineView = 'iso' | 'front' | 'top' | 'side' | 'rear'
type MachinePartId = 'bed' | 'head' | 'chuck' | 'jaws' | 'stock' | 'carriage' | 'tool' | 'tail' | 'guard' | 'control'
const machinePartLabels: Record<MachinePartId, string> = { bed: 'Станина', head: 'Шпиндельная бабка', chuck: 'Патрон', jaws: 'Кулачки', stock: 'Заготовка', carriage: 'Суппорт', tool: 'Инструментальный узел', tail: 'Задняя бабка', guard: 'Защитное ограждение', control: 'Пульт управления' }
const machinePartStudy: Record<MachinePartId, { purpose: string; lookFor: string }> = {
  bed: { purpose: 'Несущая основа: объединяет основные узлы и задаёт базу для их взаимного расположения.', lookFor: 'Найди направляющие и проследи, какие узлы расположены на станине.' },
  head: { purpose: 'Шпиндельная бабка содержит узел главного вращения; к её передней части относится шпиндельный носок.', lookFor: 'Сравни положение бабки, шпинделя и установленного на нём патрона.' },
  chuck: { purpose: 'Патрон — зажимное устройство, связанное со шпинделем и удерживающее заготовку.', lookFor: 'Отдели корпус патрона от отдельных кулачков и самой заготовки.' },
  jaws: { purpose: 'Кулачки — контактные элементы зажимного механизма; они относятся к патрону.', lookFor: 'Найди отдельные выступающие элементы внутри условной модели патрона.' },
  stock: { purpose: 'Заготовка — исходный материал, из которого в учебном процессе рассматривают получение детали.', lookFor: 'Проследи её ось относительно патрона и режущего инструмента.' },
  carriage: { purpose: 'Суппортная группа несёт инструментальную систему и перемещается относительно станины.', lookFor: 'Найди основание суппорта и расположенный над ним инструментальный узел.' },
  tool: { purpose: 'Инструментальная сборка связывает державку и режущий элемент с суппортом.', lookFor: 'Различай держатель, державку и сменную пластину — это не одно и то же.' },
  tail: { purpose: 'Задняя бабка может поддерживать длинную заготовку или нести оснастку — в зависимости от конструкции.', lookFor: 'Сравни её расположение со шпиндельной бабкой на противоположной стороне.' },
  guard: { purpose: 'Защитное ограждение отделяет рабочую зону и относится к системе безопасности станка.', lookFor: 'Определи, какую часть рабочей зоны закрывает условная панель.' },
  control: { purpose: 'Система управления отображает состояние станка и обеспечивает интерфейс взаимодействия оператора с ним.', lookFor: 'Отличай пульт от приводов и механических узлов, которыми управляет система.' },
}
const recognitionQuiz: { prompt: string; answer: MachinePartId; options: MachinePartId[] }[] = [
  { prompt: 'Как называется несущая основа, на которой располагаются основные узлы?', answer: 'bed', options: ['bed', 'carriage', 'tail'] },
  { prompt: 'Какой узел содержит систему главного вращения?', answer: 'head', options: ['head', 'control', 'chuck'] },
  { prompt: 'Как называется зажимное устройство, связанное со шпинделем?', answer: 'chuck', options: ['jaws', 'chuck', 'tool'] },
  { prompt: 'Какие элементы непосредственно относятся к зажимному механизму патрона?', answer: 'jaws', options: ['jaws', 'stock', 'guard'] },
  { prompt: 'Как называется исходный материал, из которого получают деталь?', answer: 'stock', options: ['stock', 'bed', 'carriage'] },
  { prompt: 'Какой узел несёт инструментальную систему и перемещается относительно станины?', answer: 'carriage', options: ['carriage', 'head', 'control'] },
  { prompt: 'Как называется узел, связывающий режущий элемент с суппортом?', answer: 'tool', options: ['tool', 'chuck', 'tail'] },
  { prompt: 'Как называется узел, расположенный напротив шпиндельной бабки и способный поддерживать заготовку?', answer: 'tail', options: ['tail', 'guard', 'bed'] },
  { prompt: 'Какой компонент отделяет рабочую зону и относится к системе безопасности?', answer: 'guard', options: ['guard', 'control', 'stock'] },
  { prompt: 'Как называется интерфейс взаимодействия оператора с системой станка?', answer: 'control', options: ['control', 'head', 'carriage'] },
]
const relationQuiz: { source: MachinePartId; prompt: string; answer: MachinePartId; options: MachinePartId[]; why: string }[] = [
  { source: 'bed', prompt: 'Какой узел в учебной схеме напрямую связан со станиной?', answer: 'carriage', options: ['carriage', 'chuck', 'guard'], why: 'Суппортная группа и задняя бабка располагаются относительно станины; здесь показана связь со суппортом.' },
  { source: 'head', prompt: 'С каким узлом непосредственно связана шпиндельная бабка в схеме?', answer: 'chuck', options: ['chuck', 'tool', 'guard'], why: 'Патрон устанавливается на шпиндельный узел. Это условная схема взаимосвязей, а не сборочный чертёж.' },
  { source: 'chuck', prompt: 'Какие элементы относятся к зажимному узлу патрона?', answer: 'jaws', options: ['jaws', 'carriage', 'control'], why: 'Кулачки — элементы зажимного механизма патрона.' },
  { source: 'stock', prompt: 'Какой узел в модели связан с заготовкой и инструментальной сборкой?', answer: 'tool', options: ['tool', 'tail', 'control'], why: 'Заготовка и инструмент показаны как связанные элементы учебной рабочей зоны.' },
  { source: 'carriage', prompt: 'Какой компонент несёт инструментальную сборку?', answer: 'tool', options: ['tool', 'chuck', 'guard'], why: 'Инструментальная сборка размещена на суппортной группе.' },
  { source: 'control', prompt: 'Какой механический узел связан с системой управления в учебной схеме?', answer: 'head', options: ['head', 'jaws', 'stock'], why: 'Система управления взаимодействует с узлами станка; конкретная архитектура зависит от модели оборудования.' },
]
const modelAuditTasks: { prompt: string; claim: string; answer: MachinePartId; options: MachinePartId[]; explanation: string }[] = [
  { prompt: 'Проверь подпись к условной схеме: какой компонент действительно относится к патрону?', claim: '«Кулачки — часть суппортной группы»', answer: 'chuck', options: ['chuck', 'carriage', 'control'], explanation: 'Кулачки относятся к зажимному механизму патрона, а не к суппорту.' },
  { prompt: 'Найди ошибку в описании несущей структуры.', claim: '«Станина — это подвижный режущий инструмент»', answer: 'bed', options: ['bed', 'tool', 'stock'], explanation: 'Станина — несущая основа условной модели. Инструментальная сборка и заготовка — другие компоненты.' },
  { prompt: 'Проверь, правильно ли назван интерфейс управления.', claim: '«Пульт управления — это зажимное устройство заготовки»', answer: 'control', options: ['control', 'chuck', 'jaws'], explanation: 'Пульт относится к системе управления и интерфейсу оператора; зажимное устройство — патрон.' },
  { prompt: 'В подписи перепутали узел и его назначение. Что должно быть указано?', claim: '«Защитное ограждение служит для отображения состояния системы»', answer: 'guard', options: ['guard', 'control', 'tail'], explanation: 'Ограждение отделяет рабочую зону. Отображение состояния относится к системе управления.' },
  { prompt: 'Проверь описание инструментального узла.', claim: '«Инструментальная сборка удерживает заготовку вместо патрона»', answer: 'tool', options: ['tool', 'chuck', 'bed'], explanation: 'Инструментальная сборка связана с суппортом; патрон — отдельный зажимной компонент.' },
]
const machinePartRelations: Record<MachinePartId, MachinePartId[]> = {
  bed: ['head', 'carriage', 'tail'], head: ['chuck', 'bed', 'control'], chuck: ['head', 'jaws', 'stock'],
  jaws: ['chuck', 'stock'], stock: ['chuck', 'jaws', 'tool', 'guard'], carriage: ['bed', 'tool', 'control'],
  tool: ['carriage', 'stock', 'control'], tail: ['bed', 'head', 'stock'], guard: ['stock', 'control'], control: ['head', 'carriage', 'guard'],
}
const explodedPartOffsets: Record<MachinePartId, [number, number, number]> = {
  bed: [0, -0.22, 0], head: [0, 0.08, -0.72], chuck: [0, 0.08, -0.92], jaws: [0, 0.42, -1.18],
  stock: [0, 0.48, 0.82], carriage: [0.78, 0.3, 0.34], tool: [1.05, 0.72, 0.28],
  tail: [0, 0.52, 0.92], guard: [0, 1.02, 0.72], control: [1.08, 0.48, -0.35],
}

function getFocusTarget(part: MachinePartId, kind: ToolKind, size: MachineSize, exploded = false, explodeAmount = 1): [number, number, number] {
  const radius = size === 'compact' ? 0.48 : size === 'large' ? 0.7 : 0.58
  const length = size === 'compact' ? 3.2 : size === 'large' ? 4.9 : 4
  const toolX = kind === 'boring' ? -radius * 0.45 : radius + 0.42
  const targets: Record<MachinePartId, [number, number, number]> = {
    bed: [0, -0.15, 0.5],
    head: [0, 0.15, -2.05],
    chuck: [0, 0.12, -0.94],
    jaws: [0, 0.1, -1.18],
    stock: [0, 0.08, 0.95],
    carriage: [toolX + 0.25, 0.05, 0.28],
    tool: [toolX, 0.45, 0.28],
    tail: [0, 0.1, length / 2 + 0.72],
    guard: [0, 0.95, 0.05],
    control: [2.9, 0.25, -0.35],
  }
  const target = targets[part]
  const offset = exploded ? explodedPartOffsets[part] : [0, 0, 0]
  return [target[0] + offset[0] * explodeAmount, target[1] + offset[1] * explodeAmount, target[2] + offset[2] * explodeAmount]
}


function readChoice<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(`cnc-lab:${key}`)
    return value && allowed.includes(value as T) ? value as T : fallback
  } catch {
    return fallback
  }
}

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const value = localStorage.getItem(`cnc-lab:${key}`)
    return value === null ? fallback : value === 'true'
  } catch {
    return fallback
  }
}

const insertInfo: Record<InsertShape, { name: string; code: string; use: string; caution: string }> = {
  triangle: { name: 'Треугольная', code: 'T · 60°', use: 'Универсальная геометрия с несколькими рабочими вершинами. Удобна для учебного сравнения доступности к уступам.', caution: 'Острая вершина чувствительнее к ударным нагрузкам.' },
  square: { name: 'Квадратная', code: 'S · 90°', use: 'Прочная форма с большим углом при вершине. Часто рассматривается для стабильного наружного точения.', caution: 'Нужна проверка зазора у уступов и соседних поверхностей.' },
  diamond80: { name: 'Ромбическая 80°', code: 'C · 80°', use: 'Более прочная геометрия вершины по сравнению с острым ромбом 55°. В учебной модели удобно сравнивать доступность и форму вершины.', caution: 'Проверяют доступ к уступам и требуемый профиль; одной формы недостаточно для выбора пластины.' },
  diamond55: { name: 'Ромбическая 55°', code: 'D · 55°', use: 'Острая геометрия помогает изучать доступ к профилям и фасонным участкам.', caution: 'Более острая вершина обычно чувствительнее к нагрузке; совместимость и назначение проверяют по полной маркировке.' },
  round: { name: 'Круглая', code: 'R · круглая', use: 'Плавная кромка подходит для изучения профильных переходов и распределения нагрузки.', caution: 'Требует свободного пространства вокруг обрабатываемого профиля.' },
}

const toolInfo: Record<ToolKind, { name: string; holder: string; purpose: string }> = {
  turning: { name: 'Наружное точение', holder: 'PCLNR · учебный держатель', purpose: 'Обработка наружной поверхности и торца. Начинай изучение с назначения державки, направления подхода и формы пластины.' },
  boring: { name: 'Расточная оправка', holder: 'SCLCR · учебная оправка', purpose: 'Работа с внутренней поверхностью отверстия. Важно понимать вылет оправки и доступность внутреннего пространства.' },
  grooving: { name: 'Канавочный резец', holder: 'MGEHR · учебный держатель', purpose: 'Формирование канавок. Ширина пластины связана с шириной канавки; важны ориентация и жёсткость.' },
  threading: { name: 'Резьбовой резец', holder: 'SER · учебный держатель', purpose: 'Формирование профиля резьбы. Пластина и держатель выбираются под тип и направление резьбы.' },
}

const stockInfo: Record<Stock, { name: string; color: string; note: string }> = {
  steel: { name: 'Конструкционная сталь', color: '#aeb9c0', note: 'Базовый учебный материал для разбора наружного точения.' },
  aluminium: { name: 'Алюминиевый сплав', color: '#c7d5dc', note: 'Лёгкий цветной металл; изучай влияние материала на выбор геометрии и стружкоотвод.' },
  stainless: { name: 'Нержавеющая сталь', color: '#9aa9b2', note: 'Материал с особыми требованиями к геометрии и тепловому режиму.' },
  brass: { name: 'Латунь', color: '#c89c48', note: 'Цветной сплав; полезен для сравнения поведения разных групп материалов.' },
  plastic: { name: 'Инженерный пластик', color: '#d4d9df', note: 'Полимерная заготовка; учитывай, что свойства пластика отличаются от металлов.' },
}

function CameraZoom({ zoom }: { zoom: number }) {
  const { camera, invalidate } = useThree()
  useEffect(() => {
    // Three.js cameras are intentionally mutable; projection must be refreshed after changing zoom.
    // oxlint-disable-next-line react-hooks/immutability
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, zoom, invalidate])
  return null
}

function MachineModel({ shape, kind, stock, size, guard, tailstock, jaws, selectedPart, onSelectPart, showMarkers, isolateMode, explodedMode, focusTarget, workLightIntensity, showInternals, showCutaway, showFineDetail, showCoordinateGuide, explodeAmount, internalLayers }: {
  shape: InsertShape; kind: ToolKind; stock: Stock; size: MachineSize; guard: boolean; tailstock: boolean; jaws: 3 | 4
  selectedPart: MachinePartId; onSelectPart: (part: MachinePartId) => void; showMarkers: boolean; isolateMode: boolean; explodedMode: boolean
  focusTarget: [number, number, number]; workLightIntensity: number; showInternals: boolean; showCutaway: boolean; showFineDetail: boolean; showCoordinateGuide: boolean; explodeAmount: number; internalLayers: { shaft: boolean; bearings: boolean; transmission: boolean }
}) {
  const { camera, invalidate } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const previousFocus = useRef(focusTarget)
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const previous = previousFocus.current
    const delta = [focusTarget[0] - previous[0], focusTarget[1] - previous[1], focusTarget[2] - previous[2]]
    if (delta.some(value => value !== 0)) camera.position.set(camera.position.x + delta[0], camera.position.y + delta[1], camera.position.z + delta[2])
    controls.target.set(...focusTarget)
    controls.update()
    previousFocus.current = focusTarget
    invalidate()
  }, [camera, focusTarget, invalidate])
  const dimensions = size === 'compact' ? [5.8, 1.25, 1.7] : size === 'large' ? [8.4, 1.8, 2.3] : [7, 1.5, 2]
  const length = size === 'compact' ? 3.2 : size === 'large' ? 4.9 : 4
  const radius = size === 'compact' ? 0.48 : size === 'large' ? 0.7 : 0.58
  const insertGeometry = useMemo(() => {
    const sides = shape === 'triangle' ? 3 : shape === 'round' ? 32 : 4
    const geo = new CylinderGeometry(0.24, 0.24, 0.13, sides)
    if (shape === 'diamond55') geo.rotateY(Math.PI / 4)
    if (shape === 'diamond80') geo.rotateY(Math.PI / 8)
    return geo
  }, [shape])
  const stockGeometry = useMemo(() => new CylinderGeometry(radius, radius, length, 64), [radius, length])
  useEffect(() => () => { insertGeometry.dispose(); stockGeometry.dispose() }, [insertGeometry, stockGeometry])
  const stockMaterial = stockInfo[stock]
  const toolX = kind === 'boring' ? -radius * 0.45 : radius + 0.42
  const pick = (part: MachinePartId) => ({ onClick: (event: { stopPropagation: () => void }) => { event.stopPropagation(); onSelectPart(part) } })
  const isPartVisible = (part: MachinePartId) => !isolateMode || selectedPart === part || machinePartRelations[selectedPart].includes(part)
  const partPosition = (part: MachinePartId, position: [number, number, number]): [number, number, number] => {
    const offset = explodedMode ? explodedPartOffsets[part] : [0, 0, 0]
    return [position[0] + offset[0] * explodeAmount, position[1] + offset[1] * explodeAmount, position[2] + offset[2] * explodeAmount]
  }
  const material = (part: MachinePartId, color: string, metalness = 0.55, roughness = 0.38) => (
    <meshStandardMaterial color={selectedPart === part ? '#ffb35f' : color}
      emissive={selectedPart === part ? '#9a4d16' : '#000000'}
      emissiveIntensity={selectedPart === part ? 0.32 : 0}
      metalness={metalness} roughness={roughness} />
  )

  const marker = (part: MachinePartId, label: string, position: [number, number, number]) => (
    <Html key={part} position={partPosition(part, position)} center distanceFactor={10} zIndexRange={[20, 0]}>
      <button
        type="button"
        className={selectedPart === part ? 'workshop-part-marker active' : 'workshop-part-marker'}
        aria-label={`Выбрать узел: ${machinePartLabels[part]}`}
        aria-pressed={selectedPart === part}
        onClick={(event) => { event.stopPropagation(); onSelectPart(part) }}
      >
        <span />{label}
      </button>
    </Html>
  )

  return (
    <>
      <color attach="background" args={['#0b1216']} />
      <fog attach="fog" args={['#0b1216', 12, 24]} />
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#d9e7ef', '#253039', 1.05]} />
      <directionalLight position={[5, 9, 6]} intensity={2.25} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-camera-near={1} shadow-camera-far={18} />
      <pointLight position={[-4, 3, -3]} intensity={1.1} color="#ffb56e" />
      <pointLight position={[4, 2, 4]} intensity={0.55} color="#7ba5ba" />
      <spotLight position={[0, 3.8, 0.2]} angle={0.58} penumbra={0.72} intensity={workLightIntensity} distance={9} color="#f5d6a5" />
      <ContactShadows position={[0, -1.265, 0]} opacity={0.48} scale={14} blur={2.8} far={4.5} resolution={256} color="#05090c" />
      <Grid position={[0, -1.28, 0]} args={[18, 16]} cellSize={0.5} cellColor="#263a42" sectionSize={2} sectionColor="#46606a" fadeDistance={19} infiniteGrid />
      {showCoordinateGuide && <group position={[0, 0.08, 0.95]}>
        <mesh position={[1.28, 0, 0]}><boxGeometry args={[2.56, 0.018, 0.018]} /><meshBasicMaterial color="#62b8e8" /></mesh>
        <mesh position={[2.62, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.075, 0.2, 16]} /><meshBasicMaterial color="#62b8e8" /></mesh>
        <mesh position={[0, 0, 1.42]}><boxGeometry args={[0.018, 0.018, 2.84]} /><meshBasicMaterial color="#e7a65c" /></mesh>
        <mesh position={[0, 0, 2.9]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.075, 0.2, 16]} /><meshBasicMaterial color="#e7a65c" /></mesh>
        <mesh><sphereGeometry args={[0.07, 16, 12]} /><meshBasicMaterial color="#f3e5c7" /></mesh>
        <Html position={[2.82, 0.08, 0]} center distanceFactor={9}><span className="lab-axis-label axis-x">X · РАДИАЛЬНО</span></Html>
        <Html position={[0, 0.08, 3.12]} center distanceFactor={9}><span className="lab-axis-label axis-z">Z · ВДОЛЬ ОСИ</span></Html>
        <Html position={[-0.18, 0.2, -0.18]} center distanceFactor={9}><span className="lab-axis-origin">O · УСЛОВНЫЙ НОЛЬ</span></Html>
      </group>}
      {/* Floating touch labels can be hidden when they overlap the model on a small screen. */}
      {showMarkers && <>
        {isPartVisible('bed') && marker('bed', 'Станина', [0, -0.08, 1.35])}
        {isPartVisible('head') && marker('head', 'Бабка', [0, 1.02, -2.05])}
        {isPartVisible('chuck') && marker('chuck', 'Патрон', [0, 0.92, -0.78])}
        {isPartVisible('jaws') && marker('jaws', 'Кулачки', [0, 0.72, -1.18])}
        {isPartVisible('stock') && marker('stock', 'Заготовка', [0.55, 0.78, 0.95])}
        {isPartVisible('carriage') && marker('carriage', 'Суппорт', [toolX + 0.25, 0.66, 0.35])}
        {isPartVisible('tool') && marker('tool', 'Резцедержатель', [toolX, 1.02, 0.28])}
        {tailstock && isPartVisible('tail') && marker('tail', 'Задняя бабка', [0, 1.05, length / 2 + 0.72])}
        {guard && isPartVisible('guard') && marker('guard', 'Ограждение', [2.55, 1.65, 0.45])}
        {isPartVisible('control') && marker('control', 'Пульт', [3.18, 0.92, -0.35])}
      </>}

      {/* Lower cabinet and chip tray */}
      <mesh visible={isPartVisible('bed')} position={[0, -0.92, 0]} {...pick('bed')}>
        <boxGeometry args={[dimensions[0], 0.55, dimensions[2]]} />
        {material('bed', '#202b31', 0.72, 0.42)}
      </mesh>
      <mesh visible={isPartVisible('bed')} position={[0, -0.59, 0]}>
        <boxGeometry args={[dimensions[0] * 0.94, 0.12, dimensions[2] * 0.88]} />
        <meshStandardMaterial color="#46545b" metalness={0.7} roughness={0.42} />
      </mesh>
      <mesh visible={isPartVisible('bed')} position={[0, -0.37, 0]} {...pick('bed')}>
        <boxGeometry args={[dimensions[0] * 0.88, 0.28, dimensions[2] * 0.76]} />
        {material('bed', '#35434a', 0.75, 0.36)}
      </mesh>
      {/* Bed ways and precision rails */}
      {showFineDetail && isPartVisible('bed') && <group>
        {[-2.35, 2.35].flatMap(x => [-0.62, 0.62].map(z => <group key={`${x}-${z}`} position={[x, -1.23, z]}>
          <mesh><cylinderGeometry args={[0.22, 0.25, 0.16, 24]} /><meshStandardMaterial color="#26343a" metalness={0.78} roughness={0.34} /></mesh>
          <mesh position={[0, -0.085, 0]}><cylinderGeometry args={[0.16, 0.16, 0.035, 24]} /><meshStandardMaterial color="#aab7bb" metalness={0.9} roughness={0.22} /></mesh>
          <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.07, 0.07, 0.025, 6]} /><meshStandardMaterial color="#d2dcde" metalness={0.92} roughness={0.2} /></mesh>
        </group>))}
      </group>}
      {isPartVisible('bed') && [-0.34, 0.34].map((x) => <group key={x}>
        <mesh position={[x, -0.18, 0]}><boxGeometry args={[0.16, 0.18, length + 1.1]} /><meshStandardMaterial color="#9aa8ad" metalness={0.88} roughness={0.23} /></mesh>
        <mesh position={[x, -0.075, 0]}><boxGeometry args={[0.055, 0.035, length + 1.1]} /><meshStandardMaterial color="#d1d9d9" metalness={0.92} roughness={0.2} /></mesh>
      </group>)}
      {showFineDetail && isPartVisible('bed') && <group>
        {[-0.34, 0.34].flatMap(x => Array.from({ length: 9 }, (_, i) => <mesh key={`${x}-${i}`} position={[x, -0.065, -length / 2 + i * (length / 8)]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.025, 6]} /><meshStandardMaterial color="#d2dcde" metalness={0.92} roughness={0.2} /></mesh>))}
        {[-0.43, 0.43].map(x => <mesh key={x} position={[x, -0.16, 0]}><boxGeometry args={[0.035, 0.035, length + 0.9]} /><meshStandardMaterial color="#26343a" metalness={0.75} roughness={0.3} /></mesh>)}
      </group>}
      {/* Cabinet doors, ventilation and service-panel details */}
      <group visible={isPartVisible('bed')} position={[0, -0.91, dimensions[2] / 2 + 0.012]}>
        <mesh position={[-dimensions[0] * 0.23, 0, 0]}><boxGeometry args={[dimensions[0] * 0.36, 0.34, 0.035]} /><meshStandardMaterial color="#29383e" metalness={0.48} roughness={0.55} /></mesh>
        <mesh position={[dimensions[0] * 0.23, 0, 0]}><boxGeometry args={[dimensions[0] * 0.36, 0.34, 0.035]} /><meshStandardMaterial color="#29383e" metalness={0.48} roughness={0.55} /></mesh>
        {[-1, 1].map(side => <group key={side} position={[side * dimensions[0] * 0.23, 0, 0.035]}>
          <mesh position={[side * dimensions[0] * 0.12, 0, 0]}><boxGeometry args={[0.035, 0.12, 0.035]} /><meshStandardMaterial color="#aab7b9" metalness={0.85} roughness={0.25} /></mesh>
          {[-0.09, -0.045, 0, 0.045, 0.09].map(y => <mesh key={y} position={[-side * dimensions[0] * 0.07, y, 0]}><boxGeometry args={[0.18, 0.012, 0.012]} /><meshStandardMaterial color="#718087" metalness={0.72} /></mesh>)}
        </group>)}
      </group>

      {/* Headstock casting */}
      <group visible={isPartVisible('head')} position={partPosition('head', [0, 0.08, -2.15])} {...pick('head')}>
        <mesh><boxGeometry args={[1.28, 1.2, 1.45]} /><meshStandardMaterial color={selectedPart === 'head' ? '#ffb35f' : '#59676e'} metalness={0.78} roughness={0.3} transparent={showInternals || showCutaway} opacity={showInternals ? 0.2 : showCutaway ? 0.14 : 1} depthWrite={!showInternals && !showCutaway} /></mesh>
        {showInternals && <group>
          {internalLayers.shaft && <group>
            <mesh position={[0, 0.04, -0.02]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 1.18, 40]} /><meshStandardMaterial color="#b9c5c8" metalness={0.92} roughness={0.2} /></mesh>
            <Html position={[0.3, 0.34, -0.02]} center distanceFactor={8}><span className="lab-internal-label">ШПИНДЕЛЬНЫЙ ВАЛ</span></Html>
          </group>}
          {internalLayers.bearings && <group>
            {[-0.48, -0.22, 0.2, 0.44].map((z, i) => <group key={z} position={[0, 0.04, z]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[i % 2 ? 0.29 : 0.25, 0.055, 10, 40]} /><meshStandardMaterial color={i % 2 ? '#d2a36a' : '#9ba9ae'} metalness={0.88} roughness={0.22} /></mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.19, 0.19, 0.08, 40]} /><meshStandardMaterial color="#53636a" metalness={0.86} roughness={0.26} /></mesh>
            </group>)}
            <Html position={[-0.34, 0.34, 0.38]} center distanceFactor={8}><span className="lab-internal-label">ОПОРЫ / ПОДШИПНИКИ</span></Html>
          </group>}
          {internalLayers.transmission && <group>
            {[-0.32, 0.31].map((z, i) => <mesh key={z} position={[0, 0.04, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.39 - i * 0.035, 0.39 - i * 0.035, 0.12, 32]} /><meshStandardMaterial color={i ? '#c28a4c' : '#83969d'} metalness={0.82} roughness={0.28} wireframe /></mesh>)}
            <Html position={[0.34, -0.3, -0.34]} center distanceFactor={8}><span className="lab-internal-label">ЭЛЕМЕНТЫ ПЕРЕДАЧИ</span></Html>
          </group>}
        </group>}
        <mesh position={[0, 0.63, 0.02]}><boxGeometry args={[1.05, 0.08, 1.16]} /><meshStandardMaterial color="#87949a" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0.67, 0.12, 0.12]}><boxGeometry args={[0.06, 0.64, 0.84]} /><meshStandardMaterial color="#253239" metalness={0.5} roughness={0.35} /></mesh>
        {[-0.42, -0.2, 0.02, 0.24, 0.46].map((z) => <mesh key={z} position={[-0.66, 0.12, z]}><boxGeometry args={[0.035, 0.72, 0.12]} /><meshStandardMaterial color="#849398" metalness={0.82} roughness={0.3} /></mesh>)}
        <mesh position={[0, -0.55, 0.2]}><boxGeometry args={[0.82, 0.035, 0.72]} /><meshStandardMaterial color="#3b4b52" metalness={0.68} roughness={0.38} /></mesh>
        <mesh position={[-0.2, 0.1, -0.74]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 0.12, 48]} /><meshStandardMaterial color="#9ca9ad" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      {/* Spindle nose, chuck body and stepped jaws */}
      <group visible={isPartVisible('chuck')} position={partPosition('chuck', [0, 0.08, -0.94])} {...pick('chuck')}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[radius * 1.52, radius * 1.52, 0.18, 64]} /><meshStandardMaterial color="#a6b0b4" metalness={0.92} roughness={0.2} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.13]}><cylinderGeometry args={[radius * 1.38, radius * 1.38, 0.2, 64]} /><meshStandardMaterial color="#45535a" metalness={0.86} roughness={0.27} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.245]}><cylinderGeometry args={[radius * 0.98, radius * 0.98, 0.055, 64]} /><meshStandardMaterial color="#c0c8c8" metalness={0.9} roughness={0.2} /></mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2
          return <group key={i} position={[Math.cos(angle) * radius * 1.18, Math.sin(angle) * radius * 1.18, -0.29]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.035, 12]} /><meshStandardMaterial color="#34434a" metalness={0.88} roughness={0.22} /></mesh>
            <mesh position={[0, 0, -0.024]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#d0d8d8" metalness={0.9} /></mesh>
          </group>
        })}
      </group>
      {Array.from({ length: jaws }).map((_, i) => {
        const angle = (i / jaws) * Math.PI * 2
        return <group key={i} visible={isPartVisible('jaws')} position={[Math.cos(angle) * radius * 0.78 + (explodedMode ? explodedPartOffsets.jaws[0] * explodeAmount : 0), 0.08 + Math.sin(angle) * radius * 0.78 + (explodedMode ? explodedPartOffsets.jaws[1] * explodeAmount : 0), -1.18 + (explodedMode ? explodedPartOffsets.jaws[2] * explodeAmount : 0)]} rotation={[0, 0, angle]} {...pick('jaws')}>
          <mesh><boxGeometry args={[0.17, 0.23, 0.48]} />{material('jaws', '#aeb9bc', 0.9, 0.25)}</mesh>
          <mesh position={[0, 0, -0.19]}><boxGeometry args={[0.13, 0.16, 0.14]} /><meshStandardMaterial color="#56636a" metalness={0.8} /></mesh>
        </group>
      })}
      {/* Workpiece axis runs along Z */}
      <mesh visible={isPartVisible('stock')} {...pick('stock')} geometry={stockGeometry} rotation={[Math.PI / 2, 0, 0]} position={partPosition('stock', [0, 0.08, 0.95])}>
        {material('stock', stockMaterial.color, stock === 'plastic' ? 0.08 : 0.78, stock === 'plastic' ? 0.48 : 0.24)}
      </mesh>
      {/* Carriage, cross slide and tool post */}
      <group visible={isPartVisible('carriage')} position={partPosition('carriage', [toolX + 0.25, -0.02, 0.28])} {...pick('carriage')}>
        <mesh><boxGeometry args={[1.45, 0.32, 1.12]} />{material('carriage', '#68757b', 0.8, 0.32)}</mesh>
        <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.96, 0.14, 0.8]} /><meshStandardMaterial color="#9aa6a9" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[0, 0.31, 0]}><boxGeometry args={[0.72, 0.09, 0.62]} /><meshStandardMaterial color="#536269" metalness={0.82} roughness={0.28} /></mesh>
        {[-0.24, 0.24].map(x => [-0.2, 0.2].map(z => <mesh key={`${x}-${z}`} position={[x, 0.4, z]}><cylinderGeometry args={[0.045, 0.045, 0.055, 16]} /><meshStandardMaterial color="#d2dadd" metalness={0.9} roughness={0.2} /></mesh>))}
        <mesh position={[0, 0.34, 0]}><boxGeometry args={[0.64, 0.18, 0.62]} /><meshStandardMaterial color="#3e4a50" metalness={0.78} /></mesh>
        {showFineDetail && [-0.48, 0.48].map(x => [-0.34, 0.34].map(z => <group key={`${x}-${z}`} position={[x, 0.17, z]}><mesh><cylinderGeometry args={[0.052, 0.052, 0.045, 12]} /><meshStandardMaterial color="#d4dddf" metalness={0.92} roughness={0.2} /></mesh><mesh position={[0, 0.026, 0]}><cylinderGeometry args={[0.024, 0.024, 0.008, 6]} /><meshStandardMaterial color="#34434a" metalness={0.7} /></mesh></group>))}
        {showFineDetail && <group position={[0, 0.27, 0.57]}><mesh><boxGeometry args={[0.72, 0.055, 0.08]} /><meshStandardMaterial color="#2b383e" metalness={0.78} roughness={0.28} /></mesh>{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-0.29 + i * 0.097, 0.031, 0]}><boxGeometry args={[0.045, 0.012, 0.09]} /><meshStandardMaterial color="#a9b5b8" metalness={0.85} /></mesh>)}</group>}
      </group>
      <group visible={isPartVisible('tool')} position={partPosition('tool', [toolX, 0.55, 0.28])} {...pick('tool')}>
        <mesh position={[0.35, 0, 0]}><boxGeometry args={[0.92, 0.2, 0.3]} />{material('tool', '#d18b43', 0.82, 0.24)}</mesh>
        <mesh position={[0.35, 0.12, 0]}><boxGeometry args={[0.42, 0.035, 0.34]} /><meshStandardMaterial color="#e0aa67" metalness={0.84} roughness={0.24} /></mesh>
        {[-0.22, 0.22].map(z => <mesh key={z} position={[0.35, 0.13, z]}><cylinderGeometry args={[0.035, 0.035, 0.045, 12]} /><meshStandardMaterial color="#303c42" metalness={0.86} /></mesh>)}
        <mesh position={[-0.08, -0.08, 0]} rotation={[0, 0, -0.48]}><boxGeometry args={[0.48, 0.2, 0.36]} /><meshStandardMaterial color="#8d989c" metalness={0.88} roughness={0.24} /></mesh>
        <mesh geometry={insertGeometry} position={[-0.32, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]}><meshStandardMaterial color="#e6d5a9" metalness={0.72} roughness={0.2} /></mesh>
        <mesh position={[-0.32, -0.31, 0]}><cylinderGeometry args={[0.035, 0.035, 0.09, 12]} /><meshStandardMaterial color="#414b50" metalness={0.8} /></mesh>
      </group>
      {/* Tailstock body and quill */}
      {tailstock && <group visible={isPartVisible('tail')} position={partPosition('tail', [0, 0.08, length / 2 + 0.72])} {...pick('tail')}>
        <mesh><boxGeometry args={[1.05, 0.94, 1.05]} /><meshStandardMaterial color="#596970" metalness={0.75} roughness={0.32} /></mesh>
        <mesh position={[0, 0.49, 0]}><boxGeometry args={[0.88, 0.08, 0.88]} /><meshStandardMaterial color="#a0abad" metalness={0.8} /></mesh>
        <mesh position={[0, 0.61, 0.08]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.035, 8, 32]} /><meshStandardMaterial color="#aeb9bc" metalness={0.85} roughness={0.24} /></mesh>
        <mesh position={[0, 0.61, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.12, 16]} /><meshStandardMaterial color="#64747a" metalness={0.8} /></mesh>
        <mesh position={[0, 0.02, -0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.45, 32]} /><meshStandardMaterial color="#b6c0c2" metalness={0.9} roughness={0.22} /></mesh>
        <mesh position={[0, 0.02, -0.86]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.13, 0.3, 24]} /><meshStandardMaterial color="#d0d6d5" metalness={0.88} /></mesh>
      </group>}
      {/* Rear splash guard and safety enclosure */}
      <mesh visible={isPartVisible('guard')} position={partPosition('guard', [0, 0.95, -0.98])}>
        <boxGeometry args={[5.5, 1.55, 0.1]} /><meshStandardMaterial color="#27353a" metalness={0.42} roughness={0.45} />
      </mesh>
      <mesh visible={isPartVisible('guard')} position={partPosition('guard', [0, 1.03, -0.91])}>
        <boxGeometry args={[4.8, 1.18, 0.025]} /><meshStandardMaterial color="#7e9aa2" transparent opacity={0.12} roughness={0.18} />
      </mesh>
      {guard && <group visible={isPartVisible('guard')} position={partPosition('guard', [0, 0.92, 0.05])} {...pick('guard')}>
        <mesh position={[0, 0.12, 0.9]}><boxGeometry args={[5.3, 1.55, 0.07]} /><meshStandardMaterial color="#8aa7ad" transparent opacity={selectedPart === 'guard' ? 0.32 : 0.15} metalness={0.18} roughness={0.2} /></mesh>
        <mesh position={[-2.62, 0.12, 0.38]}><boxGeometry args={[0.07, 1.55, 1.1]} /><meshStandardMaterial color="#d69a4c" metalness={0.5} roughness={0.3} /></mesh>
        <mesh position={[2.62, 0.12, 0.38]}><boxGeometry args={[0.07, 1.55, 1.1]} /><meshStandardMaterial color="#d69a4c" metalness={0.5} roughness={0.3} /></mesh>
        <mesh position={[0, 0.91, 0.38]}><boxGeometry args={[5.3, 0.08, 1.1]} /><meshStandardMaterial color="#d69a4c" metalness={0.55} roughness={0.3} /></mesh>
      </group>}
      {/* Operator pendant: screen, status lamps and clearly separated control groups */}
      <group visible={isPartVisible('control')} position={partPosition('control', [2.9, 0.22, -0.35])} {...pick('control')}>
        <mesh><boxGeometry args={[0.18, 1.05, 0.72]} /><meshStandardMaterial color="#263238" metalness={0.58} roughness={0.35} /></mesh>
        <mesh position={[0.1, 0.16, 0]}><boxGeometry args={[0.035, 0.39, 0.54]} /><meshStandardMaterial color="#11191d" metalness={0.25} roughness={0.3} /></mesh>
        <mesh position={[0.122, 0.17, 0]}><boxGeometry args={[0.014, 0.29, 0.43]} /><meshStandardMaterial color="#7eaa9c" emissive="#183c31" emissiveIntensity={0.45} roughness={0.28} /></mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((z, i) => <mesh key={z} position={[0.132, 0.17, z]}><boxGeometry args={[0.008, 0.012, 0.035 + (i % 2) * 0.035]} /><meshStandardMaterial color="#c5ded3" emissive="#416c5a" emissiveIntensity={0.35} /></mesh>)}
        <mesh position={[0.115, -0.12, 0]}><boxGeometry args={[0.025, 0.035, 0.54]} /><meshStandardMaterial color="#45565d" metalness={0.7} /></mesh>
        {[-0.24, -0.06, 0.12].map((z, i) => <group key={i} position={[0.12, -0.25, z]}>
          <mesh><cylinderGeometry args={[0.045, 0.045, 0.06, 20]} /><meshStandardMaterial color={i === 0 ? '#d85b4b' : '#d69a4c'} metalness={0.25} roughness={0.3} /></mesh>
          <mesh position={[0, 0.035, 0]}><cylinderGeometry args={[0.025, 0.025, 0.012, 16]} /><meshStandardMaterial color="#f0d6a6" metalness={0.2} /></mesh>
        </group>)}
        <mesh position={[0.11, -0.43, -0.23]}><cylinderGeometry args={[0.075, 0.075, 0.055, 24]} /><meshStandardMaterial color="#c94e43" roughness={0.3} /></mesh>
        <mesh position={[0.11, -0.43, -0.23]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.095, 0.095, 0.035, 24]} /><meshStandardMaterial color="#d7dadd" metalness={0.35} roughness={0.4} /></mesh>
        <mesh position={[0.11, -0.43, 0.22]}><cylinderGeometry args={[0.035, 0.035, 0.035, 16]} /><meshStandardMaterial color="#7fb19a" emissive="#245c43" emissiveIntensity={0.3} /></mesh>
      </group>
      <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} rotateSpeed={0.7} zoomSpeed={0.85}
        enablePan minDistance={5.2} maxDistance={13.5} minPolarAngle={0.32} maxPolarAngle={Math.PI * 0.78}
        target={getFocusTarget(selectedPart, kind, size)} />
    </>
  )
}

export default function WorkshopLab({ backRequest, onInternalNavigationChange }: { backRequest?: number; onInternalNavigationChange?: (isOpen: boolean) => void }) {
  const [shape, setShape] = useState<InsertShape>(() => readChoice('shape', ['triangle', 'square', 'diamond80', 'diamond55', 'round'], 'triangle'))
  const [kind, setKind] = useState<ToolKind>(() => readChoice('kind', ['turning', 'boring', 'grooving', 'threading'], 'turning'))
  const [stock, setStock] = useState<Stock>(() => readChoice('stock', ['steel', 'aluminium', 'stainless', 'brass', 'plastic'], 'steel'))
  const [size, setSize] = useState<MachineSize>(() => readChoice('size', ['compact', 'standard', 'large'], 'standard'))
  const [guard, setGuard] = useState(() => readBoolean('guard', true))
  const [tailstock, setTailstock] = useState(() => readBoolean('tailstock', true))
  const [jaws, setJaws] = useState<3 | 4>(() => readChoice('jaws', ['3', '4'] as const, '3') === '3' ? 3 : 4)
  const [tab, setTab] = useState<'tools' | 'machine'>('tools')
  const [selectedPart, setSelectedPart] = useState<MachinePartId>(() => readChoice('part', ['bed', 'head', 'chuck', 'jaws', 'stock', 'carriage', 'tool', 'tail', 'guard', 'control'] as const, 'bed'))
  const [view, setView] = useState<MachineView>('iso')
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() => readChoice('graphics-quality', ['performance', 'balanced', 'detail'] as const, 'balanced'))
  const [cameraZoom, setCameraZoom] = useState(1)
  const [explodeAmount, setExplodeAmount] = useState(1)
  const [isolateMode, setIsolateMode] = useState(false)
  const [explodedMode, setExplodedMode] = useState(false)
  const assemblySteps: MachinePartId[] = ['bed', 'head', 'chuck', 'jaws', 'stock', 'carriage', 'tool', 'tail', 'guard', 'control']
  const assemblyStep = Math.max(0, assemblySteps.indexOf(selectedPart))
  const [studiedAssembly, setStudiedAssembly] = useState<MachinePartId[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('cnc-lab:assembly-studied') || '[]')
      return Array.isArray(raw) ? assemblySteps.filter(id => raw.includes(id)) : []
    } catch { return [] }
  })
  const markAssemblyStudied = (id: MachinePartId) => {
    setStudiedAssembly(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id]
      remember('assembly-studied', JSON.stringify(next))
      return next
    })
  }
  const [expanded, setExpanded] = useState(false)
  const [showMarkers, setShowMarkers] = useState(() => readBoolean('markers', true))
  const [showInternals, setShowInternals] = useState(() => readBoolean('internals', false))
  const [showCutaway, setShowCutaway] = useState(() => readBoolean('cutaway', false))
  const [internalLayers, setInternalLayers] = useState(() => ({ shaft: readBoolean('internal-shaft', true), bearings: readBoolean('internal-bearings', true), transmission: readBoolean('internal-transmission', true) }))
  const [showFineDetail, setShowFineDetail] = useState(() => readBoolean('fine-detail', true))
  const [showCoordinateGuide, setShowCoordinateGuide] = useState(() => readBoolean('coordinate-guide', false))
  const [workLight, setWorkLight] = useState(() => readBoolean('panel-light', true))
  const [guardClosed, setGuardClosed] = useState(() => readBoolean('guard-sensor', true))
  const [lightLevel, setLightLevel] = useState(() => { try { const n = Number(localStorage.getItem('cnc-lab:light-level')); return Number.isFinite(n) ? Math.max(20, Math.min(100, n)) : 72 } catch { return 72 } })
  const [panelMode, setPanelMode] = useState<'overview' | 'nodes' | 'diagnostics'>('overview')
  const [quizIndex, setQuizIndex] = useState(0)
  const [quizAnswer, setQuizAnswer] = useState<MachinePartId | null>(null)
  const [quizScore, setQuizScore] = useState(0)
  const [quizAnsweredCount, setQuizAnsweredCount] = useState(0)
  const [relationIndex, setRelationIndex] = useState(0)
  const [relationAnswer, setRelationAnswer] = useState<MachinePartId | null>(null)
  const [relationScore, setRelationScore] = useState(0)
  const [relationAnsweredCount, setRelationAnsweredCount] = useState(0)
  const [auditIndex, setAuditIndex] = useState(0)
  const [auditAnswer, setAuditAnswer] = useState<MachinePartId | null>(null)
  const [auditScore, setAuditScore] = useState(0)
  const [auditAnsweredCount, setAuditAnsweredCount] = useState(0)

  const lastBackRequest = useRef(backRequest ?? 0)
  useEffect(() => {
    const request = backRequest ?? 0
    if (request === lastBackRequest.current) return
    lastBackRequest.current = request
    setExpanded(false)
  }, [backRequest])

  const selectedTarget = useMemo(() => getFocusTarget(selectedPart, kind, size, explodedMode, explodeAmount), [selectedPart, kind, size, explodedMode, explodeAmount])
  const panelStatus = getLabPanelStatus({ guardClosed, workLight, selectedPart: machinePartLabels[selectedPart] })
  const graphicsProfile = useMemo(() => getGraphicsProfile(graphicsQuality), [graphicsQuality])
  const workLightIntensity = workLight ? lightLevel / 100 * 2.4 : 0
  const remember = (key: string, value: string) => { try { localStorage.setItem(`cnc-lab:${key}`, value) } catch { /* Optional local persistence. */ } }
  useEffect(() => { onInternalNavigationChange?.(expanded) }, [expanded, onInternalNavigationChange])
  useEffect(() => { remember('part', selectedPart) }, [selectedPart])

  return (
    <section className="workshop-lab">
      <div className="lab-heading">
        <div><span className="eyebrow">ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ · 3D</span><h2>Конструктор оснастки и станка</h2></div>
        <span className="lab-live">● LIVE 3D</span>
      </div>
      <p className="lab-lead">Собирай учебную конфигурацию, вращай модель, сравнивай геометрию и запоминай назначение каждой детали. Настройки сохраняются на телефоне.</p>
      <div className="lab-view-toolbar" role="group" aria-label="Ракурс 3D-модели">
        <span>РАКУРС</span>
        <button type="button" className={view === 'iso' ? 'active' : ''} aria-pressed={view === 'iso'} onClick={() => setView('iso')}>3D</button>
        <button type="button" className={view === 'front' ? 'active' : ''} aria-pressed={view === 'front'} onClick={() => setView('front')}>Спереди</button>
        <button type="button" className={view === 'top' ? 'active' : ''} aria-pressed={view === 'top'} onClick={() => setView('top')}>Сверху</button>
        <button type="button" className={view === 'side' ? 'active' : ''} aria-pressed={view === 'side'} onClick={() => setView('side')}>Сбоку</button>
        <button type="button" className={view === 'rear' ? 'active' : ''} aria-pressed={view === 'rear'} onClick={() => setView('rear')}>Сзади</button>
        <button type="button" className={showMarkers ? 'active' : ''} aria-pressed={showMarkers} onClick={() => setShowMarkers(value => { remember('markers', String(!value)); return !value })}>{showMarkers ? 'Скрыть метки' : 'Показать метки'}</button>
        <button type="button" className={isolateMode ? 'active' : ''} aria-pressed={isolateMode} onClick={() => setIsolateMode(value => !value)}>{isolateMode ? 'Вся модель' : 'Изучать узел'}</button>
        <button type="button" className={explodedMode ? 'active' : ''} aria-pressed={explodedMode} onClick={() => { setExplodedMode(value => !value); setIsolateMode(false); setExplodeAmount(1) }}>{explodedMode ? 'Собрать модель' : 'Разнести узлы'}</button>
        {explodedMode && <label className="lab-explode-control"><span>Расстояние между узлами</span><input aria-label="Расстояние между узлами" type="range" min="40" max="160" step="5" value={Math.round(explodeAmount * 100)} onChange={event => setExplodeAmount(Number(event.target.value) / 100)} /><output>{Math.round(explodeAmount * 100)}%</output></label>}
        <div className="lab-zoom-controls" aria-label="Масштаб модели">
          <button type="button" onClick={() => setCameraZoom(value => Math.max(0.72, Math.round((value - 0.12) * 100) / 100))} aria-label="Отдалить модель">−</button>
          <span>{Math.round(cameraZoom * 100)}%</span>
          <button type="button" onClick={() => setCameraZoom(value => Math.min(1.36, Math.round((value + 0.12) * 100) / 100))} aria-label="Приблизить модель">+</button>
          <button type="button" onClick={() => { setCameraZoom(1); setView('iso'); setSelectedPart('bed'); setIsolateMode(false); setExplodedMode(false) }}>Общий вид</button>
        </div>
        <label className="lab-quality-control"><span>КАЧЕСТВО 3D</span><select aria-label="Качество 3D-графики" value={graphicsQuality} onChange={event => { const value = event.target.value as GraphicsQuality; setGraphicsQuality(value); remember('graphics-quality', value) }}><option value="performance">Экономный</option><option value="balanced">Сбалансированный</option><option value="detail">Детальный</option></select><small>{graphicsProfile.description}</small></label>
      </div>
      <div className={expanded ? "lab-viewport expanded" : "lab-viewport"}>
        <button type="button" className="lab-expand" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? "Свернуть" : "На весь экран"}</button>
        <div className="lab-hud-top" aria-hidden="true">
          <span className="lab-hud-live"><i /> 3D · УЧЕБНАЯ СЦЕНА</span>
          <span className="lab-hud-mode">{isolateMode ? 'ИЗУЧЕНИЕ УЗЛА' : explodedMode ? 'РАЗНЕСЁННАЯ СХЕМА' : 'ОБЩИЙ ОБЗОР'}</span>
        </div>
        <Canvas key={view} camera={{ position: view === 'front' ? [selectedTarget[0], selectedTarget[1] + 2.2, selectedTarget[2] + 9] : view === 'top' ? [selectedTarget[0], selectedTarget[1] + 9, selectedTarget[2] + 0.02] : view === 'side' ? [selectedTarget[0] + 9, selectedTarget[1] + 2.6, selectedTarget[2]] : view === 'rear' ? [selectedTarget[0], selectedTarget[1] + 2.6, selectedTarget[2] - 9] : [selectedTarget[0] + 7.2, selectedTarget[1] + 4.6, selectedTarget[2] + 7.8], up: view === 'top' ? [0, 0, -1] : [0, 1, 0], fov: 42 }} dpr={graphicsProfile.dpr} shadows={graphicsProfile.shadows} frameloop="demand" fallback={<div className="lab-canvas-fallback" role="status"><strong>3D-графика недоступна</strong><span>Проверь поддержку WebGL и настройки графики устройства. Остальные учебные разделы доступны.</span></div>}>
          <CameraZoom zoom={cameraZoom} />
          <MachineModel shape={shape} kind={kind} stock={stock} size={size} guard={guard} tailstock={tailstock} jaws={jaws} selectedPart={selectedPart} onSelectPart={setSelectedPart} showMarkers={showMarkers} isolateMode={isolateMode} explodedMode={explodedMode} focusTarget={selectedTarget} workLightIntensity={workLightIntensity} showInternals={showInternals} showCutaway={showCutaway} showFineDetail={showFineDetail} showCoordinateGuide={showCoordinateGuide} explodeAmount={explodeAmount} internalLayers={internalLayers} />
        </Canvas>
        <div className="lab-hud-readout" aria-live="polite">
          <span>АКТИВНЫЙ УЗЕЛ</span>
          <strong>{machinePartLabels[selectedPart]}</strong>
          <small>РАКУРС: {view === 'iso' ? '3D' : view === 'front' ? 'СПЕРЕДИ' : view === 'top' ? 'СВЕРХУ' : view === 'side' ? 'СБОКУ' : 'СЗАДИ'} <b>·</b> МАСШТАБ: {Math.round(cameraZoom * 100)}% <b>·</b> ГРАФИКА: {graphicsProfile.label.toUpperCase()}</small>
        </div>
        <span className="lab-viewport-note">{isolateMode ? 'Режим изучения: показан выбранный узел и его связи' : 'Коснись узла для подсветки · Вращай модель пальцем'}</span>
      </div>
      <section className="lab-inspection-studio" aria-labelledby="lab-inspection-title">
        <div className="lab-inspection-heading"><div><span className="eyebrow">ИНТЕРАКТИВНЫЙ РАЗБОР · 01</span><h3 id="lab-inspection-title">Изучение выбранного узла</h3></div><span className="lab-inspection-index">{String(assemblyStep + 1).padStart(2, '0')} / 10</span></div>
        <div className="lab-inspection-progress"><span style={{ width: `${((assemblyStep + 1) / assemblySteps.length) * 100}%` }} /></div>
        <div className="lab-inspection-content"><div className="lab-inspection-copy"><span className="lab-inspection-kicker">ТЕКУЩИЙ КОМПОНЕНТ</span><strong>{machinePartLabels[selectedPart]}</strong><p>{machinePartStudy[selectedPart].purpose}</p><small>{machinePartStudy[selectedPart].lookFor}</small></div><div className="lab-inspection-actions"><button type="button" className={isolateMode ? 'active' : ''} onClick={() => { setIsolateMode(value => !value); setExplodedMode(false); setShowMarkers(true) }}>{isolateMode ? 'Вернуть все узлы' : 'Выделить узел'}</button><button type="button" className={showCutaway ? 'active' : ''} onClick={() => { const next = !showCutaway; setShowCutaway(next); remember('cutaway', String(next)); if (next) { setShowInternals(true); remember('internals', 'true'); setSelectedPart('head') } }}>{showCutaway ? 'Закрыть разрез' : 'Показать разрез'}</button></div></div>
        <div className="lab-inspection-related"><span>СВЯЗАННЫЕ КОМПОНЕНТЫ</span>{machinePartRelations[selectedPart].map(id => <button key={id} type="button" onClick={() => { setSelectedPart(id); setIsolateMode(false); setExplodedMode(false) }}>{machinePartLabels[id]} <b>↗</b></button>)}</div>
        {showCutaway && <p className="lab-inspection-note" role="status">Показан условный полупрозрачный корпус шпиндельной бабки и внутренние учебные слои. Геометрия схематична и не является сборочным чертежом.</p>}
      </section>
      <section className="lab-control-console" aria-labelledby="lab-console-title">
        <div className="lab-console-head"><div><span className="eyebrow">ВИРТУАЛЬНЫЙ ПУЛЬТ · ТОЛЬКО ОБУЧЕНИЕ</span><h3 id="lab-console-title">Панель состояния лаборатории</h3></div><span className="lab-console-chip">SIM / 01</span></div>
        <div className="lab-console-screen" aria-live="polite">
          <div className="lab-console-screen-top"><span><i className={guardClosed ? 'ok' : 'warn'} /> КОНТУР ОГРАЖДЕНИЯ</span><b className={guardClosed ? 'ok' : 'warn'}>{panelStatus.safetyLabel}</b></div>
          <div className="lab-console-screen-main"><span>АКТИВНЫЙ УЗЕЛ</span><strong>{panelStatus.focusLabel}</strong><small>{panelStatus.message}</small></div>
          <div className="lab-console-meters"><span><i className={workLight ? 'on' : ''} /> Подсветка {workLight ? 'ВКЛ' : 'ВЫКЛ'}</span><span><i className={showMarkers ? 'on' : ''} /> Маркеры {showMarkers ? 'ВКЛ' : 'ВЫКЛ'}</span><span><i className={showFineDetail ? 'on' : ''} /> Детали {showFineDetail ? 'ВКЛ' : 'ВЫКЛ'}</span></div>
        </div>
        <div className="lab-console-modes" role="group" aria-label="Режим учебной панели">
          <button type="button" className={panelMode === 'overview' ? 'active' : ''} aria-pressed={panelMode === 'overview'} onClick={() => { setPanelMode('overview'); setIsolateMode(false); setExplodedMode(false); setView('iso') }}>Обзор</button>
          <button type="button" className={panelMode === 'nodes' ? 'active' : ''} aria-pressed={panelMode === 'nodes'} onClick={() => { setPanelMode('nodes'); setShowMarkers(true); setIsolateMode(false) }}>Узлы</button>
          <button type="button" className={panelMode === 'diagnostics' ? 'active' : ''} aria-pressed={panelMode === 'diagnostics'} onClick={() => { setPanelMode('diagnostics'); setShowMarkers(true); setIsolateMode(true); setExplodedMode(false) }}>Диагностика</button>
        </div>
        <div className="lab-console-controls">
          <label className="lab-console-switch"><span><b>Внутренние узлы корпуса</b><small>Условный разрез: вал, опоры и элементы передачи</small></span><input type="checkbox" role="switch" checked={showInternals} onChange={event => { setShowInternals(event.target.checked); remember('internals', String(event.target.checked)) }} /><i /></label>
          <div className="lab-internal-layer-panel"><div><b>Слои внутренней сборки</b><small>Отдельные элементы условного разреза шпиндельной бабки</small></div><div className="lab-internal-layer-grid">
          <label className="lab-internal-layer"><input type="checkbox" checked={internalLayers.shaft} disabled={!showInternals} onChange={event => { setInternalLayers(current => ({ ...current, shaft: event.target.checked })); remember('internal-shaft', String(event.target.checked)) }} /><span><b>Шпиндельный вал</b><small>Центральный элемент узла</small></span></label>
          <label className="lab-internal-layer"><input type="checkbox" checked={internalLayers.bearings} disabled={!showInternals} onChange={event => { setInternalLayers(current => ({ ...current, bearings: event.target.checked })); remember('internal-bearings', String(event.target.checked)) }} /><span><b>Опоры и подшипники</b><small>Условные опорные элементы</small></span></label>
          <label className="lab-internal-layer"><input type="checkbox" checked={internalLayers.transmission} disabled={!showInternals} onChange={event => { setInternalLayers(current => ({ ...current, transmission: event.target.checked })); remember('internal-transmission', String(event.target.checked)) }} /><span><b>Элементы передачи</b><small>Схематичные ступени внутри корпуса</small></span></label>
        </div></div>
          <label className="lab-console-switch"><span><b>Мелкие детали конструкции</b><small>Крепёж, посадочные элементы и направляющие</small></span><input type="checkbox" role="switch" checked={showFineDetail} onChange={event => { setShowFineDetail(event.target.checked); remember('fine-detail', String(event.target.checked)) }} /><i /></label>
          <label className="lab-console-switch"><span><b>Координатные оси X / Z</b><small>Условная радиальная и осевая ориентация токарной модели</small></span><input type="checkbox" role="switch" checked={showCoordinateGuide} onChange={event => { setShowCoordinateGuide(event.target.checked); remember('coordinate-guide', String(event.target.checked)) }} /><i /></label>
          <label className="lab-console-switch"><span><b>Подсветка рабочей зоны</b><small>Меняет освещение 3D-сцены</small></span><input type="checkbox" role="switch" checked={workLight} onChange={event => { setWorkLight(event.target.checked); remember('panel-light', String(event.target.checked)) }} /><i /></label>
          <label className="lab-console-switch"><span><b>Датчик ограждения</b><small>Учебная индикация защитного контура</small></span><input type="checkbox" role="switch" checked={guardClosed} onChange={event => { setGuardClosed(event.target.checked); remember('guard-sensor', String(event.target.checked)) }} /><i /></label>
          <label className="lab-console-switch"><span><b>Метки на 3D-модели</b><small>Подписи основных компонентов</small></span><input type="checkbox" role="switch" checked={showMarkers} onChange={event => { setShowMarkers(event.target.checked); remember('markers', String(event.target.checked)) }} /><i /></label>
        </div>
        <label className="lab-console-dimmer"><span>Яркость учебной подсветки</span><input type="range" min="20" max="100" step="5" value={lightLevel} disabled={!workLight} onChange={event => { const value = Number(event.target.value); setLightLevel(value); remember('light-level', String(value)) }} /><output>{workLight ? lightLevel : 0}%</output></label>
        <p className={guardClosed ? 'lab-console-note' : 'lab-console-note warning'}>{guardClosed ? 'Контур отмечен как закрытый в учебной модели. Никаких команд станку не передаётся.' : 'Внимание: учебный датчик показывает открытый контур. Это демонстрация индикации, а не проверка реального ограждения.'}</p>
      </section>
      <div className="lab-assembly-tour">
        <div className="lab-assembly-tour-head"><span className="eyebrow">ПОСЛЕДОВАТЕЛЬНОЕ ИЗУЧЕНИЕ</span><strong>Устройство станка по узлам</strong><span>Этап {assemblyStep + 1} из {assemblySteps.length}</span></div>
        <div className="lab-assembly-progress" role="progressbar" aria-label="Изученные узлы" aria-valuemin={0} aria-valuemax={assemblySteps.length} aria-valuenow={studiedAssembly.length}><span style={{ width: `${(studiedAssembly.length / assemblySteps.length) * 100}%` }} /></div>
        <div className="lab-assembly-summary"><b>{studiedAssembly.length} из {assemblySteps.length} узлов изучено</b><button type="button" onClick={() => { setStudiedAssembly([]); remember('assembly-studied', '[]') }} disabled={studiedAssembly.length === 0}>Сбросить прогресс</button></div>
        <div className="lab-assembly-current"><b>{machinePartLabels[assemblySteps[assemblyStep]]}</b><span>{machinePartStudy[assemblySteps[assemblyStep]].purpose}</span><span className="lab-assembly-look">{machinePartStudy[assemblySteps[assemblyStep]].lookFor}</span><small>Связанные узлы: {machinePartRelations[assemblySteps[assemblyStep]].map(id => machinePartLabels[id]).join(' · ')}</small><label className="lab-assembly-complete"><input type="checkbox" checked={studiedAssembly.includes(assemblySteps[assemblyStep])} onChange={() => markAssemblyStudied(assemblySteps[assemblyStep])} /><span>Я изучил этот узел</span></label></div>
        <div className="lab-assembly-actions"><button type="button" disabled={assemblyStep === 0} onClick={() => { const next = Math.max(0, assemblyStep - 1); setSelectedPart(assemblySteps[next]); setExplodedMode(true); setIsolateMode(false) }}>Назад</button><button type="button" onClick={() => { const next = (assemblyStep + 1) % assemblySteps.length; setSelectedPart(assemblySteps[next]); setExplodedMode(true); setIsolateMode(false) }}>{assemblyStep === assemblySteps.length - 1 ? 'Начать заново' : 'Следующий узел'}</button></div>
      </div>
      <div className="lab-selected-part"><span className="eyebrow">{isolateMode ? 'РЕЖИМ ИЗУЧЕНИЯ УЗЛА' : explodedMode ? 'РАЗНЕСЁННАЯ УЧЕБНАЯ СХЕМА' : 'ВЫБРАНО НА 3D-МОДЕЛИ'}</span><strong>{machinePartLabels[selectedPart]}</strong><span>{isolateMode ? `Показан выбранный компонент и связанные с ним элементы: ${machinePartRelations[selectedPart].map(id => machinePartLabels[id]).join(' · ')}. Остальные части временно скрыты.` : explodedMode ? 'Компоненты условно разнесены в пространстве по разным направлениям, чтобы показать их взаимное расположение. Это визуальная учебная схема, не инструкция по сборке.' : 'Выбор узла центрирует обзор на его участке модели. Масштаб регулируется отдельно кнопками «+» и «−»; перетащи модель, чтобы осмотреть её с другого ракурса.'}</span></div>
      {showCoordinateGuide && <div className="lab-coordinate-legend"><span className="eyebrow">СИСТЕМА КООРДИНАТ · УЧЕБНАЯ СХЕМА</span><div><b className="axis-x-text">X</b><span>Радиальное направление — условно от оси заготовки к её наружной поверхности.</span></div><div><b className="axis-z-text">Z</b><span>Осевая ориентация — вдоль центральной оси заготовки.</span></div><small>Показана только ориентация осей в этой модели. Начало координат и направления в реальном задании определяются принятой системой отсчёта и документацией.</small></div>}
      <section className="lab-recognition-quiz" aria-labelledby="lab-recognition-title">
        <div className="lab-recognition-head"><div><span className="eyebrow">ТРЕНИРОВКА ПАМЯТИ</span><h3 id="lab-recognition-title">Узнай узел по назначению</h3></div><span className="lab-recognition-score">Верно: {quizScore} / {quizAnsweredCount}</span></div>
        <p className="lab-recognition-progress">Вопрос {quizIndex + 1} из {recognitionQuiz.length}</p>
        <strong className="lab-recognition-question">{recognitionQuiz[quizIndex].prompt}</strong>
        <div className="lab-recognition-options">{recognitionQuiz[quizIndex].options.map(id => <button key={id} type="button" disabled={quizAnswer !== null} className={quizAnswer === id ? (id === recognitionQuiz[quizIndex].answer ? 'correct' : 'incorrect') : quizAnswer !== null && id === recognitionQuiz[quizIndex].answer ? 'correct' : ''} onClick={() => { setQuizAnswer(id); setSelectedPart(id); setExplodedMode(false); setIsolateMode(false); setQuizAnsweredCount(count => count + 1); if (id === recognitionQuiz[quizIndex].answer) setQuizScore(score => score + 1) }}>{machinePartLabels[id]}</button>)}</div>
        {quizAnswer !== null && <div className={quizAnswer === recognitionQuiz[quizIndex].answer ? 'lab-recognition-feedback correct' : 'lab-recognition-feedback incorrect'} role="status">{quizAnswer === recognitionQuiz[quizIndex].answer ? 'Верно! Ты правильно определил узел.' : `Правильный ответ: ${machinePartLabels[recognitionQuiz[quizIndex].answer]}. Запомни его назначение и связь с соседними компонентами.`}</div>}
        <div className="lab-recognition-actions"><button type="button" onClick={() => { setQuizIndex(index => (index + 1) % recognitionQuiz.length); setQuizAnswer(null) }} disabled={quizAnswer === null}>{quizIndex === recognitionQuiz.length - 1 ? 'К первому вопросу' : 'Следующий вопрос'} →</button><button type="button" className="secondary" onClick={() => { setQuizIndex(0); setQuizAnswer(null); setQuizScore(0); setQuizAnsweredCount(0) }}>Сбросить результат</button></div>
      </section>
      <section className="lab-recognition-quiz lab-relation-quiz" aria-labelledby="lab-relation-title">
        <div className="lab-recognition-head"><div><span className="eyebrow">ТРЕНИРОВКА СВЯЗЕЙ</span><h3 id="lab-relation-title">Пойми, как связаны узлы</h3></div><span className="lab-recognition-score">Верно: {relationScore} / {relationAnsweredCount}</span></div>
        <p className="lab-recognition-progress">Ситуация {relationIndex + 1} из {relationQuiz.length} · исходный узел: {machinePartLabels[relationQuiz[relationIndex].source]}</p>
        <strong className="lab-recognition-question">{relationQuiz[relationIndex].prompt}</strong>
        <div className="lab-recognition-options">{relationQuiz[relationIndex].options.map(id => <button key={id} type="button" disabled={relationAnswer !== null} className={relationAnswer === id ? (id === relationQuiz[relationIndex].answer ? 'correct' : 'incorrect') : relationAnswer !== null && id === relationQuiz[relationIndex].answer ? 'correct' : ''} onClick={() => { setRelationAnswer(id); setSelectedPart(id); setExplodedMode(false); setIsolateMode(false); setRelationAnsweredCount(count => count + 1); if (id === relationQuiz[relationIndex].answer) setRelationScore(score => score + 1) }}>{machinePartLabels[id]}</button>)}</div>
        {relationAnswer !== null && <div className={relationAnswer === relationQuiz[relationIndex].answer ? 'lab-recognition-feedback correct' : 'lab-recognition-feedback incorrect'} role="status"><b>{relationAnswer === relationQuiz[relationIndex].answer ? 'Связь определена верно.' : `Правильный ответ: ${machinePartLabels[relationQuiz[relationIndex].answer]}.`}</b><br/>{relationQuiz[relationIndex].why}</div>}
        <div className="lab-relation-map"><span>Связь в модели</span><b>{machinePartLabels[relationQuiz[relationIndex].source]}</b><span className="lab-relation-line">↕</span><b>{machinePartLabels[relationQuiz[relationIndex].answer]}</b><small>Условная учебная взаимосвязь; конструкция реального станка может отличаться.</small></div>
        <div className="lab-recognition-actions"><button type="button" onClick={() => { setRelationIndex(index => (index + 1) % relationQuiz.length); setRelationAnswer(null) }} disabled={relationAnswer === null}>{relationIndex === relationQuiz.length - 1 ? 'К первой ситуации' : 'Следующая ситуация'} →</button><button type="button" className="secondary" onClick={() => { setRelationIndex(0); setRelationAnswer(null); setRelationScore(0); setRelationAnsweredCount(0) }}>Сбросить результат</button></div>
      </section>
      <section className="lab-recognition-quiz lab-audit-quiz" aria-labelledby="lab-audit-title">
        <div className="lab-recognition-head"><div><span className="eyebrow">МИССИЯ · КОНТРОЛЬ ПОНИМАНИЯ</span><h3 id="lab-audit-title">Найди несоответствие в модели</h3></div><span className="lab-recognition-score">{auditScore} / {modelAuditTasks.length}</span></div>
        <p className="lab-recognition-progress">Задание {auditIndex + 1} из {modelAuditTasks.length} · {auditAnsweredCount} проверено</p>
        <p className="lab-recognition-question">{modelAuditTasks[auditIndex].prompt}</p>
        <div className="lab-audit-claim"><span>ПРОВЕРЯЕМОЕ УТВЕРЖДЕНИЕ</span><strong>{modelAuditTasks[auditIndex].claim}</strong><small>Выбери компонент, с которым связано правильное объяснение.</small></div>
        <div className="lab-recognition-options">{modelAuditTasks[auditIndex].options.map(id => <button key={id} type="button" disabled={auditAnswer !== null} className={auditAnswer === id ? (id === modelAuditTasks[auditIndex].answer ? 'correct' : 'incorrect') : auditAnswer !== null && id === modelAuditTasks[auditIndex].answer ? 'correct' : ''} onClick={() => { setAuditAnswer(id); setSelectedPart(id); setExplodedMode(false); setIsolateMode(false); setAuditAnsweredCount(count => count + 1); if (id === modelAuditTasks[auditIndex].answer) setAuditScore(score => score + 1) }}>{machinePartLabels[id]}</button>)}</div>
        {auditAnswer !== null && <div className={auditAnswer === modelAuditTasks[auditIndex].answer ? 'lab-recognition-feedback correct' : 'lab-recognition-feedback incorrect'} role="status"><b>{auditAnswer === modelAuditTasks[auditIndex].answer ? 'Несоответствие найдено!' : `Правильный компонент: ${machinePartLabels[modelAuditTasks[auditIndex].answer]}.`}</b><br/>{modelAuditTasks[auditIndex].explanation}</div>}
        <div className="lab-audit-result"><span>ИТОГ МИССИИ</span><strong>{auditAnsweredCount === modelAuditTasks.length ? `${auditScore} из ${modelAuditTasks.length} верно` : `${modelAuditTasks.length - auditAnsweredCount} заданий впереди`}</strong><small>{auditAnsweredCount === modelAuditTasks.length ? auditScore === modelAuditTasks.length ? 'Отлично: все условные подписи проверены.' : 'Миссия завершена. Повтори объяснения и попробуй ещё раз.' : 'После последнего ответа появится итоговая оценка.'}</small></div>
        <div className="lab-recognition-actions"><button type="button" onClick={() => { setAuditIndex(index => (index + 1) % modelAuditTasks.length); setAuditAnswer(null) }} disabled={auditAnswer === null}>{auditIndex === modelAuditTasks.length - 1 ? 'Завершить / сначала' : 'Следующее задание'} →</button><button type="button" className="secondary" onClick={() => { setAuditIndex(0); setAuditAnswer(null); setAuditScore(0); setAuditAnsweredCount(0) }}>Начать заново</button></div>
      </section>
      <MachineParts active={selectedPart} onSelect={setSelectedPart} onIsolate={part => { setSelectedPart(part); setIsolateMode(true); setExplodedMode(false); setPanelMode('nodes'); setShowMarkers(true) }} />
      <ToolGuide />
      <div className="lab-tabs" role="group" aria-label="Раздел конструктора">
        <button type="button" className={tab === 'tools' ? 'active' : ''} aria-pressed={tab === 'tools'} onClick={() => setTab('tools')}>Резцы и заготовки</button>
        <button type="button" className={tab === 'machine' ? 'active' : ''} aria-pressed={tab === 'machine'} onClick={() => setTab('machine')}>Модель станка</button>
      </div>
      {tab === 'tools' ? <>
        <div className="lab-section">
          <h3>1. Выбери тип инструмента</h3>
          <div className="lab-choice-grid">
            {(Object.keys(toolInfo) as ToolKind[]).map(id => <button type="button" key={id} className={kind === id ? 'selected' : ''} aria-pressed={kind === id} onClick={() => { setKind(id); remember('kind', id) }}>
              <strong>{toolInfo[id].name}</strong><small>{toolInfo[id].holder}</small>
            </button>)}
          </div>
          <div className="lab-explain"><b>Зачем нужен:</b> {toolInfo[kind].purpose}</div>
        </div>
        <div className="lab-section">
          <h3>2. Выбери форму сменной пластины</h3>
          <div className="insert-grid">
            {(Object.keys(insertInfo) as InsertShape[]).map(id => <button type="button" key={id} className={shape === id ? 'selected' : ''} aria-pressed={shape === id} onClick={() => { setShape(id); remember('shape', id) }}>
              <span className={`insert-symbol ${id}`}></span><strong>{insertInfo[id].name}</strong><small>{insertInfo[id].code}</small>
            </button>)}
          </div>
          <div className="lab-explain"><b>Что важно:</b> {insertInfo[shape].use}<br/><b>Ограничение:</b> {insertInfo[shape].caution}</div>
          <div className="lab-explain"><b>Как читать обозначение:</b> первая буква ISO обычно указывает форму пластины: T — треугольная, S — квадратная, C — ромбическая 80°, D — ромбическая 55°, R — круглая. Полная маркировка содержит и другие признаки: задний угол, допуск, тип исполнения и размер. Одной буквы недостаточно, чтобы подобрать пластину к державке.</div>
        </div>
        <div className="lab-section">
          <h3>3. Выбери материал заготовки</h3>
          <div className="lab-choice-grid">
            {(Object.keys(stockInfo) as Stock[]).map(id => <button type="button" key={id} className={stock === id ? 'selected' : ''} aria-pressed={stock === id} onClick={() => { setStock(id); remember('stock', id) }}>
              <strong>{stockInfo[id].name}</strong><small>{stockInfo[id].note}</small>
            </button>)}
          </div>
        </div>
      </> : <div className="lab-section">
        <h3>Настрой внешний вид учебного станка</h3>
        <div className="lab-setting"><span>Габарит модели</span><select value={size} onChange={e => { const value = e.target.value as MachineSize; setSize(value); remember('size', value) }}><option value="compact">Компактный</option><option value="standard">Средний</option><option value="large">Увеличенный</option></select></div>
        <div className="lab-setting"><span>Патрон</span><select value={jaws} onChange={e => { const value = Number(e.target.value) as 3 | 4; setJaws(value); remember('jaws', String(value)) }}><option value="3">3 кулачка</option><option value="4">4 кулачка</option></select></div>
        <label className="lab-toggle"><input type="checkbox" checked={tailstock} onChange={e => { setTailstock(e.target.checked); remember('tailstock', String(e.target.checked)) }} />Показать заднюю бабку</label>
        <label className="lab-toggle"><input type="checkbox" checked={guard} onChange={e => { setGuard(e.target.checked); remember('guard', String(e.target.checked)) }} />Показать защитный экран (условно)</label>
        <div className="lab-explain"><b>Состав модели:</b> станина, патрон, кулачки, заготовка, инструментальный узел и задняя бабка. Это интерактивная учебная модель общего вида, а не копия конкретного станка из мастерской.</div>
      </div>}
      <div className="lab-summary">
        <span className="eyebrow">ТВОЯ ТЕКУЩАЯ СБОРКА</span>
        <strong>{toolInfo[kind].name} · {insertInfo[shape].name.toLowerCase()}</strong>
        <span>{stockInfo[stock].name} · {size === 'compact' ? 'Компактная' : size === 'large' ? 'Увеличенная' : 'Средняя'} модель</span>
      </div>
      <div className="notice-card"><span>ⓘ</span><p>Конструктор нужен для изучения устройства и терминов. Геометрия условная: здесь нет расчёта сил, столкновений, режимов резания и проверки пригодности оснастки для реального станка. Для практической работы сверяйся с документацией конкретного инструмента и преподавателем.</p></div>
    </section>
  )
}
