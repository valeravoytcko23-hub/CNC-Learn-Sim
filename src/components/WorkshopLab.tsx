import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { CylinderGeometry } from 'three'
import './WorkshopLab.css'
import MachineParts from './MachineParts'
import ToolGuide from './ToolGuide'

type InsertShape = 'triangle' | 'square' | 'diamond80' | 'diamond55' | 'round'
type ToolKind = 'turning' | 'boring' | 'grooving' | 'threading'
type Stock = 'steel' | 'aluminium' | 'stainless' | 'brass' | 'plastic'
type MachineSize = 'compact' | 'standard' | 'large'
type MachinePartId = 'bed' | 'head' | 'chuck' | 'jaws' | 'stock' | 'carriage' | 'tool' | 'tail' | 'guard'
const machinePartLabels: Record<MachinePartId, string> = { bed: 'Станина', head: 'Шпиндельная бабка', chuck: 'Патрон', jaws: 'Кулачки', stock: 'Заготовка', carriage: 'Суппорт', tool: 'Инструментальный узел', tail: 'Задняя бабка', guard: 'Защитное ограждение' }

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

function MachineModel({ shape, kind, stock, size, guard, tailstock, jaws, selectedPart, onSelectPart }: {
  shape: InsertShape; kind: ToolKind; stock: Stock; size: MachineSize; guard: boolean; tailstock: boolean; jaws: 3 | 4
  selectedPart: MachinePartId; onSelectPart: (part: MachinePartId) => void
}) {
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
  const chuckGeometry = useMemo(() => new CylinderGeometry(radius * 1.45, radius * 1.45, 0.48, 48), [radius])
  const stockMaterial = stockInfo[stock]
  const toolX = kind === 'boring' ? -radius * 0.45 : radius + 0.42
  const pick = (part: MachinePartId) => ({ onClick: (event: { stopPropagation: () => void }) => { event.stopPropagation(); onSelectPart(part) } })
  const mat = (part: MachinePartId, color: string, metalness = 0.5, roughness = 0.4) => <meshStandardMaterial color={selectedPart === part ? '#f3a34f' : color} emissive={selectedPart === part ? '#8a4314' : '#000000'} emissiveIntensity={selectedPart === part ? 0.45 : 0} metalness={metalness} roughness={roughness} />

  return (
    <>
      <color attach="background" args={['#101719']} />
      <ambientLight intensity={1.25} />
      <directionalLight position={[4, 8, 6]} intensity={2.2} />
      <pointLight position={[-4, 2, -3]} intensity={0.8} color="#ffad65" />
      <Grid position={[0, -1.25, 0]} args={[16, 12]} cellSize={0.5} cellColor="#34444a" sectionSize={2} sectionColor="#53656b" fadeDistance={18} infiniteGrid />
      <mesh {...pick("bed")} position={[0, -0.78, 0]}><boxGeometry args={dimensions as [number, number, number]} />{mat("bed", "#39434b", 0.65, 0.42)}</mesh>
      <mesh {...pick("head")} position={[-2.15, -0.12, -0.2]}><boxGeometry args={[1.35, 1.05, 1.3]} />{mat("head", "#59636b", 0.6, 0.4)}</mesh>
      <mesh {...pick("chuck")} geometry={chuckGeometry} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -length / 2 - 0.35]}>{mat("chuck", "#626d75", 0.82, 0.28)}</mesh>
      {Array.from({ length: jaws }).map((_, i) => {
        const angle = (i / jaws) * Math.PI * 2
        return <mesh key={i} {...pick("jaws")} position={[Math.cos(angle) * radius * 0.9, Math.sin(angle) * radius * 0.9, -length / 2 - 0.63]} rotation={[0, 0, angle]}>
          <boxGeometry args={[0.15, 0.22, 0.62]} />{mat("jaws", "#aab3b8", 0.75)}
        </mesh>
      })}
      <mesh {...pick("stock")} geometry={stockGeometry} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>{mat("stock", stockMaterial.color, stock === 'plastic' ? 0.08 : 0.72, stock === 'plastic' ? 0.52 : 0.3)}</mesh>
      {tailstock && <group position={[0, 0, length / 2 + 0.55]} onClick={event => { event.stopPropagation(); onSelectPart("tail") }}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.48, 0.6, 0.8, 32]} /><meshStandardMaterial color="#65727b" metalness={0.7} /></mesh>
        <mesh position={[0, 0, -0.48]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.16, 0.52, 24]} /><meshStandardMaterial color="#b5c0c6" metalness={0.85} /></mesh>
      </group>}
      <mesh {...pick("carriage")} position={[toolX + 0.25, -0.38, 0.15]}><boxGeometry args={[1.25, 0.28, 1.05]} />{mat("carriage", "#59636b", 0.68, 0.4)}</mesh>
      <group position={[toolX, radius + 0.16, 0.15]} onClick={event => { event.stopPropagation(); onSelectPart("tool") }}>
        <mesh position={[0.48, 0, 0]}><boxGeometry args={[1.05, 0.25, 0.42]} />{mat("tool", "#59656d", 0.72, 0.32)}</mesh>
        <mesh position={[0, -0.08, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.55, 0.22, 0.36]} />{mat("tool", "#d18a42", 0.72)}</mesh>
        <mesh geometry={insertGeometry} position={[-0.26, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>{mat("tool", "#e5d4a6", 0.8, 0.22)}</mesh>
      </group>
      {guard && <group position={[0, 0.95, 0]} onClick={event => { event.stopPropagation(); onSelectPart("guard") }}>
        <mesh position={[0, 0, 0]}><boxGeometry args={[5.4, 0.08, 1.8]} /><meshStandardMaterial color={selectedPart === "guard" ? "#ffc06b" : "#e6a64d"} transparent opacity={selectedPart === "guard" ? 0.48 : 0.2} metalness={0.25} roughness={0.2} /></mesh>
        <mesh position={[-2.65, -0.45, 0]}><boxGeometry args={[0.08, 0.9, 1.8]} /><meshStandardMaterial color="#e6a64d" transparent opacity={0.18} /></mesh>
      </group>}
      <OrbitControls makeDefault enablePan minDistance={4} maxDistance={14} minPolarAngle={0.2} maxPolarAngle={Math.PI * 0.88} />
    </>
  )
}

