import { useState } from 'react'

type Task = {
  id: string
  category: string
  program: string
  prompt: string
  question: string
  options: string[]
  correct: number
  explanation: string
}

const tasks: Task[] = [
  {
    id: 'read-01',
    category: 'Разбор программы · режимы',
    program: 'G21\nG90\nG00 X40 Z5',
    prompt: 'Разбери учебный фрагмент: какие единицы и режим координат выбраны перед позиционированием?',
    question: 'Как правильно описать этот фрагмент?',
    options: ['Миллиметры, абсолютные координаты, быстрое позиционирование', 'Дюймы, приращения, линейная подача', 'Миллиметры, останов программы'],
    correct: 0,
    explanation: 'G21 выбирает миллиметры, G90 — абсолютные координаты, G00 — быстрое позиционирование. В тренажёре это учебная интерпретация, а не команда реальному станку.',
  },
  {
    id: 'read-02',
    category: 'Разбор программы · движение',
    program: 'G21 G90\nG01 X28 Z-10 F120',
    prompt: 'Определи тип движения и найди параметр, который задаёт подачу.',
    question: 'Что описывает вторая строка?',
    options: ['Быстрое позиционирование без подачи', 'Линейное движение с подачей F120', 'Переключение на относительные координаты'],
    correct: 1,
    explanation: 'G01 задаёт линейное движение, а F120 — значение подачи в рамках выбранной системы единиц и настроек учебного примера.',
  },
  {
    id: 'read-03',
    category: 'Разбор программы · приращения',
    program: 'G91\nG01 Z-2 F80',
    prompt: 'Представь, что текущая координата Z равна 10. Как интерпретируется перемещение в режиме G91?',
    question: 'Какой будет учебная конечная координата Z?',
    options: ['Z = -2', 'Z = 8', 'Z = 12'],
    correct: 1,
    explanation: 'G91 задаёт приращение от текущей позиции. В этом примере 10 + (-2) = 8. При G90 значение Z-2 трактовалось бы как абсолютная координата.',
  },
  {
    id: 'read-04',
    category: 'Разбор программы · единицы',
    program: 'G20\nG01 X1.5 F4',
    prompt: 'Прочитай выбранную систему единиц и не путай её с режимом координат.',
    question: 'Что включает G20 в поддерживаемом учебном наборе?',
    options: ['Метрическую систему', 'Дюймовую систему', 'Относительные координаты'],
    correct: 1,
    explanation: 'G20 выбирает дюймовую систему. Режим абсолютных или относительных координат задаётся отдельно командами G90 или G91.',
  },
  {
    id: 'axis-01',
    category: 'Координаты · токарная модель',
    program: 'G90\nG01 X32 Z-18 F100',
    prompt: 'Посмотри на адреса осей в учебном блоке токарного тренажёра.',
    question: 'Какие координатные оси используются в этой базовой токарной модели?',
    options: ['X и Y', 'X и Z', 'Y и Z'],
    correct: 1,
    explanation: 'В упрощённой токарной модели CNC Learn Sim используются X и Z. Конкретные соглашения и отображение координат зависят от системы управления.',
  },
  {
    id: 'axis-02',
    category: 'Координаты · фрезерная модель',
    program: 'G90\nG01 X20 Y15 Z-3 F90',
    prompt: 'Сопоставь адреса в учебной строке с трёхосевой фрезерной моделью.',
    question: 'Какие оси присутствуют в этой строке?',
    options: ['X, Y и Z', 'Только X и Z', 'A, B и C'],
    correct: 0,
    explanation: 'В базовой трёхосевой фрезерной модели используются линейные оси X, Y и Z.',
  },
  {
    id: 'debug-01',
    category: 'Поиск ошибки · подача',
    program: 'G21 G90\nG01 X25 Z-8 F0',
    prompt: 'Проверь параметры учебного линейного движения. Найди значение, которое требует диагностики.',
    question: 'Что нужно отметить в этом фрагменте?',
    options: ['Нулевая подача F0 требует проверки', 'G21 всегда конфликтует с G90', 'В программе отсутствует ось Y, значит код неверен'],
    correct: 0,
    explanation: 'Для учебного блока G01 нулевая подача F0 должна быть отмечена диагностикой. Не делай выводов о безопасности или пригодности программы для реального оборудования.',
  },
  {
    id: 'debug-02',
    category: 'Поиск ошибки · режимы',
    program: 'G90 G91 G01 X10 Z-5 F100',
    prompt: 'Найди конфликт модальных режимов в одной строке.',
    question: 'Что должен сообщить учебный анализатор?',
    options: ['Оба режима координат работают одновременно', 'Конфликт G90 и G91 в одном блоке', 'Это допустимый комментарий'],
    correct: 1,
    explanation: 'G90 и G91 задают разные режимы координат. В одном блоке такой конфликт должен быть показан диагностикой, а не интерпретироваться как два одновременно активных режима.',
  },

  {
    id: 'drawing-01',
    category: 'Чертёж · условные обозначения',
    program: 'Вид спереди · ⌀ · осевая линия',
    prompt: 'В учебном чертеже найди обозначение диаметра и отличи его от линейного размера.',
    question: 'Что означает символ ⌀ перед числом?',
    options: ['Диаметр', 'Радиус', 'Длину участка'],
    correct: 0,
    explanation: 'Символ ⌀ обозначает диаметр. На реальных чертежах всегда учитывают стандарт оформления, единицы и все относящиеся к размеру примечания.',
  },
  {
    id: 'measure-01',
    category: 'Измерения · инструмент',
    program: 'Учебная задача · внешний размер',
    prompt: 'Нужно определить наружный размер детали. Сравни назначение измерительных инструментов.',
    question: 'Какой инструмент обычно предназначен для точного измерения наружного размера в подходящем диапазоне?',
    options: ['Наружный микрометр', 'Угольник', 'Ключ'],
    correct: 0,
    explanation: 'Наружный микрометр предназначен для измерения наружных размеров в пределах своего диапазона. Выбор конкретного средства и методики зависит от допуска, формы детали и документации.',
  },
  {
    id: 'quality-01',
    category: 'Качество · допуск',
    program: 'Номинал 20 · допуск ±0,1',
    prompt: 'Разбери условный пример допуска как учебную задачу на чтение документации.',
    question: 'Какой интервал соответствует размеру 20 ±0,1?',
    options: ['19,9–20,1', '19,0–21,0', '20,1–20,2'],
    correct: 0,
    explanation: 'В учебном примере нижняя граница равна 19,9, верхняя — 20,1. Это только арифметическое чтение заданного допуска, а не разрешение на изготовление или приёмку детали.',
  },
  {
    id: 'fixture-01',
    category: 'Оснастка · назначение',
    program: 'Учебная схема · деталь и базирование',
    prompt: 'Сопоставь назначение оснастки с её ролью в учебной схеме.',
    question: 'Для чего в общем случае предназначена технологическая оснастка?',
    options: ['Для закрепления и базирования заготовки или детали', 'Для изменения единиц измерения', 'Для хранения учебных заметок'],
    correct: 0,
    explanation: 'Оснастка помогает базировать и закреплять объект обработки. Конкретный выбор, установка и проверка относятся к работе с документацией и под контролем квалифицированного специалиста.',
  },
]

