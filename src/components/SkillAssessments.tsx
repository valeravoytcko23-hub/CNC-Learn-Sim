import { useEffect, useMemo, useState } from 'react'

type Skill = { id: string; name: string; percent: number; status: string }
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
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && Object.hasOwn(assessments, id)) : []
  } catch { return [] }
}

export default function SkillAssessments({ skills }: { skills: Skill[] }) {
  const [passed, setPassed] = useState<string[]>(readPassed)
  const [active, setActive] = useState<string | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [finished, setFinished] = useState(false)
  const questions = active ? assessments[active] : []
  const score = useMemo(() => answers.reduce((sum, answer, index) => sum + (answer === questions[index]?.correct ? 1 : 0), 0), [answers, questions])
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(passed)) } catch { /* Storage may be unavailable in private mode. */ }
  }, [passed])
  const open = (id: string) => { setActive(id); setAnswers([]); setChecked(false); setFinished(false) }
  const submit = () => {
    if (score >= 2 && active) setPassed(current => current.includes(active) ? current : [...current, active])
    setFinished(true)
  }
  return <section className="skill-assessment-panel">
    <div className="section-title"><div><span className="eyebrow">ИТОГОВАЯ ПРОВЕРКА</span><h2>Зачёт по компетенциям</h2></div><span className="skill-assessment-count">{passed.length}/4</span></div>
    <p className="skill-assessment-intro">После выполнения всех элементов направления откроется короткий контрольный тест. Для зачёта нужно правильно ответить минимум на 2 вопроса из 3. Попытки не ограничены.</p>
    <div className="skill-assessment-list">
      {skills.map(skill => {
        const ready = skill.percent === 100
        const complete = passed.includes(skill.id)
        return <div className="skill-assessment-row" key={skill.id}>
          <div><strong>{labels[skill.id] ?? skill.name}</strong><small>{complete ? 'Контроль пройден' : ready ? 'Готово к проверке' : 'Сначала заверши все элементы направления'}</small></div>
          <button type="button" disabled={!ready || complete} onClick={() => open(skill.id)}>{complete ? 'Зачтено ✓' : ready ? 'Начать проверку' : 'Закрыто'}</button>
        </div>
      })}
    </div>
    {active && <div className="skill-assessment-quiz">
      <div className="skill-assessment-quiz-head"><strong>{labels[active]}</strong><button type="button" onClick={() => setActive(null)} aria-label="Закрыть проверку">Закрыть</button></div>
      {!finished ? <>
        <span className="eyebrow">ВОПРОС {answers.length + (checked ? 0 : 1)} ИЗ 3</span>
        <h3>{questions[answers.length]?.question}</h3>
        <div className="skill-assessment-options">{questions[answers.length]?.options.map((option, index) => <button type="button" key={option} disabled={checked} className={answers[answers.length] === index ? 'selected' : ''} onClick={() => setAnswers(current => { const next = [...current]; next[answers.length] = index; return next })}>{String.fromCharCode(65 + index)} · {option}</button>)}</div>
        {checked && <p className="skill-assessment-explanation">{questions[answers.length].why}</p>}
        <button type="button" className="skill-assessment-primary" disabled={answers[answers.length] === undefined} onClick={() => {
          if (!checked) setChecked(true)
          else if (answers.length < 2) setChecked(false)
          else submit()
          if (checked && answers.length < 2) return
          if (!checked && answers.length === 2) return
        }}>{checked ? answers.length < 2 ? 'Следующий вопрос' : 'Завершить проверку' : 'Проверить ответ'}</button>
        {checked && answers.length < 2 && <button type="button" className="skill-assessment-next" onClick={() => setAnswers(current => [...current, current[current.length - 1]])} hidden />}
      </> : <div className="skill-assessment-result"><strong>{score >= 2 ? 'Зачёт получен!' : 'Пока не зачтено'}</strong><p>Правильных ответов: {score} из 3. {score >= 2 ? 'Результат сохранён на этом устройстве.' : 'Повтори материал и попробуй ещё раз.'}</p><button type="button" onClick={() => { if (score < 2) open(active); else setActive(null) }}>{score >= 2 ? 'Готово' : 'Повторить проверку'}</button></div>}
    </div>}
    <p className="skill-assessment-note">Это внутренняя учебная отметка приложения, не профессиональный сертификат и не подтверждение допуска к работе на реальном оборудовании.</p>
  </section>
}
