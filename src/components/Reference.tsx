import { useMemo, useState } from 'react'
import './Reference.css'

type Entry = { code:string; group:string; title:string; system:string; description:string; example:string; note:string }
const entries:Entry[] = [
{code:'G00',group:'Движение',title:'Быстрое позиционирование',system:'Общий учебный пример',description:'Перемещение к заданной позиции в режиме быстрого хода. Траектория и ограничения зависят от системы ЧПУ.',example:'G00 X50 Z5',note:'В симуляторе токарного станка поддерживается ограниченная учебная интерпретация.'},
{code:'G01',group:'Движение',title:'Линейное перемещение',system:'Общий учебный пример',description:'Линейное перемещение с заданной подачей при активном режиме G01.',example:'G01 X30 Z-20 F120',note:'Подача и единицы интерпретируются согласно активным режимам учебного парсера.'},
{code:'G17',group:'Плоскости',title:'Выбор плоскости XY',system:'Фрезерный учебный парсер',description:'Выбирает плоскость XY для поддерживаемых операций дуговой интерполяции и связанных функций.',example:'G17',note:'В текущем фрезерном симуляторе команда распознаётся, но дуговая интерполяция пока не моделируется.'},
{code:'G20',group:'Единицы',title:'Дюймовая система',system:'Зависит от контроллера',description:'Выбирает дюймовые единицы в системах, где эта команда поддерживается.',example:'G20',note:'Проверь единицы и настройки конкретного контроллера перед чтением реальной программы.'},
{code:'G21',group:'Единицы',title:'Метрическая система',system:'Зависит от контроллера',description:'Выбирает метрические единицы в системах, где эта команда поддерживается.',example:'G21',note:'Команда присутствует в учебных парсерах токарного и фрезерного тренажёров.'},
{code:'G90',group:'Координаты',title:'Абсолютное программирование',system:'Общий учебный пример',description:'Координаты задаются относительно активной системы отсчёта и выбранного нуля.',example:'G90 G01 X20 Z-10 F100',note:'Система координат и нулевая точка должны быть определены отдельно.'},
{code:'G91',group:'Координаты',title:'Относительное программирование',system:'Общий учебный пример',description:'Координаты задаются как приращения от текущего положения.',example:'G91 G01 X2 Z-1 F80',note:'Учитывай активный режим: одинаковые числа в G90 и G91 означают разные перемещения.'},
{code:'M00',group:'Вспомогательные',title:'Программируемый останов',system:'Часто встречается, зависит от станка',description:'Запрашивает останов программы для проверки или действий оператора.',example:'M00',note:'Фактическое поведение определяется настройками станка и технологией.'},
{code:'M01',group:'Вспомогательные',title:'Опциональный останов',system:'Зависит от контроллера',description:'Останавливает выполнение при включённом режиме optional stop.',example:'M01',note:'Если режим опционального останова отключён, реакция может отличаться.'},
{code:'M02',group:'Завершение',title:'Конец программы',system:'Зависит от контроллера',description:'Команда завершения программы в некоторых системах управления.',example:'M02',note:'Поведение после завершения зависит от конкретного ЧПУ.'},
{code:'M03',group:'Шпиндель',title:'Вращение шпинделя по часовой стрелке',system:'Зависит от контроллера',description:'Команда запуска шпинделя в заданном направлении.',example:'M03 S800',note:'В справочнике команда объясняется теоретически; симулятор не управляет настоящим шпинделем.'},
{code:'M04',group:'Шпиндель',title:'Вращение шпинделя против часовой стрелки',system:'Зависит от контроллера',description:'Команда запуска шпинделя в обратном направлении.',example:'M04 S800',note:'Направление и смысл проверяют по документации оборудования.'},
{code:'M05',group:'Шпиндель',title:'Останов шпинделя',system:'Зависит от контроллера',description:'Команда останова шпинделя.',example:'M05',note:'Команда не является подтверждением безопасного состояния оборудования.'},
{code:'M06',group:'Инструмент',title:'Смена инструмента',system:'Зависит от контроллера',description:'Запрос смены инструмента или выполнение процедуры смены в системах с соответствующей функцией.',example:'T02 M06',note:'Формат вызова инструмента и смены зависит от станка и магазина инструмента.'},
{code:'M08',group:'Охлаждение',title:'Включение подачи СОЖ',system:'Зависит от контроллера',description:'Команда включения вспомогательной системы охлаждения, если она предусмотрена.',example:'M08',note:'Реальная система охлаждения может иметь дополнительные режимы и блокировки.'},
{code:'M09',group:'Охлаждение',title:'Отключение подачи СОЖ',system:'Зависит от контроллера',description:'Команда отключения вспомогательной системы охлаждения.',example:'M09',note:'Проверь состояние вспомогательных систем по инструкции станка.'},
{code:'M30',group:'Завершение',title:'Конец программы и сброс',system:'Общий учебный пример',description:'Часто используется для завершения программы и возврата к её началу.',example:'M30',note:'Конкретное поведение зависит от контроллера и настроек.'},
]
const groups=['Все','Движение','Координаты','Единицы','Плоскости','Шпиндель','Инструмент','Охлаждение','Вспомогательные','Завершение']
export default function Reference({onOpenTrainer}:{onOpenTrainer:()=>void}) {
 const [query,setQuery]=useState('')
 const [group,setGroup]=useState('Все')
 const [selected,setSelected]=useState<string|null>(null)
 const filtered=useMemo(()=>entries.filter(e=>(group==='Все'||e.group===group)&&[e.code,e.title,e.description,e.group,e.example].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[query,group])
 const current=entries.find(e=>e.code===selected)
 return <div className="reference-view">
  <div className="reference-intro"><span className="eyebrow">ТЕХНИЧЕСКАЯ БАЗА</span><h2>Справочник ЧПУ</h2><p>Команды, назначение, короткие примеры и ограничения. Используй поиск или выбери категорию.</p><div className="reference-count"><strong>{entries.length}</strong><span>команд в базе</span></div></div>
  <label className="reference-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти G01, шпиндель, координаты..." aria-label="Поиск по справочнику"/></label>
  <div className="reference-filters">{groups.map(g=><button key={g} type="button" aria-pressed={group===g} className={group===g?'active':''} onClick={()=>setGroup(g)}>{g}</button>)}</div>
  {current ? <article className="reference-detail">
   <button type="button" className="reference-back" onClick={()=>setSelected(null)}>← К списку команд</button>
   <div className="reference-detail-code">{current.code}</div><span className="eyebrow">{current.group} · {current.system}</span><h2>{current.title}</h2><p>{current.description}</p>
   <div className="reference-example"><span className="eyebrow">УЧЕБНЫЙ ПРИМЕР</span><code>{current.example}</code><button type="button" onClick={()=>navigator.clipboard?.writeText(current.example)}>Копировать</button></div>
   <div className="notice-card"><span>ⓘ</span><p>{current.note}</p></div>
   <button type="button" className="reference-trainer-link" onClick={onOpenTrainer}>Открыть тренажёр →</button>
  </article> : <div className="reference-list">
   {filtered.map(entry=><button type="button" key={entry.code} className="reference-entry" onClick={()=>setSelected(entry.code)}><span className="reference-code">{entry.code}</span><span className="reference-entry-info"><strong>{entry.title}</strong><small>{entry.group} · {entry.system}</small></span><span>→</span></button>)}
   {filtered.length===0&&<div className="reference-empty">Ничего не найдено. Попробуй другой запрос или категорию.</div>}
  </div>}
  <div className="notice-card"><span>ⓘ</span><p>Справочник учебный. Набор команд, формат блоков и поведение M-кодов отличаются между Fanuc, Siemens и другими системами. Примеры нельзя напрямую отправлять на реальный станок.</p></div>
 </div>
}
