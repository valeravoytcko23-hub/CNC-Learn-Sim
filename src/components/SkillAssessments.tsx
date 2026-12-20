import { useEffect, useMemo, useState } from 'react'

type Skill = { id: string; name: string; percent: number; status: string; completed: number; total: number }
type Question = { question: string; options: string[]; correct: number; why: string }
const assessments: Record<string, Question[]> = {
  program: [
    { question: 'Что определяет режим G90 в учебном разборе?', options: ['Абсолютные координаты', 'Относительные координаты', 'Систему единиц'], correct: 0, why: 'G90 обозначает режим абсолютных координат в рассматриваемом учебном наборе.' },
    { question: 'Какую роль выполняет G21 в учебном наборе?', options: ['Выбирает дюймы', 'Выбирает миллиметры', 'Завершает программу'], correct: 1, why: 'G21 выбирает метрическую систему единиц.' },
    { question: 'Что должен сделать учебный анализатор при конфликтующих режимах?', options: ['Молча выбрать один', 'Показать диагностику и пояснение', 'Считать фрагмент гарантированно безопасным'], correct: 1, why: 'Анализатор должен явно сообщать о неоднозначности. Он не подтверждает пригодность программы для реального оборудования.' },
  ],
  drawing: [
    { question: 'Что означает знак ⌀ перед размером?', options: ['Диаметр', 'Радиус', 'Длину'], correct: 0, why: 'Знак ⌀ обозначает диаметр.' },
    { question: 'Что важно проверить при чтении размера на чертеже?', options: ['Только число', 'Число, единицы и относящиеся примечания', 'Цвет линии на экране'], correct: 1, why: 'Размер рассматривают вместе с единицами, допусками и примечаниями.' },
    { question: 'Если обозначение на учебной схеме неясно, как поступить?', options: ['Догадаться', 'Уточнить по легенде и документации', 'Игнорировать его'], correct: 1, why: 'Неясные обозначения нужно уточнять по легенде и утверждённой документации.' },
  ],
  measurement: [
    { question: 'Для чего предназначен наружный микрометр?', options: ['Для измерения наружных размеров в своём диапазоне', 'Для измерения температуры', 'Для проверки углов'], correct: 0, why: 'Наружный микрометр измеряет наружные размеры в пределах своего диапазона.' },
    { question: 'Какой интервал соответствует 20 ±0,1?', options: ['19,9–20,1', '19,0–21,0', '20,1–20,2'], correct: 0, why: 'Нижняя граница 19,9, верхняя — 20,1.' },
    { question: 'Что нужно учитывать при выборе средства измерения?', options: ['Только внешний вид', 'Диапазон, требуемую точность и документацию', 'Самый большой размер инструмента'], correct: 1, why: 'Средство измерения выбирают по диапазону, точности и требованиям документации.' },
  ],
  fixture: [
    { question: 'Какова общая роль технологической оснастки?', options: ['Базирование и закрепление объекта', 'Изменение единиц программы', 'Хранение чертежей'], correct: 0, why: 'Оснастка помогает базировать и закреплять объект.' },
    { question: 'Что описывает базирование?', options: ['Определённое положение объекта относительно выбранных баз', 'Цвет детали', 'Название файла'], correct: 0, why: 'Базирование задаёт положение объекта относительно выбранных баз.' },
    { question: 'Что делать, если учебная схема крепления расходится с документацией?', options: ['Следовать схеме без проверки', 'Остановиться и запросить уточнение', 'Выбрать на глаз'], correct: 1, why: 'При расхождении нельзя полагаться на условную схему: требуется уточнение по документации и у специалиста.' },
  ],
}
const labels: Record<string, string> = { program: 'Чтение программ', drawing: 'Чтение чертежей', measurement: 'Измерения и качество', fixture: 'Оснастка и базирование' }
const STORAGE_KEY = 'cnc-learn-sim.skill-assessments.v1'

function readPassed(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id in assessments))] : []
  } catch { return [] }
}

