import { useState } from 'react'
import './MachineParts.css'
import { ASSEMBLY_TREE } from '../learning/assemblyTree'

const parts = [
  { id: 'bed', name: 'Станина', short: 'Основание', detail: 'Несущая основа станка. На ней размещаются и направляются основные узлы. В учебной модели это длинная нижняя часть.', why: 'Запомни: станина задаёт взаимное расположение узлов и служит базой конструкции.', check: 'Какая роль у станины?', answer: 'Несущая основа и база для размещения узлов.' },
  { id: 'head', name: 'Шпиндельная бабка', short: 'Привод вращения', detail: 'Узел, в котором размещён шпиндель и его опоры. Шпиндель передаёт вращение закреплённой оснастке или заготовке — в зависимости от конструкции станка.', why: 'Не путай шпиндель и патрон: шпиндель — часть станка, патрон — закрепляемая оснастка.', check: 'Что является частью станка?', answer: 'Шпиндель. Патрон относится к оснастке.' },
  { id: 'chuck', name: 'Патрон', short: 'Зажимная оснастка', detail: 'Оснастка для закрепления заготовки. Существуют разные конструкции и схемы зажима; подходящий вариант определяется технологией и документацией.', why: 'Патрон не универсален: учитывают тип заготовки, допустимые условия и требования изготовителя.', check: 'Патрон — это узел станка или оснастка?', answer: 'Оснастка.' },
  { id: 'jaws', name: 'Кулачки', short: 'Элементы зажима', detail: 'Рабочие элементы патрона, которые контактируют с заготовкой. Конструкция, форма и состояние кулачков влияют на надёжность и точность закрепления.', why: 'Кулачки — не самостоятельный патрон, а его элементы. Их исполнение зависит от системы крепления.', check: 'Что непосредственно контактирует с заготовкой в таком патроне?', answer: 'Кулачки.' },
  { id: 'stock', name: 'Заготовка', short: 'Исходный материал', detail: 'Материал, из которого получают деталь. Для обучения важно различать заготовку, готовую деталь и припуск — разницу между исходной поверхностью и требуемой.', why: 'Материал и форма заготовки влияют на технологический процесс, оснастку и контроль.', check: 'Как называется исходный материал до получения детали?', answer: 'Заготовка.' },
  { id: 'carriage', name: 'Суппорт', short: 'Перемещение инструмента', detail: 'Узел, который несёт инструментальную систему и обеспечивает её перемещение по предусмотренным осям. Конструкция суппорта зависит от типа станка.', why: 'Суппорт перемещает инструментальный узел; не путай его с самой державкой или пластиной.', check: 'Что несёт инструментальную систему?', answer: 'Суппорт.' },
  { id: 'tool', name: 'Резцедержатель', short: 'Крепление инструмента', detail: 'Элемент инструментальной системы, который удерживает державку или резец в предусмотренном положении. Конкретная конструкция зависит от станка и системы крепления.', why: 'Резцедержатель, державка и сменная пластина — разные элементы одной инструментальной системы.', check: 'Сменная пластина и резцедержатель — одно и то же?', answer: 'Нет. Пластина — режущий элемент, резцедержатель удерживает инструментальную сборку.' },
  { id: 'tail', name: 'Задняя бабка', short: 'Дополнительная опора', detail: 'Узел, который на соответствующих станках может поддерживать заготовку или нести осевой инструмент. Наличие и функции зависят от модели оборудования.', why: 'Задняя бабка есть не на каждом токарном станке и используется не во всех операциях.', check: 'Обязательна ли задняя бабка для каждого токарного станка?', answer: 'Нет, это зависит от конструкции и задачи.' },
  { id: 'guard', name: 'Защитное ограждение', short: 'Защита рабочей зоны', detail: 'Ограждение отделяет рабочую зону от оператора и является частью общей системы безопасности. В реальном оборудовании могут применяться блокировки и другие защитные устройства.', why: 'Защита — функциональная часть станка. Её нельзя считать декоративной деталью или обходить.', check: 'Можно ли считать защитный экран необязательным декором?', answer: 'Нет. Он относится к системе безопасности.' },
  { id: 'control', name: 'Пульт управления', short: 'Интерфейс оператора', detail: 'Пульт объединяет экран и органы интерфейса, через которые оператор получает сведения о состоянии системы и взаимодействует с управлением. Расположение и функции зависят от производителя и модели.', why: 'Экран, кнопки и индикаторы — части интерфейса. Эта модель показывает только условный внешний вид, а не рабочую систему управления.', check: 'Что показывает экран пульта?', answer: 'Информацию о состоянии и выбранном режиме системы; конкретный набор данных зависит от модели.' },
] as const

