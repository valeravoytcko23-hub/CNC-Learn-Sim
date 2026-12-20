import { useEffect, useMemo, useState } from 'react'
import './StudyWorkspace.css'

type Project = { id: string; name: string; updatedAt: number; source: string }
const STORAGE_KEY = 'cnc-learn-sim:study-workspace:v1'
const starter = `PROJECT "Учебный проект"
PURPOSE "Изучение структуры программы"
DATUM_NOTE "Обозначение системы отсчёта"
TOOL_NOTE "Описание инструмента для учебного разбора"
MOVE_PREVIEW "Условный этап визуального сценария"
INSPECT "Проверка понимания структуры"
END_NOTE "Завершение учебного сценария"`
const allowed = new Set(['PROJECT', 'PURPOSE', 'DATUM_NOTE', 'TOOL_NOTE', 'MOVE_PREVIEW', 'INSPECT', 'END_NOTE'])
const descriptions: Record<string, string> = {
  PROJECT: 'Название учебного проекта.',
  PURPOSE: 'Цель и контекст учебного разбора.',
  DATUM_NOTE: 'Текстовое пояснение понятия системы отсчёта — без координат и команд установки.',
  TOOL_NOTE: 'Описание инструмента как учебного объекта.',
  MOVE_PREVIEW: 'Условный шаг сценария. Не задаёт координаты, траекторию или движение станка.',
  INSPECT: 'Контрольный вопрос или пункт для самостоятельной проверки.',
  END_NOTE: 'Итоговая заметка и завершение учебного сценария.',
}
function readProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [{ id: 'starter', name: 'Первый проект', updatedAt: Date.now(), source: starter }]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [{ id: 'starter', name: 'Первый проект', updatedAt: Date.now(), source: starter }]
    return parsed.filter((item): item is Project => !!item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.source === 'string').slice(0, 30)
  } catch {
    return [{ id: 'starter', name: 'Первый проект', updatedAt: Date.now(), source: starter }]
  }
}
function validate(source: string) {
  const errors: { line: number; message: string }[] = []
  const lines = source.split('\n')
  if (lines.length > 200) errors.push({ line: 201, message: 'Учебный документ ограничен 200 строками.' })
  lines.slice(0, 200).forEach((raw, index) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    const command = line.split(/\s+/, 1)[0]
    if (!allowed.has(command)) errors.push({ line: index + 1, message: 'Неизвестный учебный маркер. Используй подсказки справа.' })
    else if (!/^([A-Z_]+)(\s+"[^"\n]{0,120}")?$/.test(line)) errors.push({ line: index + 1, message: 'Ожидается маркер и короткое текстовое пояснение в кавычках.' })
  })
  return errors
}
export default function StudyWorkspace() {
  const [projects, setProjects] = useState<Project[]>(readProjects)
  const [activeId, setActiveId] = useState(() => readProjects()[0]?.id ?? 'starter')
  const active = projects.find(project => project.id === activeId) ?? projects[0]
  const [source, setSource] = useState(active?.source ?? starter)
  const [name, setName] = useState(active?.name ?? 'Первый проект')
  const [saved, setSaved] = useState(true)
  const [showHelp, setShowHelp] = useState(true)
  const errors = useMemo(() => validate(source), [source])
  const lines = source.split('\n')
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)) } catch { /* WebView storage can be unavailable. */ }
  }, [projects])
  useEffect(() => {
    if (!active) return
    setSource(active.source)
    setName(active.name)
    setSaved(true)
  }, [activeId])
  function saveProject() {
    if (!active) return
    const updated = { ...active, name: name.trim() || 'Без названия', source, updatedAt: Date.now() }
    setProjects(items => items.map(item => item.id === active.id ? updated : item))
    setSaved(true)
  }
  function createProject() {
    if (projects.length >= 30) return
    const project = { id: `study-${Date.now()}`, name: 'Новый учебный проект', updatedAt: Date.now(), source: starter }
    setProjects(items => [...items, project])
    setActiveId(project.id)
  }
  function deleteProject() {
    if (!active || projects.length <= 1) return
    const next = projects.filter(item => item.id !== active.id)
    setProjects(next)
    setActiveId(next[0].id)
  }
  return <section className="study-workspace">
    <header className="study-workspace-head">
      <div><span className="eyebrow">ИНЖЕНЕРНОЕ УЧЕБНОЕ ПРОСТРАНСТВО</span><h2>Структура программы</h2></div>
      <span className="study-local-badge">ЛОКАЛЬНЫЕ ПРОЕКТЫ</span>
    </header>
    <p className="study-workspace-lead">Отдельная среда для изучения структуры управляющих документов: заметки, учебные маркеры, проверка формата и сохранение проектов.</p>
    <div className="study-safety-note"><strong>Только учебный формат</strong><span>Это не G-code-редактор и не средство подготовки программ для оборудования. Здесь нет координатных команд, управления станком, экспорта или запуска.</span></div>
    <div className="study-project-bar">
      <label>Проект<select value={active?.id ?? ''} onChange={event => setActiveId(event.target.value)}>{projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
      <button type="button" onClick={createProject} disabled={projects.length >= 30}>＋ Новый</button>
      <button type="button" className="study-danger" onClick={deleteProject} disabled={projects.length <= 1}>Удалить</button>
    </div>
    <div className="study-name-row"><label htmlFor="study-project-name">Название проекта</label><input id="study-project-name" value={name} maxLength={48} onChange={event => {setName(event.target.value);setSaved(false)}} /></div>
    <div className="study-editor-head"><strong>Учебный документ</strong><span>{lines.length} строк · {source.length} символов</span></div>
    <div className="study-editor">
      <div className="study-line-numbers" aria-hidden="true">{lines.map((_, index) => <span key={index}>{index + 1}</span>)}</div>
      <textarea aria-label="Текст учебного документа" spellCheck={false} value={source} onChange={event => {setSource(event.target.value);setSaved(false)}} />
    </div>
    <div className="study-actions"><button type="button" onClick={saveProject}>Сохранить проект</button><span className={saved ? 'study-saved' : 'study-unsaved'}>{saved ? 'Сохранено на устройстве' : 'Есть несохранённые изменения'}</span></div>
    <section className="study-diagnostics"><div><strong>Проверка структуры</strong><span className={errors.length ? 'study-error-count' : 'study-ok-count'}>{errors.length ? `${errors.length} замеч.` : 'Формат корректен'}</span></div>
      {errors.length ? <ul>{errors.map(error => <li key={error.line}><b>Строка {error.line}</b>{error.message}</li>)}</ul> : <p>Все строки соответствуют ограниченному учебному формату. Это проверка текста, а не проверка программы для станка.</p>}
    </section>
    <div className="study-help-toggle"><strong>Словарь учебных маркеров</strong><button type="button" onClick={() => setShowHelp(value => !value)}>{showHelp ? 'Свернуть' : 'Показать'}</button></div>
    {showHelp && <div className="study-marker-grid">{Object.entries(descriptions).map(([token, description]) => <article key={token}><code>{token}</code><p>{description}</p></article>)}</div>}
    <div className="study-preview"><span className="eyebrow">СТРУКТУРА ДОКУМЕНТА</span><div className="study-preview-track">{lines.filter(line => allowed.has(line.trim().split(/\s+/, 1)[0])).map((line, index) => <span key={index} title={line.trim().split(/\s+/, 1)[0]}>{line.trim().split(/\s+/, 1)[0]}</span>)}</div><small>Схема отражает только наличие учебных разделов. Геометрическая траектория не строится.</small></div>
  </section>
}