export default function SkillAssessments({ skills }: { skills: Skill[] }) {
  const [passed, setPassed] = useState<string[]>(readPassed)
  const [active, setActive] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [answers, setAnswers] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const questions = active ? assessments[active] ?? [] : []
  const score = useMemo(() => answers.reduce((sum, answer, index) => sum + (answer === questions[index]?.correct ? 1 : 0), 0), [answers, questions])
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(passed)) } catch { /* Storage may be unavailable. */ }
  }, [passed])
  const open = (id: string) => {
    setActive(id); setQuestionIndex(0); setSelected(null); setChecked(false); setAnswers([]); setFinished(false)
  }
  const close = () => { setActive(null); setFinished(false) }
  const next = () => {
    if (selected === null || !checked) return
    const nextAnswers = [...answers, selected]
    setAnswers(nextAnswers)
    if (questionIndex === questions.length - 1) {
      const result = nextAnswers.reduce((sum, answer, index) => sum + (answer === questions[index].correct ? 1 : 0), 0)
      if (result >= 2 && active) setPassed(current => current.includes(active) ? current : [...current, active])
      setFinished(true)
      return
    }
    setQuestionIndex(index => index + 1)
    setSelected(null)
    setChecked(false)
  }
  return <section className="skill-assessment-panel">
    <div className="section-title"><div><span className="eyebrow">ИТОГОВАЯ ПРОВЕРКА</span><h2>Зачёт по компетенциям</h2></div><span className="skill-assessment-count">{passed.length}/4</span></div>
    <div className="skill-assessment-summary">
      <div className="skill-assessment-summary-track"><span style={{ width: (passed.length / 4 * 100) + '%' }} /></div>
      <p>{passed.length === 4 ? 'Все четыре учебные проверки пройдены.' : `Пройдено проверок: ${passed.length} из 4. Каждый зачёт подтверждает только учебное понимание темы.`}</p>
    </div>
    <p className="skill-assessment-intro">Контроль открывается после выполнения всех уроков и практических заданий направления. Для зачёта нужно минимум 2 правильных ответа из 3. Число попыток не ограничено.</p>
    <div className="skill-assessment-list">
      {skills.map(skill => {
        const ready = skill.percent === 100
        const complete = passed.includes(skill.id)
        return <div className="skill-assessment-row" key={skill.id}>
          <div><strong>{labels[skill.id] ?? skill.name}</strong><small>{complete ? 'Контроль пройден' : ready ? 'Готово к проверке' : `Материал: ${skill.percent}% · ${skill.completed ?? 0}/${skill.total ?? 0}`}</small></div>
          <button type="button" disabled={!ready || complete} onClick={() => open(skill.id)}>{complete ? 'Зачтено ✓' : ready ? 'Начать проверку' : 'Закрыто'}</button>
        </div>
      })}
    </div>
    {active && <div className="skill-assessment-quiz">
      <div className="skill-assessment-quiz-head"><strong>{labels[active]}</strong><button type="button" onClick={close} aria-label="Закрыть проверку">Закрыть</button></div>
      {!finished ? <>
        <div className="skill-assessment-question-meta"><span className="eyebrow">ВОПРОС {questionIndex + 1} ИЗ {questions.length}</span><span>{answers.length} ответов сохранено в попытке</span></div>
        <h3>{questions[questionIndex]?.question}</h3>
        <div className="skill-assessment-options">{questions[questionIndex]?.options.map((option, index) => <button type="button" key={option} disabled={checked} className={selected === index ? 'selected' : ''} onClick={() => setSelected(index)}>{String.fromCharCode(65 + index)} · {option}</button>)}</div>
        {checked && <div className="skill-assessment-explanation"><strong>{selected === questions[questionIndex]?.correct ? 'Верно' : 'Разберём ответ'}</strong><p>{questions[questionIndex]?.why}</p></div>}
        <button type="button" className="skill-assessment-primary" disabled={selected === null} onClick={() => checked ? next() : setChecked(true)}>{checked ? questionIndex === questions.length - 1 ? 'Завершить проверку' : 'Следующий вопрос' : 'Проверить ответ'}</button>
      </> : <div className="skill-assessment-result"><strong>{answers.filter((answer, index) => answer === questions[index]?.correct).length >= 2 ? 'Зачёт получен!' : 'Пока не зачтено'}</strong><p>Правильных ответов: {answers.filter((answer, index) => answer === questions[index]?.correct).length} из 3. {answers.filter((answer, index) => answer === questions[index]?.correct).length >= 2 ? 'Результат сохранён на этом устройстве.' : 'Повтори материал и попробуй ещё раз.'}</p><button type="button" onClick={() => { const result = answers.filter((answer, index) => answer === questions[index]?.correct).length; if (result < 2 && active) open(active); else close() }}>{answers.filter((answer, index) => answer === questions[index]?.correct).length >= 2 ? 'Готово' : 'Повторить проверку'}</button></div>}
    </div>}
    <p className="skill-assessment-note">Это внутренняя учебная отметка приложения, не профессиональный сертификат и не подтверждение допуска к работе на реальном оборудовании.</p>
  </section>
}
