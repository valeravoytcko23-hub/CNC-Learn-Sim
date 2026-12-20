export type StudyProject = { id: string; name: string; updatedAt: number; source: string }

export const STUDY_STORAGE_KEY = 'cnc-learn-sim:study-workspace:v1'
export const STUDY_STARTER = `PROJECT "Учебный проект"
PURPOSE "Изучение структуры программы"
DATUM_NOTE "Обозначение системы отсчёта"
TOOL_NOTE "Описание инструмента для учебного разбора"
MOVE_PREVIEW "Условный этап визуального сценария"
INSPECT "Проверка понимания структуры"
END_NOTE "Завершение учебного сценария"`
export const STUDY_MARKERS = [
  'PROJECT', 'PURPOSE', 'DATUM_NOTE', 'TOOL_NOTE',
  'MOVE_PREVIEW', 'INSPECT', 'END_NOTE',
] as const
const allowed = new Set<string>(STUDY_MARKERS)
const fallback = (now: number): StudyProject[] => [
  { id: 'starter', name: 'Первый проект', updatedAt: now, source: STUDY_STARTER },
]

export function parseStudyProjects(raw: string | null, now = Date.now()): StudyProject[] {
  if (!raw) return fallback(now)
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return fallback(now)
    const seen = new Set<string>()
    const projects = parsed.filter((item): item is StudyProject => {
      if (!item || typeof item !== 'object') return false
      const candidate = item as Partial<StudyProject>
      if (typeof candidate.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(candidate.id)) return false
      if (seen.has(candidate.id)) return false
      if (typeof candidate.name !== 'string' || typeof candidate.source !== 'string') return false
      if (candidate.name.length > 48 || candidate.source.length > 12000) return false
      if (typeof candidate.updatedAt !== 'number' || !Number.isFinite(candidate.updatedAt)) return false
      seen.add(candidate.id)
      return true
    }).slice(0, 30)
    return projects.length ? projects : fallback(now)
  } catch {
    return fallback(now)
  }
}

export function createStudyProject(projects: StudyProject[], now = Date.now()): StudyProject | null {
  if (projects.length >= 30) return null
  const base = `study-${now}`
  let id = base
  let suffix = 1
  while (projects.some(project => project.id === id)) id = `${base}-${suffix++}`
  return { id, name: 'Новый учебный проект', updatedAt: now, source: STUDY_STARTER }
}

export function validateStudyDocument(source: string) {
  const errors: { line: number; message: string }[] = []
  const lines = source.split('\n')
  if (source.length > 12000) errors.push({ line: 1, message: 'Документ ограничен 12 000 символами.' })
  if (lines.length > 200) errors.push({ line: 201, message: 'Учебный документ ограничен 200 строками.' })
  let projectCount = 0
  let endCount = 0
  lines.slice(0, 200).forEach((raw, index) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    const command = line.split(/\s+/, 1)[0]
    if (!allowed.has(command)) {
      errors.push({ line: index + 1, message: 'Неизвестный учебный маркер. Используй словарь.' })
      return
    }
    if (!/^([A-Z_]+)(\s+"[^"\n]{0,120}")?$/.test(line)) {
      errors.push({ line: index + 1, message: 'Ожидается маркер и короткое текстовое пояснение в кавычках.' })
      return
    }
    if (command === 'PROJECT') projectCount += 1
    if (command === 'END_NOTE') endCount += 1
  })
  if (projectCount === 0) errors.push({ line: 1, message: 'Добавь название проекта с помощью маркера PROJECT.' })
  if (projectCount > 1) errors.push({ line: 1, message: 'В документе должен быть только один маркер PROJECT.' })
  if (endCount > 1) errors.push({ line: lines.length, message: 'Оставь один завершающий маркер END_NOTE.' })
  return errors
}

export function getStudyCursorPosition(source: string, rawPosition: number) {
  const position = Math.max(0, Math.min(source.length, Number.isFinite(rawPosition) ? rawPosition : 0))
  const before = source.slice(0, position)
  const lineBreaks = before.match(/\n/g)?.length ?? 0
  const lastBreak = before.lastIndexOf('\n')
  return { line: lineBreaks + 1, column: position - lastBreak }
}
