import { useEffect, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import './App.css'
import LatheTrainer from './components/LatheTrainer'
import MillingTrainer from './components/MillingTrainer'

type Tab = 'home' | 'academy' | 'workshop' | 'reference' | 'profile'
type Machine = 'lathe' | 'mill'

const courses = [
  { icon: '🏭', title: 'Введение в ЧПУ', subtitle: 'Устройство станков и основы профессии', lessons: '8 уроков' },
  { icon: '⚙️', title: 'Токарная обработка', subtitle: 'Станок, резцы, заготовки и операции', lessons: '16 уроков' },
  { icon: '📐', title: 'Чертежи и измерения', subtitle: 'Размеры, допуски и измерительный инструмент', lessons: '12 уроков' },
  { icon: '💻', title: 'G-код и M-код', subtitle: 'Основы программирования станков', lessons: '14 уроков' },
  { icon: '🔩', title: 'Фрезерная обработка', subtitle: 'Оси, инструменты и фрезерные операции', lessons: '16 уроков' },
  { icon: '🧠', title: 'Технология обработки', subtitle: 'Материалы и технологические процессы', lessons: '10 уроков' },
]

const references = [
  { icon: 'G', title: 'G-коды', description: 'Подготовительные команды' },
  { icon: 'M', title: 'M-коды', description: 'Вспомогательные команды' },
  { icon: '⚒', title: 'Инструменты', description: 'Резцы, пластины и державки' },
  { icon: '📏', title: 'Измерения', description: 'Штангенциркули и микрометры' },
  { icon: '🧱', title: 'Материалы', description: 'Стали, алюминий и сплавы' },
  { icon: '📋', title: 'Термины', description: 'Словарь оператора ЧПУ' },
]

function App() {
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


  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    let active = true
    let removeListener: (() => void) | undefined

    void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (tab !== 'home') {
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
  }, [tab])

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
        <button className="avatar" onClick={() => setTab('profile')}>У</button>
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
              <button className="primary-button" onClick={() => setTab('academy')}>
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
              <strong>0</strong>
              <span>Уроков пройдено</span>
            </div>
            <div className="stat-card">
              <strong>0%</strong>
              <span>Общий прогресс</span>
            </div>
            <div className="stat-card">
              <strong>0</strong>
              <span>Достижений</span>
            </div>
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
              <button className="workshop-card lathe" onClick={() => { setMachine('lathe'); setTab('workshop') }}>
                <span className="workshop-icon">◉</span>
                <span className="workshop-type">ПЕРВЫЙ ПРИОРИТЕТ</span>
                <strong>Токарный станок</strong>
                <span className="workshop-description">Оси X / Z · Токарный инструмент</span>
                <span className="card-arrow">↗</span>
              </button>
              <button className="workshop-card mill" onClick={() => { setMachine('mill'); setTab('workshop') }}>
                <span className="workshop-icon">✥</span>
                <span className="workshop-type">ВТОРОЕ НАПРАВЛЕНИЕ</span>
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
              <button className="text-button" onClick={() => setTab('academy')}>Все курсы →</button>
            </div>
            <div className="course-preview">
              {courses.slice(0, 3).map((course, index) => (
                <button className="course-row" key={course.title} onClick={() => setTab('academy')}>
                  <span className="course-number">0{index + 1}</span>
                  <span className="course-icon">{course.icon}</span>
                  <span className="course-info">
                    <strong>{course.title}</strong>
                    <small>{course.lessons} · Не начато</small>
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
          <div className="intro-card">
            <span className="eyebrow">ОТ НУЛЯ ДО ПРОДВИНУТОГО УРОВНЯ</span>
            <h2>Твоя программа подготовки</h2>
            <p>Изучай теорию, выполняй задания и закрепляй знания практикой.</p>
          </div>
          <div className="course-list">
            {courses.map((course, index) => (
              <article className="academy-course" key={course.title}>
                <span className="course-icon large">{course.icon}</span>
                <div className="academy-course-info">
                  <span className="eyebrow">МОДУЛЬ {String(index + 1).padStart(2, '0')}</span>
                  <h3>{course.title}</h3>
                  <p>{course.subtitle}</p>
                  <div className="course-meta">{course.lessons} · Пока не начат</div>
                </div>
                <span className="locked-arrow">→</span>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'workshop' && (
        <section className="section-block page-content">
          <div className="machine-switcher" role="group" aria-label="Выбор типа станка">
            <button className={machine === 'lathe' ? 'active' : ''} onClick={() => setMachine('lathe')}>Токарный</button>
            <button className={machine === 'mill' ? 'active' : ''} onClick={() => setMachine('mill')}>Фрезерный</button>
          </div>
          {machine === 'lathe' ? <LatheTrainer /> : <MillingTrainer />}
        </section>
      )}

      {tab === 'reference' && (
        <section className="section-block page-content">
          <div className="intro-card">
            <span className="eyebrow">ТЕХНИЧЕСКАЯ БАЗА</span>
            <h2>Справочник оператора</h2>
            <p>Основные понятия, команды и инструменты для учёбы и практики.</p>
          </div>
          <div className="reference-grid">
            {references.map(item => (
              <article className="reference-card" key={item.title}>
                <span className="reference-icon">{item.icon}</span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </article>
            ))}
          </div>
          <div className="notice-card">
            <span>ⓘ</span>
            <p>Команды отличаются в Fanuc, Siemens и других системах ЧПУ. В справочнике будем указывать систему управления для каждого примера.</p>
          </div>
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
            <div className="stat-card"><strong>0</strong><span>Уроков</span></div>
            <div className="stat-card"><strong>0%</strong><span>Прогресс</span></div>
            <div className="stat-card"><strong>0</strong><span>Баллов</span></div>
          </div>
          <div className="notice-card">
            <span>✦</span>
            <p>Выбранная вкладка и программа тренажёра сохраняются на устройстве автоматически.</p>
          </div>
        </section>
      )}

      <footer className="app-footer">
        <span>CNC LEARN SIM</span>
        <span>ОБУЧАЮЩИЙ СИМУЛЯТОР · VERSION 0.2</span>
      </footer>

      <nav className="bottom-nav">
        {([
          ['home', '⌂', 'Главная'],
          ['academy', '▤', 'Академия'],
          ['workshop', '⚙', 'Станки'],
          ['reference', '⌕', 'Справочник'],
          ['profile', '○', 'Профиль'],
        ] as [Tab, string, string][]).map(([id, icon, label]) => (
          <button
            key={id}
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
