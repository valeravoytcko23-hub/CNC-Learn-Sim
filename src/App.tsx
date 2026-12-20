import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import './App.css'
const LatheTrainer = lazy(() => import('./components/LatheTrainer'))
const MillingTrainer = lazy(() => import('./components/MillingTrainer'))
const WorkshopLab = lazy(() => import('./components/WorkshopLab'))
const Academy = lazy(() => import('./components/Academy'))
const Reference = lazy(() => import('./components/Reference'))
const SkillAssessments = lazy(() => import('./components/SkillAssessments'))
const Practice = lazy(() => import('./components/Practice'))
import { getLearningStats, VALID_LESSON_IDS, VALID_PRACTICE_IDS } from './learning/stats'
import { getNextLearningStep } from './learning/route'

type Tab = 'home' | 'academy' | 'workshop' | 'reference' | 'profile'
type Machine = 'lathe' | 'mill'
type WorkshopView = 'trainer' | 'lab'

const courses = [
  { icon: '🎛️', title: 'Оператор-наладчик ЧПУ', subtitle: 'Роль специалиста, документация и логика подготовки', lessons: '2 коротких урока' },
  { icon: '⚙️', title: 'Токарная обработка', subtitle: 'Станок, резцы, заготовки и операции', lessons: '2 коротких урока' },
  { icon: '🗜️', title: 'Заготовки и оснастка', subtitle: 'Базирование, закрепление и назначение оснастки', lessons: '2 коротких урока' },
  { icon: '📐', title: 'Чертежи и измерения', subtitle: 'Размеры, допуски и измерительный инструмент', lessons: '2 коротких урока' },
  { icon: '💻', title: 'G-код и M-код', subtitle: 'Основы программирования станков', lessons: '2 коротких урока' },
  { icon: '📏', title: 'Контроль качества', subtitle: 'Допуски, измерения и анализ отклонений', lessons: '2 коротких урока' },
  { icon: '🦺', title: 'Безопасность и рабочее место', subtitle: 'Защита, инструкции и безопасное мышление', lessons: '2 коротких урока' },
  { icon: '🏭', title: 'Введение в ЧПУ', subtitle: 'Устройство станков и основы профессии', lessons: '2 коротких урока' },
  { icon: '🧠', title: 'Технология обработки', subtitle: 'Материалы и технологические процессы', lessons: '2 коротких урока' },
  { icon: '🔩', title: 'Фрезерная обработка', subtitle: 'Оси, инструменты и фрезерные операции', lessons: '2 коротких урока' },
]

const LEARNING_ROUTE = [
  { id: 'setup-1', title: 'Что проверяет наладчик', course: 'Оператор-наладчик ЧПУ', icon: '🎛️' },
  { id: 'setup-2', title: 'Проверка управляющей программы', course: 'Оператор-наладчик ЧПУ', icon: '🎛️' },
  { id: 'turn-1', title: 'Оси токарного станка', course: 'Токарная обработка', icon: '⚙️' },
  { id: 'turn-2', title: 'Назначение резца', course: 'Токарная обработка', icon: '⚙️' },
  { id: 'fixture-1', title: 'Зачем нужна оснастка', course: 'Заготовки и оснастка', icon: '🗜️' },
  { id: 'fixture-2', title: 'Базирование и закрепление', course: 'Заготовки и оснастка', icon: '🗜️' },
  { id: 'draw-1', title: 'Размер и допуск', course: 'Чертежи и измерения', icon: '📐' },
  { id: 'draw-2', title: 'Измерительный инструмент', course: 'Чертежи и измерения', icon: '📐' },
  { id: 'gcode-1', title: 'Подготовительные команды', course: 'G-код и M-код', icon: '💻' },
  { id: 'gcode-2', title: 'Абсолютные и относительные координаты', course: 'G-код и M-код', icon: '💻' },
  { id: 'quality-1', title: 'Контроль размера', course: 'Контроль качества', icon: '📏' },
  { id: 'quality-2', title: 'Если размер вне допуска', course: 'Контроль качества', icon: '📏' },
  { id: 'safe-1', title: 'Безопасность — часть профессии', course: 'Безопасность и рабочее место', icon: '🦺' },
  { id: 'safe-2', title: 'Порядок перед началом задания', course: 'Безопасность и рабочее место', icon: '🦺' },
  { id: 'intro-1', title: 'Что такое ЧПУ', course: 'Введение в ЧПУ', icon: '🏭' },
  { id: 'intro-2', title: 'Основные узлы станка', course: 'Введение в ЧПУ', icon: '🏭' },
  { id: 'tech-1', title: 'Материалы заготовок', course: 'Технология обработки', icon: '🧠' },
  { id: 'tech-2', title: 'Технологический процесс', course: 'Технология обработки', icon: '🧠' },
  { id: 'mill-1', title: 'Оси фрезерного станка', course: 'Фрезерная обработка', icon: '🔩' },
  { id: 'mill-2', title: 'Фреза и заготовка', course: 'Фрезерная обработка', icon: '🔩' },
]

