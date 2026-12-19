import { useState } from 'react'
import './ToolGuide.css'

const systems = [
  { id: 'holder', title: 'Державка', tag: 'Несущая часть', body: 'Корпус инструмента, который удерживает сменную пластину или режущую часть. Для идентификации важны сечение, длина, направление и система крепления.', example: 'Державка задаёт положение пластины относительно детали.' },
  { id: 'insert', title: 'Сменная пластина', tag: 'Режущая часть', body: 'Съёмный режущий элемент с определённой формой, задним углом, допуском, исполнением и размером. Геометрия пластины сама по себе не подтверждает совместимость.', example: 'Форма C и форма D отличаются геометрией вершины.' },
  { id: 'toolpost', title: 'Резцедержатель', tag: 'Узел станка', body: 'Узел суппорта, в котором закрепляют державку или резец. Тип крепления зависит от конструкции станка и используемой системы.', example: 'Резцедержатель связывает инструментальную сборку с суппортом.' },
] as const

const profiles = [
  { id: 'turn', name: 'Проходной', task: 'Наружная поверхность', description: 'Учебная категория для знакомства с наружным точением и продольным перемещением инструмента.' },
  { id: 'face', name: 'Подрезной', task: 'Торцевая поверхность', description: 'Используется как пример инструмента для обработки торца и формирования уступа.' },
  { id: 'bore', name: 'Расточной', task: 'Внутренняя поверхность', description: 'Инструментальная система для изучения обработки внутренней поверхности отверстия.' },
  { id: 'groove', name: 'Канавочный', task: 'Канавка и узкий профиль', description: 'Помогает понять назначение узкой режущей части и требования к доступу.' },
  { id: 'thread', name: 'Резьбовой', task: 'Профиль резьбы', description: 'Предназначен для формирования резьбового профиля; пластина должна соответствовать типу профиля.' },
] as const

const questions = [
  { question: 'Какая часть непосредственно является сменным режущим элементом?', options: ['Державка', 'Пластина', 'Резцедержатель'], correct: 1, explanation: 'Пластина — сменный режущий элемент. Державка удерживает её, а резцедержатель крепит инструментальную сборку на станке.' },
  { question: 'Какой тип инструмента связан с внутренней поверхностью отверстия?', options: ['Расточной', 'Подрезной', 'Канавочный'], correct: 0, explanation: 'Расточной инструмент предназначен для работы с внутренней поверхностью.' },
  { question: 'Достаточно ли одной буквы формы пластины, чтобы подтвердить совместимость с державкой?', options: ['Да', 'Нет'], correct: 1, explanation: 'Нет. Учитывают полную маркировку пластины, геометрию посадочного места и документацию изготовителей.' },
] as const

export default function ToolGuide() {
  const [active, setActive] = useState<(typeof systems)[number]['id']>('holder')
  const [profile, setProfile] = useState<(typeof profiles)[number]['id']>('turn')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const question = questions[questionIndex]
  const selected = answers[questionIndex]
  const done = Object.keys(answers).length === questions.length
  const correctCount = Object.entries(answers).filter(([index, answer]) => answer === questions[Number(index)].correct).length

  return <section className="tool-guide">
    <header className="tool-guide-heading"><span className="eyebrow">МИНИ-КУРС · ИНСТРУМЕНТАЛЬНАЯ СИСТЕМА</span><h3>Разберись, из чего состоит резец</h3><p>Не смешивай три разных элемента: они выполняют разные функции и выбираются не по одному признаку.</p></header>
    <div className="tool-system-tabs" role="tablist" aria-label="Элементы инструментальной системы">
      {systems.map(item => <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => setActive(item.id)} role="tab" aria-selected={active === item.id}>{item.title}</button>)}
    </div>
    {systems.filter(item => item.id === active).map(item => <article className="tool-system-card" key={item.id}>
      <span className="tool-guide-tag">{item.tag}</span><h4>{item.title}</h4><p>{item.body}</p><div className="tool-guide-example"><b>Запомни</b><span>{item.example}</span></div>
    </article>)}
    <div className="tool-guide-divider" />
    <div className="tool-guide-subhead"><span className="eyebrow">КЛАССИФИКАЦИЯ</span><h3>Типы токарного инструмента</h3><p>Выбери тип, чтобы увидеть его основное назначение.</p></div>
    <div className="tool-profile-list">
      {profiles.map(item => <button key={item.id} className={profile === item.id ? 'active' : ''} onClick={() => setProfile(item.id)}><strong>{item.name}</strong><small>{item.task}</small></button>)}
    </div>
    {profiles.filter(item => item.id === profile).map(item => <div className="tool-profile-detail" key={item.id}><b>{item.name} резец</b><p>{item.description}</p></div>)}
    <div className="tool-guide-divider" />
    <div className="tool-guide-subhead"><span className="eyebrow">ЗАКРЕПЛЕНИЕ</span><h3>Проверь, что запомнил</h3><p>Три коротких вопроса по инструментальной системе.</p></div>
    <div className="tool-quiz">
      <div className="tool-quiz-progress"><span>Вопрос {questionIndex + 1} из {questions.length}</span><span>{correctCount}/{questions.length} верно</span></div>
      <div className="tool-quiz-track"><span style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }} /></div>
      <h4>{question.question}</h4>
      <div className="tool-quiz-options">{question.options.map((option, index) => <button key={option} disabled={selected !== undefined} className={selected === index ? (index === question.correct ? 'correct' : 'incorrect') : selected !== undefined && index === question.correct ? 'correct' : ''} onClick={() => setAnswers(current => ({ ...current, [questionIndex]: index }))}>{option}</button>)}</div>
      {selected !== undefined && <div className="tool-quiz-feedback"><b>{selected === question.correct ? 'Верно' : 'Разберём ошибку'}</b><p>{question.explanation}</p><button onClick={() => { if (questionIndex === questions.length - 1) { setAnswers({}); setQuestionIndex(0) } else { setQuestionIndex(index => index + 1) } }}>{questionIndex === questions.length - 1 ? 'Повторить сначала' : 'Следующий вопрос'}</button></div>}
      {done && <div className="tool-quiz-complete">Все три вопроса отвечены. Верных ответов: {correctCount} из {questions.length}. Можно повторить тест для закрепления.</div>}
    </div>
    <p className="tool-guide-footnote">Это справочник для обучения терминологии. Он не подбирает реальный инструмент и не заменяет каталоги изготовителей, техническую документацию и обучение под руководством специалиста.</p>
  </section>
}
