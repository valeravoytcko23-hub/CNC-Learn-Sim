import { useEffect, useMemo, useRef, useState } from 'react'
import './StudyWorkspace.css'
import {
  createStudyProject,
  getStudyCursorPosition,
  parseStudyProjects,
  STUDY_MARKERS,
  STUDY_STORAGE_KEY,
  STUDY_STARTER,
  validateStudyDocument,
  type StudyProject,
} from '../learning/studyWorkspace'

const descriptions: Record<string, string> = {
  PROJECT: 'Название учебного проекта.',
  PURPOSE: 'Цель и контекст учебного разбора.',
  DATUM_NOTE: 'Текстовое пояснение понятия системы отсчёта.',
  TOOL_NOTE: 'Описание инструмента как учебного объекта.',
  MOVE_PREVIEW: 'Условный этап сценария без координат и движения станка.',
  INSPECT: 'Контрольный вопрос или пункт самостоятельной проверки.',
  END_NOTE: 'Итоговая заметка и завершение учебного сценария.',
}
const markerExamples: Record<string, string> = {
  PROJECT: 'Название проекта', PURPOSE: 'Цель изучения', DATUM_NOTE: 'Пояснение системы отсчёта',
  TOOL_NOTE: 'Описание учебного инструмента', MOVE_PREVIEW: 'Условный этап визуального сценария',
  INSPECT: 'Что нужно проверить в теории?', END_NOTE: 'Краткий итог занятия',
}
function loadProjects(): StudyProject[] {
  try { return parseStudyProjects(localStorage.getItem(STUDY_STORAGE_KEY)) }
  catch { return parseStudyProjects(null) }
}
export default function StudyWorkspace() {
  const [projects, setProjects] = useState<StudyProject[]>(loadProjects)
  const [activeId, setActiveId] = useState(() => loadProjects()[0]?.id ?? 'starter')
  const [storageStatus, setStorageStatus] = useState<'saved' | 'pending' | 'unavailable'>('saved')
  const [showHelp, setShowHelp] = useState(true)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [cursor, setCursor] = useState({ line: 1, column: 1 })
  const [selectedMarker, setSelectedMarker] = useState<string>(STUDY_MARKERS[0])
  const active = projects.find(project => project.id === activeId) ?? projects[0]
  const errors = useMemo(() => validateStudyDocument(active?.source ?? STUDY_STARTER), [active?.source])
  const source = active?.source ?? STUDY_STARTER
  const lines = source.split('\n')
  function syncCursor(position = editorRef.current?.selectionStart ?? 0) {
    setCursor(getStudyCursorPosition(source, position))
  }
  function focusLine(line: number) {
    const editor = editorRef.current
    if (!editor) return
    const position = lines.slice(0, Math.max(0, line - 1)).reduce((total, item) => total + item.length + 1, 0)
    editor.focus()
    editor.setSelectionRange(position, position)
    setCursor(getStudyCursorPosition(source, position))
  }
  function handleEditorKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      saveNow()
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const editor = event.currentTarget
      const start = editor.selectionStart
      const end = editor.selectionEnd
      const next = source.slice(0, start) + '  ' + source.slice(end)
      if (next.length > 12000) return
      updateActive({ source: next })
      requestAnimationFrame(() => {
        editor.focus()
        editor.setSelectionRange(start + 2, start + 2)
        setCursor(getStudyCursorPosition(next, start + 2))
      })
    }
  }
  useEffect(() => {
    if (storageStatus !== 'pending') return
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(projects))
        setStorageStatus('saved')
      } catch {
        setStorageStatus('unavailable')
      }
    }, 350)
    return () => window.clearTimeout(timeout)
  }, [projects, storageStatus])
  function updateActive(patch: Partial<Pick<StudyProject, 'name' | 'source'>>) {
    if (!active) return
    setProjects(items => items.map(project => project.id === active.id
      ? { ...project, ...patch, updatedAt: Date.now() }
      : project))
    setStorageStatus('pending')
  }
  function createProject() {
    const project = createStudyProject(projects)
    if (!project) return
    setProjects(items => [...items, project])
    setActiveId(project.id)
    setCursor({ line: 1, column: 1 })
    setStorageStatus('pending')
  }
  function deleteProject() {
    if (!active || projects.length <= 1) return
    const next = projects.filter(project => project.id !== active.id)
    setProjects(next)
    setActiveId(next[0].id)
    setCursor({ line: 1, column: 1 })
    setStorageStatus('pending')
  }
  function saveNow() {
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(projects))
      setStorageStatus('saved')
    } catch {
      setStorageStatus('unavailable')
    }
  }
  function appendMarker() {
    if (!active) return
    const line = `${selectedMarker} "${markerExamples[selectedMarker]}"`
    const next = active.source.trim() ? `${active.source.replace(/\s+$/, '')}\n${line}` : line
    updateActive({ source: next.slice(0, 12000) })
  }
  return <section className="study-workspace">
    <header className="study-workspace-head">
      <div><span className="eyebrow">ИНЖЕНЕРНОЕ УЧЕБНОЕ ПРОСТРАНСТВО</span><h2>Структура программы</h2></div>
      <span className="study-local-badge">ЛОКАЛЬНЫЕ ПРОЕКТЫ</span>
    </header>
    <p className="study-workspace-lead">Отдельная среда для изучения структуры управляющих документов: заметки, учебные маркеры, проверка формата и сохранение проектов.</p>
    <div className="study-safety-note"><strong>Только учебный формат</strong><span>Это не редактор исполняемого G-code. Здесь нет координатных команд, управления оборудованием, экспорта или запуска программ.</span></div>
    <div className="study-project-bar">
      <label>Проект<select value={active?.id ?? ''} onChange={event => { setActiveId(event.target.value); setCursor({ line: 1, column: 1 }) }}>{projects.map(project => <option key={project.id} value={project.id}>{project.name || 'Без названия'}</option>)}</select></label>
      <button type="button" onClick={createProject} disabled={projects.length >= 30}>＋ Новый</button>
      <button type="button" className="study-danger" onClick={deleteProject} disabled={projects.length <= 1}>Удалить</button>
    </div>
    <div className="study-name-row"><label htmlFor="study-project-name">Название проекта</label><input id="study-project-name" value={active?.name ?? ''} maxLength={48} onChange={event => updateActive({ name: event.target.value })} /></div>
    <div className="study-editor-head"><strong>Учебный документ</strong><span>{lines.length} строк · {source.length}/12 000 символов · строка {cursor.line}, столбец {cursor.column}</span></div>
    <div className="study-editor">
      <div className="study-line-numbers" aria-hidden="true">{lines.map((_, index) => <span key={index}>{index + 1}</span>)}</div>
      <textarea ref={editorRef} aria-label="Текст учебного документа" spellCheck={false} maxLength={12000} value={source} onChange={event => { updateActive({ source: event.target.value }); setCursor(getStudyCursorPosition(event.target.value, event.target.selectionStart)) }} onClick={() => syncCursor()} onKeyUp={() => syncCursor()} onSelect={() => syncCursor()} onKeyDown={handleEditorKeyDown} />
    </div>
    <div className="study-actions"><button type="button" onClick={saveNow}>Сохранить сейчас</button><span className={storageStatus === 'saved' ? 'study-saved' : 'study-unsaved'}>{storageStatus === 'saved' ? 'Автосохранение включено' : storageStatus === 'pending' ? 'Сохранение…' : 'Хранилище недоступно'}</span><small>{active ? `Изменён: ${new Date(active.updatedAt).toLocaleString('ru-RU')}` : ''}</small></div>
    <div className="study-insert-row"><label htmlFor="study-marker-select">Добавить учебный раздел</label><div><select id="study-marker-select" value={selectedMarker} onChange={event => setSelectedMarker(event.target.value)}>{STUDY_MARKERS.map(marker => <option key={marker} value={marker}>{marker}</option>)}</select><button type="button" onClick={appendMarker}>＋ Вставить</button></div></div>
    <section className="study-diagnostics"><div><strong>Проверка структуры</strong><span className={errors.length ? 'study-error-count' : 'study-ok-count'}>{errors.length ? `${errors.length} замеч.` : 'Формат корректен'}</span></div>
      {errors.length ? <ul>{errors.map((error, index) => <li key={`${error.line}-${index}`}><button type="button" onClick={() => focusLine(error.line)}><b>Строка {error.line}</b><span>{error.message}</span><small>Перейти к строке →</small></button></li>)}</ul> : <p>Учебный документ соответствует ограниченному формату. Проверяется только структура текста, не программа для станка.</p>}
    </section>
    <div className="study-help-toggle"><strong>Словарь учебных маркеров</strong><button type="button" onClick={() => setShowHelp(value => !value)}>{showHelp ? 'Свернуть' : 'Показать'}</button></div>
    {showHelp && <div className="study-marker-grid">{Object.entries(descriptions).map(([token, description]) => <article key={token}><code>{token}</code><p>{description}</p></article>)}</div>}
    <div className="study-preview"><span className="eyebrow">СТРУКТУРА ДОКУМЕНТА</span><div className="study-preview-track">{lines.filter(line => STUDY_MARKERS.includes(line.trim().split(/\s+/, 1)[0] as typeof STUDY_MARKERS[number])).map((line, index) => <span key={index}>{line.trim().split(/\s+/, 1)[0]}</span>)}</div><small>Схема отражает только наличие учебных разделов. Геометрическая траектория не строится.</small></div>
  </section>
}