type PartId = (typeof parts)[number]['id']
const quizOptions: Record<PartId, [string, string, string]> = {
  bed: ['Несущая основа и база для размещения узлов.', 'Зажимная оснастка для заготовки.', 'Интерфейс оператора.'],
  head: ['Шпиндель.', 'Патрон.', 'Сменная режущая пластина.'],
  chuck: ['Оснастка.', 'Несущий корпус станка.', 'Исходный материал детали.'],
  jaws: ['Кулачки.', 'Направляющие станины.', 'Режущая пластина.'],
  stock: ['Заготовка.', 'Готовый инструмент.', 'Защитное ограждение.'],
  carriage: ['Суппорт.', 'Шпиндельная бабка.', 'Пульт управления.'],
  tool: ['Нет. Пластина — режущий элемент, резцедержатель удерживает сборку.', 'Да, это один и тот же элемент.', 'Резцедержатель — часть станины.'],
  tail: ['Нет, это зависит от конструкции и задачи.', 'Да, она обязательна на каждом станке.', 'Это название патрона.'],
  guard: ['Нет. Он относится к системе безопасности.', 'Да, это декоративная крышка.', 'Это часть режущей пластины.'],
  control: ['Информацию о состоянии и выбранном режиме системы.', 'Только геометрию заготовки.', 'Только температуру помещения.'],
}

const partConnections: Record<PartId, { relation: string; related: PartId[]; distinction: string }> = {
  bed: { relation: 'Станина служит общей базой: на ней расположены бабка, направляющие и подвижные узлы.', related: ['head', 'carriage', 'tail'], distinction: 'Станина — несущая основа, а направляющие — её функциональные поверхности или отдельные элементы конструкции.' },
  head: { relation: 'Шпиндельная бабка содержит шпиндельный узел; с его передней частью соединяется оснастка.', related: ['chuck', 'bed', 'control'], distinction: 'Шпиндель — часть станка. Патрон — отдельная оснастка, установленная на шпиндельный интерфейс.' },
  chuck: { relation: 'Патрон устанавливается на шпиндель и удерживает заготовку посредством кулачков или другого зажимного механизма.', related: ['head', 'jaws', 'stock'], distinction: 'Патрон — весь зажимной механизм; кулачки — только его контактные элементы.' },
  jaws: { relation: 'Кулачки являются частью патрона и взаимодействуют с поверхностью заготовки.', related: ['chuck', 'stock'], distinction: 'Кулачки не являются самостоятельным зажимным устройством.' },
  stock: { relation: 'Заготовка находится в рабочей зоне и связана с оснасткой, инструментальной системой и контролем результата.', related: ['chuck', 'jaws', 'tool', 'guard'], distinction: 'Заготовка — исходный материал; деталь — результат изготовления.' },
  carriage: { relation: 'Суппорт перемещается по направляющим станины и несёт инструментальную систему.', related: ['bed', 'tool', 'control'], distinction: 'Суппорт — перемещаемый узел станка; резцедержатель — часть инструментальной сборки.' },
  tool: { relation: 'Резцедержатель связывает суппорт с инструментальной сборкой; режущая пластина — лишь её рабочий элемент.', related: ['carriage', 'stock', 'control'], distinction: 'Державка, резцедержатель и сменная пластина — разные элементы, а не одно и то же.' },
  tail: { relation: 'Задняя бабка расположена на станине напротив шпиндельной бабки; её назначение зависит от конструкции и задачи.', related: ['bed', 'head', 'stock'], distinction: 'Задняя бабка не является обязательным узлом каждого токарного станка.' },
  guard: { relation: 'Ограждение отделяет рабочую зону от оператора и может быть связано с защитными блокировками.', related: ['stock', 'control'], distinction: 'Ограждение — элемент системы безопасности, а не декоративная крышка.' },
  control: { relation: 'Пульт отображает состояние системы и служит интерфейсом взаимодействия; он связан с приводами и датчиками станка.', related: ['head', 'carriage', 'guard'], distinction: 'Пульт — интерфейс оператора, а не сам механизм перемещения или вращения.' },
}

