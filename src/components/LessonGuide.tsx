import './LessonGuide.css'

import { getLessonGuide } from '../learning/lessonGuides'

export default function LessonGuide({ lessonId }: { lessonId: string }) {
  const guide = getLessonGuide(lessonId)
  if (!guide) return null

  return <section className="lesson-guide" aria-label="Подробный учебный материал">
    <div className="lesson-guide-heading">
      <span className="eyebrow">УЧЕБНЫЙ КОНСПЕКТ</span>
      <h3>Разберём тему глубже</h3>
      <p>{guide.goal}</p>
    </div>
    <div className="lesson-guide-sections">
      {guide.sections.map((section, index) => <article className="lesson-guide-section" key={section.title}>
        <span className="lesson-guide-index">{String(index + 1).padStart(2, '0')}</span>
        <div><h4>{section.title}</h4>{section.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>
      </article>)}
    </div>
    <div className="lesson-guide-terms">
      <span className="eyebrow">КЛЮЧЕВЫЕ ПОНЯТИЯ</span>
      {guide.terms.map(item => <div className="lesson-guide-term" key={item.term}><strong>{item.term}</strong><p>{item.meaning}</p></div>)}
    </div>
    <div className="lesson-guide-pitfalls">
      <span className="eyebrow">ЧАСТЫЕ ОШИБКИ В ПОНИМАНИИ</span>
      <ul>{guide.pitfalls.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
    <div className="lesson-guide-takeaway"><span className="eyebrow">ГЛАВНЫЙ ВЫВОД</span><p>{guide.takeaway}</p></div>
    <div className="lesson-guide-reflection"><span className="eyebrow">ПОДУМАЙ САМОСТОЯТЕЛЬНО</span><p>{guide.reflection}</p></div>
    <p className="lesson-guide-disclaimer">Учебный материал объясняет принципы и терминологию. Он не является инструкцией по наладке или эксплуатации реального станка. Для практики обязательны документация оборудования, обучение и контроль преподавателя или ответственного специалиста.</p>
  </section>
}