const PRACTICE_TOTAL_TASKS = tasks.length

export default function Practice({ completed, onComplete }: { completed: string[]; onComplete: (id: string) => void }) {
  const [answer, setAnswer] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const done = new Set(completed)
  const task = tasks.find(item => !done.has(item.id))
  const taskNumber = completed.length + 1

  if (!task) return <section className="practice-panel">
    <span className="eyebrow">ПРАКТИЧЕСКИЙ ЭТАП</span>
    <h2>Все задания выполнены!</h2>
    <p>Ты разобрал все {PRACTICE_TOTAL_TASKS} учебных фрагментов: режимы, координаты и диагностические ситуации.</p>
    <div className="practice-complete">✦ Практика завершена · {PRACTICE_TOTAL_TASKS * 15} XP</div>
    <p className="practice-footer">Прогресс и баллы сохранены на устройстве. Повторное начисление за те же задания отключено.</p>
  </section>

  return <section className="practice-panel">
    <div className="practice-heading"><div><span className="eyebrow">ТРЕНИРОВКА НАВЫКОВ</span><h2>Практика G-кода</h2></div><span className="practice-score">{completed.length * 15} XP</span></div>
    <p className="practice-intro">Разбирай короткие учебные программы, определяй режимы и оси, находи ошибки. После проверки получишь объяснение.</p>
    <div className="practice-progress"><span style={{ width: (completed.length / tasks.length * 100) + '%' }} /></div>
    <div className="practice-meta"><span>{completed.length} из {tasks.length} выполнено</span><span>{task.category}</span></div>
    <div className="practice-question">
      <span className="eyebrow">ЗАДАНИЕ {taskNumber} · УЧЕБНЫЙ ФРАГМЕНТ</span>
      <p className="practice-prompt">{task.prompt}</p>
      <pre className="practice-code"><code>{task.program}</code></pre>
      <h3>{task.question}</h3>
      <div className="practice-options">{task.options.map((option, i) => <button type="button" key={option} disabled={checked} className={'practice-option ' + (answer === i ? 'selected ' : '') + (checked && i === task.correct ? 'correct ' : '') + (checked && answer === i && answer !== task.correct ? 'wrong' : '')} onClick={() => setAnswer(i)}><b>{String.fromCharCode(65 + i)}</b>{option}</button>)}</div>
      {checked && <div className={'practice-feedback ' + (answer === task.correct ? 'success' : 'retry')}><strong>{answer === task.correct ? 'Верно · +15 XP' : 'Пока неверно — изучи разбор и попробуй ещё раз.'}</strong><p>{task.explanation}</p></div>}
      <div className="practice-actions">{!checked ? <button type="button" className="practice-primary" disabled={answer === null} onClick={() => setChecked(true)}>Проверить ответ</button> : <button type="button" className="practice-primary" onClick={() => { if (answer !== task.correct) { setAnswer(null); setChecked(false); return } onComplete(task.id); setAnswer(null); setChecked(false) }}>{answer === task.correct ? 'Следующее задание' : 'Повторить ответ'}</button>}</div>
    </div>
    <div className="practice-footer">Примеры предназначены только для разбора внутри симулятора. Они не проверяют безопасность и не предназначены для запуска на реальном станке. XP начисляется один раз за каждое задание.</div>
  </section>
}
