import { useState } from 'react'

type Task = { id: string; category: string; question: string; options: string[]; correct: number; explanation: string }

const tasks: Task[] = [
  { id: 'read-01', category: 'Чтение G-кода', question: 'Какое движение обозначает G00 в учебном наборе?', options: ['Быстрое позиционирование', 'Линейное движение с подачей', 'Конец программы'], correct: 0, explanation: 'G00 используется для быстрого позиционирования.' },
  { id: 'read-02', category: 'Чтение G-кода', question: 'Что задаёт команда G01 в поддерживаемом парсере?', options: ['Смену инструмента', 'Линейное движение с подачей', 'Выбор плоскости'], correct: 1, explanation: 'G01 — линейное движение с заданной подачей F.' },
  { id: 'read-03', category: 'Режимы координат', question: 'Что обычно включает G90?', options: ['Относительные координаты', 'Абсолютные координаты', 'Останов подачи'], correct: 1, explanation: 'G90 включает абсолютное задание координат относительно выбранного нуля.' },
  { id: 'read-04', category: 'Режимы координат', question: 'Что обычно включает G91?', options: ['Приращения от текущего положения', 'Блокировку осей', 'Дюймовую систему'], correct: 0, explanation: 'G91 означает относительное задание перемещений.' },
  { id: 'axis-01', category: 'Координаты', question: 'Какие оси входят в базовую токарную систему тренажёра?', options: ['X и Y', 'X и Z', 'Y и Z'], correct: 1, explanation: 'В базовой токарной модели используются оси X и Z.' },
  { id: 'axis-02', category: 'Координаты', question: 'Какие оси используются в трёхосевой фрезерной модели?', options: ['X, Y и Z', 'Только X и Z', 'A, B и C'], correct: 0, explanation: 'Трёхосевая фрезерная модель использует X, Y и Z.' },
  { id: 'debug-01', category: 'Поиск ошибок', question: 'В учебной строке указано F0. Что должен заметить проверяющий?', options: ['Нулевая подача требует проверки', 'Это всегда конец программы', 'Это комментарий'], correct: 0, explanation: 'Нулевая подача для учебного блока G01 должна быть отмечена диагностикой.' },
  { id: 'debug-02', category: 'Поиск ошибок', question: 'В одном блоке указаны одновременно G90 и G91. Что это?', options: ['Два активных режима сразу', 'Конфликт режимов', 'Комментарий'], correct: 1, explanation: 'Это взаимоисключающие режимы задания координат; парсер должен сообщить о конфликте.' },
]

export const PRACTICE_TOTAL_TASKS = tasks.length

export default function Practice({ completed, onComplete }: { completed: string[]; onComplete: (id: string) => void }) {
  const [answer, setAnswer] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const done = new Set(completed)
  const task = tasks.find(item => !done.has(item.id))

  if (!task) return <section className="practice-panel">
    <span className="eyebrow">ПРАКТИЧЕСКИЙ ЭТАП</span>
    <h2>Все задания выполнены!</h2>
    <p>Ты прошёл все {PRACTICE_TOTAL_TASKS} учебных заданий. Результат сохранён на устройстве.</p>
    <div className="practice-complete">✦ Практика завершена · {PRACTICE_TOTAL_TASKS * 15} баллов</div>
  </section>

  return <section className="practice-panel">
    <div className="practice-heading"><div><span className="eyebrow">ТРЕНИРОВКА НАВЫКОВ</span><h2>Практические задания</h2></div><span className="practice-score">{completed.length * 15} XP</span></div>
    <p className="practice-intro">Закрепи теорию: прочитай команды, определи координатные оси и найди логические ошибки в учебных строках.</p>
    <div className="practice-progress"><span style={{ width: (completed.length / tasks.length * 100) + '%' }} /></div>
    <div className="practice-meta"><span>{completed.length} из {tasks.length} выполнено</span><span>{task.category}</span></div>
    <div className="practice-question"><span className="eyebrow">ЗАДАНИЕ {completed.length + 1}</span><h3>{task.question}</h3>
      <div className="practice-options">{task.options.map((option, i) => <button key={option} disabled={checked} className={'practice-option ' + (answer === i ? 'selected ' : '') + (checked && i === task.correct ? 'correct ' : '') + (checked && answer === i && answer !== task.correct ? 'wrong' : '')} onClick={() => setAnswer(i)}><b>{String.fromCharCode(65 + i)}</b>{option}</button>)}</div>
      {checked && <div className={'practice-feedback ' + (answer === task.correct ? 'success' : 'retry')}><strong>{answer === task.correct ? 'Верно · +15 XP' : 'Не совсем. Попробуй ещё раз.'}</strong><p>{task.explanation}</p></div>}
      <div className="practice-actions">{!checked ? <button className="practice-primary" disabled={answer === null} onClick={() => setChecked(true)}>Проверить</button> : <button className="practice-primary" onClick={() => { if (answer !== task.correct) { setAnswer(null); setChecked(false); return } onComplete(task.id); setAnswer(null); setChecked(false) }}>{answer === task.correct ? 'Следующее задание' : 'Повторить ответ'}</button>}</div>
    </div>
    <div className="practice-footer">Баллы начисляются один раз за каждое правильно выполненное задание.</div>
  </section>
}