function App() {
  const [completedPractice, setCompletedPractice] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem('cnc-learn-sim:completed-practice') ?? '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [] } catch { return [] }
  })
  useEffect(() => { try { localStorage.setItem('cnc-learn-sim:completed-practice', JSON.stringify(completedPractice)) } catch { /* Storage may be unavailable. */ } }, [completedPractice])
  const completePractice = (id: string) => setCompletedPractice(items => items.includes(id) ? items : [...items, id])
  const [completedModules, setCompletedModules] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem('cnc-learn-sim:completed-modules') ?? '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [] } catch { return [] }
  })
  useEffect(() => { try { localStorage.setItem('cnc-learn-sim:completed-modules', JSON.stringify(completedModules)) } catch { /* Storage may be unavailable. */ } }, [completedModules])
  const completeModule = (id: string) => setCompletedModules(items => items.includes(id) ? items : [...items, id])
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem('cnc-learn-sim:completed-lessons') ?? '[]'); return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [] } catch { return [] }
  })
  useEffect(() => { try { localStorage.setItem('cnc-learn-sim:completed-lessons', JSON.stringify(completedLessons)) } catch { /* Storage may be unavailable. */ } }, [completedLessons])
  const completeLesson = (id: string) => setCompletedLessons(items => items.includes(id) ? items : [...items, id])
  const learningStats = getLearningStats(completedLessons, completedPractice)
  const progressPercent = learningStats.progressPercent
  const nextStep = getNextLearningStep(LEARNING_ROUTE, learningStats.completedLessons, completedModules)
  const nextLesson = nextStep?.item ?? null
  const routeCompleted = learningStats.completedLessons.filter(id => LEARNING_ROUTE.some(item => item.id === id)).length
  const [tab, setTab] = useState<Tab>(() => {
    try {
      const saved = localStorage.getItem('cnc-learn-sim:tab')
      return saved && ['home', 'academy', 'workshop', 'reference', 'profile'].includes(saved)
        ? saved as Tab
        : 'home'
    } catch {
      return 'home'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:tab', tab)
    } catch {
      // Storage may be unavailable in restricted WebView contexts.
    }
  }, [tab])

  const [workshopView, setWorkshopView] = useState<WorkshopView>('trainer')
  const [machine, setMachine] = useState<Machine>(() => {
    try {
      return localStorage.getItem('cnc-learn-sim:machine') === 'mill' ? 'mill' : 'lathe'
    } catch {
      return 'lathe'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('cnc-learn-sim:machine', machine)
    } catch {
      // Keep navigation usable when storage is unavailable.
    }
  }, [machine])


  const [nestedViewOpen, setNestedViewOpen] = useState(false)
  const [academyBackRequest, setAcademyBackRequest] = useState(0)
  const navigationRef = useRef({ tab, workshopView, nestedViewOpen })

  useEffect(() => {
    navigationRef.current = { tab, workshopView, nestedViewOpen }
  }, [tab, workshopView, nestedViewOpen])

  // Keep one native listener for the app lifetime; read the latest React navigation state via ref.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let active = true
    let removeListener: (() => void) | undefined

    void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      const navigation = navigationRef.current
      if ((navigation.tab === 'academy' || (navigation.tab === 'workshop' && navigation.workshopView === 'lab')) && navigation.nestedViewOpen) {
        setAcademyBackRequest(value => value + 1)
      } else if (navigation.tab !== 'home') {
        setTab('home')
      } else if (!canGoBack) {
        void CapacitorApp.exitApp()
      }
    }).then(listener => {
      if (active) {
        removeListener = () => { void listener.remove() }
      } else {
        void listener.remove()
      }
    })

    return () => {
      active = false
      removeListener?.()
    }
  }, [])

  const titles: Record<Tab, string> = {
    home: 'Главная',
    academy: 'Академия',
    workshop: 'Мастерская',
    reference: 'Справочник',
    profile: 'Мой профиль',
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">C<span>NC</span></div>
          <div>
            <div className="brand-name">CNC LEARN <span>SIM</span></div>
            <div className="brand-caption">PERSONAL CNC ACADEMY</div>
          </div>
        </div>
        <button type="button" className="avatar" onClick={() => setTab('profile')}>У</button>
      </header>

      <div className="page-heading">
        <div className="eyebrow">ОБУЧЕНИЕ И СИМУЛЯЦИЯ</div>
        <h1>{titles[tab]}</h1>
      </div>

      {tab === 'home' && (
        <>
          <section className="welcome-panel">
            <div className="welcome-content">
              <div className="status-label">● ТВОЯ МАСТЕРСКАЯ</div>
              <h2>От новичка<br />до мастера ЧПУ.</h2>
              <p>Изучай технологию, осваивай G-код и тренируйся на виртуальных станках.</p>
              <button type="button" className="primary-button" onClick={() => setTab('academy')}>
                Начать обучение →
              </button>
            </div>
            <div className="machine-art">
              <div className="machine-glow" />
              <div className="machine-body">
                <div className="machine-screen">CNC</div>
                <div className="machine-door">
                  <div className="machine-window">
                    <div className="workpiece" />
                  </div>
                </div>
                <div className="machine-base" />
              </div>
              <div className="machine-caption">VIRTUAL MACHINE / 001</div>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <strong>{learningStats.completedItems}/{learningStats.totalItems}</strong>
              <span>Учебных этапов</span>
            </div>
            <div className="stat-card">
              <strong>{progressPercent}%</strong>
              <span>Общий прогресс</span>
            </div>
            <div className="stat-card">
              <strong>{learningStats.achievements}/4</strong>
              <span>Достижений</span>
            </div>
          </section>

          <section className="learning-route-card" aria-label="Персональный учебный маршрут">
            <div className="learning-route-top"><span className="eyebrow">ТВОЙ УЧЕБНЫЙ МАРШРУТ</span><span>{routeCompleted}/{LEARNING_ROUTE.length} уроков · {completedModules.length}/10 контрольных</span></div>
            <div className="learning-route-progress"><span style={{ width: `${routeCompleted / LEARNING_ROUTE.length * 100}%` }} /></div>
            {nextLesson ? <><div className="learning-route-next"><span className="learning-route-icon">{nextLesson.icon}</span><div><small>{nextStep?.type === 'checkpoint' ? 'КОНТРОЛЬНЫЙ ЗАЧЁТ · ' : 'СЛЕДУЮЩИЙ УРОК · '}{nextLesson.course}</small><strong>{nextLesson.title}</strong><p>{nextStep?.type === 'checkpoint' ? 'Все уроки модуля завершены. Сдай контрольную проверку, чтобы открыть следующий этап.' : 'Последовательный путь от базовой роли оператора-наладчика к токарной обработке и следующим дисциплинам.'}</p></div></div><button type="button" className="learning-route-button" onClick={() => setTab('academy')}>{nextStep?.type === 'checkpoint' ? 'Открыть контрольный зачёт' : 'Продолжить обучение'} <span>→</span></button></> : <><div className="learning-route-next"><span className="learning-route-icon">🏆</span><div><small>ОСНОВНОЙ МАРШРУТ ПРОЙДЕН</small><strong>Базовая программа завершена</strong><p>Можно повторить уроки и продолжить учебную практику.</p></div></div><button type="button" className="learning-route-button" onClick={() => setTab('academy')}>Открыть академию <span>→</span></button></>}
          </section>

          <section className="section-block">
            <div className="section-title">
              <div>
                <span className="eyebrow">ПРАКТИКА</span>
                <h2>Виртуальная мастерская</h2>
              </div>
              <span className="soon-tag">ТРЕНАЖЁР ДОСТУПЕН</span>
            </div>
            <div className="workshop-grid">
              <button type="button" className="workshop-card lathe" onClick={() => { setMachine('lathe'); setTab('workshop') }}>
                <span className="workshop-icon">◉</span>
                <span className="workshop-type">ВТОРОЙ ЭТАП ОБУЧЕНИЯ</span>
                <strong>Токарный станок</strong>
                <span className="workshop-description">После базы оператора-наладчика</span>
                <span className="card-arrow">↗</span>
              </button>
              <button type="button" className="workshop-card mill" onClick={() => { setMachine('mill'); setTab('workshop') }}>
                <span className="workshop-icon">✥</span>
                <span className="workshop-type">СЛЕДУЮЩИЕ ЭТАПЫ</span>
                <strong>Фрезерный станок</strong>
                <span className="workshop-description">Оси X / Y / Z · Фрезы</span>
                <span className="card-arrow">↗</span>
              </button>
            </div>
          </section>

          <section className="section-block">
            <div className="section-title">
              <div>
                <span className="eyebrow">ТВОЙ ПУТЬ</span>
                <h2>Программа обучения</h2>
              </div>
              <button type="button" className="text-button" onClick={() => setTab('academy')}>Все курсы →</button>
            </div>
            <div className="course-preview">
              {courses.slice(0, 3).map((course, index) => (
                <button type="button" className="course-row" key={course.title} onClick={() => setTab('academy')}>
                  <span className="course-number">0{index + 1}</span>
                  <span className="course-icon">{course.icon}</span>
                  <span className="course-info">
                    <strong>{course.title}</strong>
                    <small>{LEARNING_ROUTE.filter(item => item.course === course.title).filter(item => learningStats.completedLessons.includes(item.id)).length}/{LEARNING_ROUTE.filter(item => item.course === course.title).length} уроков пройдено</small>
                  </span>
                  <span className="row-arrow">→</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {tab === 'academy' && (
        <section className="section-block page-content">
          <Suspense fallback={<div className="trainer-loading" role="status">Загружаем учебную программу…</div>}>
            <Academy completed={learningStats.completedLessons} completedModules={completedModules} onCompleteModule={completeModule} onComplete={completeLesson} focusLessonId={nextStep?.type === 'lesson' ? nextLesson?.id : undefined} focusCheckpointModuleId={nextStep?.type === 'checkpoint' ? nextStep.moduleId : undefined} backRequest={academyBackRequest} onInternalNavigationChange={setNestedViewOpen} onOpenTrainer={(nextMachine) => { setMachine(nextMachine); setWorkshopView('trainer'); setTab('workshop') }} />
            <Practice completed={learningStats.completedPractice} onComplete={completePractice} />
          </Suspense>
        </section>
      )}

      {tab === 'workshop' && (
        <section className="section-block page-content">
          <div className="workshop-mode-switcher" role="group" aria-label="Раздел мастерской">
            <button type="button" aria-pressed={workshopView === 'trainer' && machine === 'lathe'} className={workshopView === 'trainer' && machine === 'lathe' ? 'active' : ''} onClick={() => { setWorkshopView('trainer'); setMachine('lathe') }}>Токарный тренажёр</button>
            <button type="button" aria-pressed={workshopView === 'trainer' && machine === 'mill'} className={workshopView === 'trainer' && machine === 'mill' ? 'active' : ''} onClick={() => { setWorkshopView('trainer'); setMachine('mill') }}>Фрезерный</button>
            <button type="button" aria-pressed={workshopView === 'lab'} className={workshopView === 'lab' ? 'active' : ''} onClick={() => setWorkshopView('lab')}>3D-конструктор</button>
          </div>
          <Suspense fallback={<div className="trainer-loading" role="status">Загружаем 3D-пространство…</div>}>
            {workshopView === 'lab' ? <WorkshopLab backRequest={academyBackRequest} onInternalNavigationChange={setNestedViewOpen} /> : machine === 'lathe' ? <LatheTrainer /> : <MillingTrainer />}
          </Suspense>
        </section>
      )}

      {tab === 'reference' && (
        <section className="section-block page-content">
          <Suspense fallback={<div className="trainer-loading" role="status">Открываем справочник…</div>}><Reference onOpenTrainer={() => { setMachine('lathe'); setTab('workshop') }} /></Suspense>
        </section>
      )}

      {tab === 'profile' && (
        <section className="section-block page-content">
          <div className="profile-card">
            <div className="profile-avatar">У</div>
            <span className="eyebrow">УЧЕНИК CNC LEARN SIM</span>
            <h2>Мой профиль</h2>
            <p>Начало профессионального пути.</p>
          </div>
          <div className="stats-grid profile-stats">
            <div className="stat-card"><strong>{learningStats.lessonCount}/{VALID_LESSON_IDS.length}</strong><span>Уроки</span></div>
            <div className="stat-card"><strong>{learningStats.practiceCount}/{VALID_PRACTICE_IDS.length}</strong><span>Практика</span></div>
            <div className="stat-card"><strong>{progressPercent}%</strong><span>Общий прогресс</span></div>
            <div className="stat-card"><strong>{learningStats.xp}</strong><span>Всего XP</span></div>
          </div>
          <div className="level-card">
            <div className="level-card-top"><div><span className="eyebrow">ТВОЙ УРОВЕНЬ</span><h3>{learningStats.level}</h3></div><strong>{learningStats.xp} XP</strong></div>
            <div className="level-progress"><span style={{ width: `${learningStats.levelProgress}%` }} /></div>
            <div className="level-caption">{learningStats.levelDescription}</div>
            <div className="level-caption">{learningStats.nextLevel ? `${learningStats.xpToNextLevel} XP до уровня «${learningStats.nextLevel}»` : 'Максимальный уровень достигнут'}</div>
          </div>
          <section className="skill-progress-panel">
            <div className="section-title"><div><span className="eyebrow">КАРТА КОМПЕТЕНЦИЙ</span><h2>Освоение навыков</h2></div></div>
            <div className="skill-progress-grid">{learningStats.skillProgress.map(skill => <div className="skill-progress-card" key={skill.id}><div><strong>{skill.name}</strong><span>{skill.completed}/{skill.total}</span></div><div className="academy-progress-track"><span style={{width:`${skill.percent}%`}}/></div><div className="skill-progress-meta"><small>{skill.percent}% · {skill.status}</small><p>{skill.description}</p><small className="skill-progress-criteria">{skill.criteria}</small></div></div>)}</div>
          </section>
          <Suspense fallback={<div className="trainer-loading">Подготовка контрольных проверок…</div>}>
            <SkillAssessments skills={learningStats.skillProgress} />
          </Suspense>
          <div className="profile-achievements">
            <div className={learningStats.lessonCount >= 1 ? 'achievement-card' : 'achievement-card locked'}><span className="achievement-icon">📘</span><span><strong>Первый урок</strong><small>Пройди любой урок</small></span></div>
            <div className={learningStats.lessonCount >= VALID_LESSON_IDS.length ? 'achievement-card' : 'achievement-card locked'}><span className="achievement-icon">🎓</span><span><strong>Выпускник</strong><small>Заверши академию</small></span></div>
            <div className={learningStats.practiceCount >= 1 ? 'achievement-card' : 'achievement-card locked'}><span className="achievement-icon">🧩</span><span><strong>Первая практика</strong><small>Реши задание</small></span></div>
            <div className={learningStats.practiceCount >= VALID_PRACTICE_IDS.length ? 'achievement-card' : 'achievement-card locked'}><span className="achievement-icon">🏆</span><span><strong>Практик</strong><small>Выполни все задания</small></span></div>
          </div>
          <div className="notice-card">
            <span>✦</span>
            <p>Выбранная вкладка и программа тренажёра сохраняются на устройстве автоматически.</p>
          </div>
        </section>
      )}

      <footer className="app-footer">
        <span>CNC LEARN SIM</span>
        <span>ОБУЧАЮЩИЙ СИМУЛЯТОР · VERSION 0.3.0-BETA.1</span>
      </footer>

      <nav className="bottom-nav" aria-label="Основная навигация">
        {([
          ['home', '⌂', 'Главная'],
          ['academy', '▤', 'Академия'],
          ['workshop', '⚙', 'Станки'],
          ['reference', '⌕', 'Справочник'],
          ['profile', '○', 'Профиль'],
        ] as [Tab, string, string][]).map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? 'page' : undefined}
            className={`nav-item ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <span className="nav-icon">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </main>
  )
}

export default App