export default function WorkshopLab() {
  const [shape, setShape] = useState<InsertShape>(() => readChoice('shape', ['triangle', 'square', 'diamond80', 'diamond55', 'round'], 'triangle'))
  const [kind, setKind] = useState<ToolKind>(() => readChoice('kind', ['turning', 'boring', 'grooving', 'threading'], 'turning'))
  const [stock, setStock] = useState<Stock>(() => readChoice('stock', ['steel', 'aluminium', 'stainless', 'brass', 'plastic'], 'steel'))
  const [size, setSize] = useState<MachineSize>(() => readChoice('size', ['compact', 'standard', 'large'], 'standard'))
  const [guard, setGuard] = useState(() => readBoolean('guard', true))
  const [tailstock, setTailstock] = useState(() => readBoolean('tailstock', true))
  const [jaws, setJaws] = useState<3 | 4>(() => readChoice('jaws', ['3', '4'] as const, '3') === '3' ? 3 : 4)
  const [tab, setTab] = useState<'tools' | 'machine'>('tools')
  const [selectedPart, setSelectedPart] = useState<MachinePartId>('bed')

  const remember = (key: string, value: string) => { try { localStorage.setItem(`cnc-lab:${key}`, value) } catch { /* Optional local persistence. */ } }

  return (
    <section className="workshop-lab">
      <div className="lab-heading">
        <div><span className="eyebrow">ИНТЕРАКТИВНАЯ ЛАБОРАТОРИЯ · 3D</span><h2>Конструктор оснастки и станка</h2></div>
        <span className="lab-live">● LIVE 3D</span>
      </div>
      <p className="lab-lead">Собирай учебную конфигурацию, вращай модель, сравнивай геометрию и запоминай назначение каждой детали. Настройки сохраняются на телефоне.</p>
      <div className="lab-viewport">
        <Canvas camera={{ position: [7.2, 4.6, 7.8], fov: 42 }} dpr={[1, 1.5]}>
          <MachineModel shape={shape} kind={kind} stock={stock} size={size} guard={guard} tailstock={tailstock} jaws={jaws} selectedPart={selectedPart} onSelectPart={setSelectedPart} />
        </Canvas>
        <span className="lab-viewport-note">Коснись узла для подсветки · Вращай модель пальцем</span>
      </div>
      <div className="lab-selected-part"><span className="eyebrow">ВЫБРАНО НА 3D-МОДЕЛИ</span><strong>{machinePartLabels[selectedPart]}</strong><span>Коснись другого элемента, чтобы переключить подсветку.</span></div>
      <MachineParts />
      <ToolGuide />
      <div className="lab-tabs" role="tablist" aria-label="Раздел конструктора">
        <button className={tab === 'tools' ? 'active' : ''} onClick={() => setTab('tools')}>Резцы и заготовки</button>
        <button className={tab === 'machine' ? 'active' : ''} onClick={() => setTab('machine')}>Модель станка</button>
      </div>
      {tab === 'tools' ? <>
        <div className="lab-section">
          <h3>1. Выбери тип инструмента</h3>
          <div className="lab-choice-grid">
            {(Object.keys(toolInfo) as ToolKind[]).map(id => <button key={id} className={kind === id ? 'selected' : ''} onClick={() => { setKind(id); remember('kind', id) }}>
              <strong>{toolInfo[id].name}</strong><small>{toolInfo[id].holder}</small>
            </button>)}
          </div>
          <div className="lab-explain"><b>Зачем нужен:</b> {toolInfo[kind].purpose}</div>
        </div>
        <div className="lab-section">
          <h3>2. Выбери форму сменной пластины</h3>
          <div className="insert-grid">
            {(Object.keys(insertInfo) as InsertShape[]).map(id => <button key={id} className={shape === id ? 'selected' : ''} onClick={() => { setShape(id); remember('shape', id) }}>
              <span className={`insert-symbol ${id}`}></span><strong>{insertInfo[id].name}</strong><small>{insertInfo[id].code}</small>
            </button>)}
          </div>
          <div className="lab-explain"><b>Что важно:</b> {insertInfo[shape].use}<br/><b>Ограничение:</b> {insertInfo[shape].caution}</div>
          <div className="lab-explain"><b>Как читать обозначение:</b> первая буква ISO обычно указывает форму пластины: T — треугольная, S — квадратная, C — ромбическая 80°, D — ромбическая 55°, R — круглая. Полная маркировка содержит и другие признаки: задний угол, допуск, тип исполнения и размер. Одной буквы недостаточно, чтобы подобрать пластину к державке.</div>
        </div>
        <div className="lab-section">
          <h3>3. Выбери материал заготовки</h3>
          <div className="lab-choice-grid">
            {(Object.keys(stockInfo) as Stock[]).map(id => <button key={id} className={stock === id ? 'selected' : ''} onClick={() => { setStock(id); remember('stock', id) }}>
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