export default function MachineParts({ active: controlledActive, onSelect, onIsolate }: {
  active?: (typeof parts)[number]['id']
  onSelect?: (id: (typeof parts)[number]['id']) => void
  onIsolate?: (id: (typeof parts)[number]['id']) => void
} = {}) {
  const [internalActive, setInternalActive] = useState<(typeof parts)[number]['id']>('bed')
  const [quizChoice, setQuizChoice] = useState<string | null>(null)
  const [comparePart, setComparePart] = useState<PartId | null>(null)
  const [expandedAssembly, setExpandedAssembly] = useState<string[]>(['structure', 'spindle-group', 'chuck', 'working-zone', 'protection'])
  const allAssemblyGroups = ['structure', 'spindle-group', 'chuck', 'working-zone', 'protection']
  const renderAssemblyNode = (node: (typeof ASSEMBLY_TREE)[number], depth = 0) => {
    const hasChildren = Boolean(node.children?.length)
    const isExpanded = expandedAssembly.includes(node.id)
    const isSelected = node.partId === active
    return <div className={`assembly-tree-node depth-${Math.min(depth, 3)}`} key={node.id}>
      <button type="button" className={`assembly-tree-entry ${isSelected ? 'selected' : ''} ${node.partId ? 'part-entry' : 'group-entry'}`} aria-expanded={hasChildren ? isExpanded : undefined} aria-current={isSelected ? 'true' : undefined} onClick={() => {
        if (node.partId) selectPart(node.partId)
        if (hasChildren) setExpandedAssembly(current => current.includes(node.id) ? current.filter(id => id !== node.id) : [...current, node.id])
      }}>
        <span className="assembly-tree-chevron">{hasChildren ? (isExpanded ? '▾' : '▸') : '·'}</span>
        <span className="assembly-tree-label">{node.label}</span>
        {node.partId && <small>{isSelected ? 'ВЫБРАНО' : 'УЗЕЛ'}</small>}
      </button>
      {hasChildren && isExpanded && <div className="assembly-tree-children">{node.children!.map(child => renderAssemblyNode(child, depth + 1))}</div>}
    </div>
  }
  const active = controlledActive ?? internalActive
  const activeIndex = Math.max(0, parts.findIndex(item => item.id === active))
  const part = parts[activeIndex]
  const selectPart = (id: (typeof parts)[number]['id']) => {
    setInternalActive(id)
    setQuizChoice(null)
    onSelect?.(id)
  }
  const movePart = (direction: -1 | 1) => {
    const next = (activeIndex + direction + parts.length) % parts.length
    selectPart(parts[next].id)
  }
  return <section className="machine-parts">
    <div className="machine-parts-heading"><span className="eyebrow">ИНТЕРАКТИВНЫЙ СПРАВОЧНИК</span><h3>Изучи узлы токарного станка</h3><p>Выбирай узел прямо на 3D-модели, на схеме или в списке. Все три способа синхронизированы; можно проходить компоненты последовательно.</p></div>
    <div className="machine-tour">
      <div className="machine-tour-progress"><span>УЗЕЛ {String(activeIndex+1).padStart(2,'0')} / {String(parts.length).padStart(2,'0')}</span><div><i style={{width:`${(activeIndex+1)/parts.length*100}%`}}/></div></div>
      <div className="machine-tour-controls"><button type="button" onClick={()=>movePart(-1)} aria-label="Предыдущий узел">← Назад</button><strong>{part.name}</strong><button type="button" onClick={()=>movePart(1)} aria-label="Следующий узел">Далее →</button></div>
    </div>
    <div className={`machine-diagram focus-${part.id}`} aria-label={`Схема станка: выделен узел «${part.name}»`}>
      <div className="machine-diagram-heading"><span>СХЕМА УЗЛОВ</span><strong>{part.name}</strong></div>
      <svg viewBox="0 0 360 150" role="group" aria-label="Интерактивная условная боковая схема токарного станка. Каждый узел можно выбрать отдельно.">
        <g className={`diagram-node diagram-bed ${active === 'bed' ? 'selected' : partConnections[active].related.includes('bed') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: станина" aria-pressed={active === 'bed'} onClick={() => selectPart('bed')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('bed') } }}><rect className="diagram-hit-area" x="28" y="98" width="304" height="38"/><rect x="35" y="105" width="290" height="16" rx="4"/><path d="M52 122v8m256-8v8M70 130h220"/></g>
        <g className={`diagram-node diagram-head ${active === 'head' ? 'selected' : partConnections[active].related.includes('head') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: шпиндельная бабка" aria-pressed={active === 'head'} onClick={() => selectPart('head')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('head') } }}><rect className="diagram-hit-area" x="40" y="34" width="90" height="74"/><rect x="47" y="40" width="76" height="62" rx="6"/><path d="M58 48h54M58 92h54"/></g>
        <g className={`diagram-node diagram-chuck ${active === 'chuck' ? 'selected' : partConnections[active].related.includes('chuck') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: патрон" aria-pressed={active === 'chuck'} onClick={() => selectPart('chuck')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('chuck') } }}><rect className="diagram-hit-area" x="108" y="43" width="50" height="58"/><circle cx="133" cy="72" r="23"/><circle cx="133" cy="72" r="13"/></g>
        <g className={`diagram-node diagram-jaws ${active === 'jaws' ? 'selected' : partConnections[active].related.includes('jaws') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: кулачки" aria-pressed={active === 'jaws'} onClick={() => selectPart('jaws')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('jaws') } }}><rect className="diagram-hit-area" x="126" y="45" width="20" height="20"/><rect className="diagram-hit-area" x="126" y="79" width="20" height="20"/><rect className="diagram-hit-area" x="111" y="62" width="20" height="20"/><path d="M129 49l8 12m-8 22 8-12m-17 1h12"/></g>
        <g className={`diagram-node diagram-stock ${active === 'stock' ? 'selected' : partConnections[active].related.includes('stock') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: заготовка" aria-pressed={active === 'stock'} onClick={() => selectPart('stock')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('stock') } }}><rect className="diagram-hit-area" x="150" y="55" width="132" height="34"/><rect x="155" y="65" width="122" height="14" rx="7"/></g>
        <g className={`diagram-node diagram-carriage ${active === 'carriage' ? 'selected' : partConnections[active].related.includes('carriage') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: суппорт" aria-pressed={active === 'carriage'} onClick={() => selectPart('carriage')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('carriage') } }}><rect className="diagram-hit-area" x="174" y="78" width="80" height="38"/><rect x="181" y="88" width="65" height="15" rx="3"/></g>
        <g className={`diagram-node diagram-tool ${active === 'tool' ? 'selected' : partConnections[active].related.includes('tool') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: резцедержатель" aria-pressed={active === 'tool'} onClick={() => selectPart('tool')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('tool') } }}><rect className="diagram-hit-area" x="200" y="60" width="48" height="48"/><path d="M211 87V70h24l-8 12h-16z"/></g>
        <g className={`diagram-node diagram-tail ${active === 'tail' ? 'selected' : partConnections[active].related.includes('tail') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: задняя бабка" aria-pressed={active === 'tail'} onClick={() => selectPart('tail')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('tail') } }}><rect className="diagram-hit-area" x="270" y="45" width="52" height="65"/><rect x="280" y="55" width="35" height="48" rx="4"/><path d="M280 76h-11"/></g>
        <g className={`diagram-node diagram-guard ${active === 'guard' ? 'selected' : partConnections[active].related.includes('guard') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: защитное ограждение" aria-pressed={active === 'guard'} onClick={() => selectPart('guard')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('guard') } }}><rect className="diagram-hit-area" x="28" y="7" width="304" height="32"/><path d="M35 32V20h290v12M35 20v-5m290 5v-5"/></g>
        <g className={`diagram-node diagram-control ${active === 'control' ? 'selected' : partConnections[active].related.includes('control') ? 'related' : ''}`} role="button" tabIndex={0} aria-label="Выбрать узел: пульт управления" aria-pressed={active === 'control'} onClick={() => selectPart('control')} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectPart('control') } }}><rect className="diagram-hit-area" x="288" y="23" width="46" height="52"/><rect x="298" y="30" width="25" height="34" rx="3"/><rect x="302" y="34" width="17" height="12" rx="1"/></g>
      </svg>
      <div className="machine-diagram-legend"><span><i/>Выбранный узел</span><span className="diagram-related-key"><i/>Связанные узлы</span><small>Схема учебная, не чертёж</small></div>
    </div>
    <section className="assembly-tree-panel" aria-label="Иерархия узлов станка">
      <div className="assembly-tree-heading"><div><span className="eyebrow">СТРУКТУРА ОБОРУДОВАНИЯ</span><h4>Дерево сборочных узлов</h4><p>Раскрывай группы и выбирай компоненты. Выбор синхронизируется с карточкой и 3D-лабораторией.</p></div><div className="assembly-tree-actions"><button type="button" onClick={() => setExpandedAssembly(allAssemblyGroups)}>Раскрыть</button><button type="button" onClick={() => setExpandedAssembly([])}>Свернуть</button></div></div>
      <div className="assembly-tree" role="tree" aria-label="Состав учебной модели станка">{ASSEMBLY_TREE.map(node => renderAssemblyNode(node))}</div>
    </section>
    <div className="machine-parts-grid">
      {parts.map((item,i) => <button key={item.id} type="button" className={active === item.id ? 'machine-part active' : 'machine-part'} onClick={() => selectPart(item.id)} aria-pressed={active === item.id}>
        <span className="machine-part-number">{String(i+1).padStart(2,'0')}</span><strong>{item.name}</strong><small>{item.short}</small>
      </button>)}
    </div>
    <article className="machine-part-detail" aria-live="polite">
      <span className="eyebrow">ВЫБРАННЫЙ УЗЕЛ · {String(activeIndex+1).padStart(2,'0')}</span>
      <h4>{part.name}</h4>
      <div className="machine-part-detail-actions"><button type="button" onClick={() => onIsolate?.(part.id)} disabled={!onIsolate}>Показать отдельно в 3D <span>↗</span></button><span>Выделение и связи доступны на интерактивной модели</span></div>
      <div className={`part-motion-scene motion-${part.id}`} role="img" aria-label={`Учебная анимационная схема: ${part.name}`}>
        <div className="part-motion-machine">
          <span className="motion-bed" /><span className="motion-head" /><span className="motion-chuck" /><span className="motion-stock" /><span className="motion-carriage" /><span className="motion-tool" /><span className="motion-tail" /><span className="motion-guard" /><span className="motion-control" />
          <i className="motion-flow" /><i className="motion-pulse" />
        </div>
        <div className="part-motion-caption"><b>Как связан узел с системой</b><span>{partConnections[part.id].relation}</span></div>
      </div>
      <p>{part.detail}</p>
      <div className="machine-part-links">
        <b>Связи выбранного узла</b>
        <p className="machine-part-links-hint">Открой связанный узел или добавь его в сравнительную карточку.</p><div>{partConnections[part.id].related.map(id => {
          const related = parts.find(item => item.id === id)!
          return <span className="machine-part-link-actions" key={id}><button type="button" onClick={() => selectPart(id)}>{related.name} <span>→</span></button><button type="button" className={comparePart === id ? 'compare-active' : ''} onClick={() => setComparePart(current => current === id ? null : id)} aria-pressed={comparePart === id}>{comparePart === id ? 'Убрать' : 'Сравнить'}</button></span>
        })}</div>
      </div>
      {comparePart && <section className="machine-part-compare" aria-live="polite">
        <div className="machine-part-compare-heading"><span className="eyebrow">СРАВНЕНИЕ УЗЛОВ</span><button type="button" onClick={() => setComparePart(null)} aria-label="Закрыть сравнение">×</button></div>
        <div className="machine-part-compare-grid">
          {[part, parts.find(item => item.id === comparePart)!].map((item, index) => <article key={item.id} className={index === 0 ? 'primary' : ''}>
            <span>{index === 0 ? 'ТЕКУЩИЙ УЗЕЛ' : 'СВЯЗАННЫЙ УЗЕЛ'}</span><b>{item.name}</b><small>{item.short}</small><p>{item.detail}</p>
          </article>)}
        </div>
        <p className="machine-part-compare-note"><b>Ключевое различие:</b> {partConnections[part.id].distinction}</p>
      </section>}
      <div className="machine-part-distinction"><b>Не перепутай</b><span>{partConnections[part.id].distinction}</span></div>
      <div className="machine-part-note"><b>Что важно запомнить</b><span>{part.why}</span></div>
      <div className="machine-part-check"><b>Проверь себя</b><span>{part.check}</span><div className="machine-part-quiz" role="group" aria-label={`Варианты ответа: ${part.check}`}>{quizOptions[part.id].map(option => <button type="button" key={option} className={quizChoice === option ? (option === quizOptions[part.id][0] ? 'correct' : 'incorrect') : ''} aria-pressed={quizChoice === option} onClick={() => setQuizChoice(option)}>{option}</button>)}</div>{quizChoice && <p className={quizChoice === quizOptions[part.id][0] ? 'quiz-feedback correct' : 'quiz-feedback incorrect'} role="status">{quizChoice === quizOptions[part.id][0] ? 'Верно. Отлично запомнил назначение узла.' : 'Не совсем. Попробуй другой вариант.'}</p>}</div>
    </article>
  </section>
}
