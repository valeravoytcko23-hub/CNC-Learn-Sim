export const VALID_LESSON_IDS = [
  'intro-1', 'intro-2', 'turn-1', 'turn-2', 'draw-1', 'draw-2',
  'gcode-1', 'gcode-2', 'mill-1', 'mill-2', 'tech-1', 'tech-2',
  'safe-1', 'safe-2', 'fixture-1', 'fixture-2', 'setup-1', 'setup-2',
  'quality-1', 'quality-2',
] as const

export const VALID_PRACTICE_IDS = [
  'read-01', 'read-02', 'read-03', 'read-04',
  'axis-01', 'axis-02', 'debug-01', 'debug-02',
  'drawing-01', 'measure-01', 'quality-01', 'fixture-01',
] as const

const LEVELS = [
  { name: 'Новичок', minXp: 0, description: 'Знакомство с основами профессии и учебной средой.' },
  { name: 'Ученик', minXp: 50, description: 'Разбираешь устройство станка, документацию и базовые понятия.' },
  { name: 'Практик', minXp: 120, description: 'Закрепляешь знания в упражнениях и учебных тренажёрах.' },
  { name: 'Продвинутый', minXp: 240, description: 'Связываешь несколько направлений и проходишь контрольные зачёты.' },
  { name: 'Мастер', minXp: 340, description: 'Максимальный уровень учебного прогресса. Не является профессиональной квалификацией.' },
] as const

function normalizeIds(values: string[], allowed: readonly string[]): string[] {
  const valid = new Set<string>(allowed)
  return [...new Set(values.filter(id => valid.has(id)))]
}

export function getLearningStats(lessonIds: string[], practiceIds: string[]) {
  const completedLessons = normalizeIds(lessonIds, VALID_LESSON_IDS)
  const completedPractice = normalizeIds(practiceIds, VALID_PRACTICE_IDS)
  const xp = completedLessons.length * 10 + completedPractice.length * 15
  const levelIndex = LEVELS.reduce((index, level, current) => xp >= level.minXp ? current : index, 0)
  const level = LEVELS[Math.max(0, levelIndex)]
  const nextLevel = LEVELS[levelIndex + 1]
  const levelProgress = nextLevel
    ? Math.round((xp - level.minXp) / (nextLevel.minXp - level.minXp) * 100)
    : 100
  const achievements = [
    completedLessons.length >= 1,
    completedLessons.length === VALID_LESSON_IDS.length,
    completedPractice.length >= 1,
    completedPractice.length === VALID_PRACTICE_IDS.length,
  ].filter(Boolean).length

  const skillGroups = [
    { id: 'program', name: 'Чтение программ', description: 'Понимать назначение базовых команд, координат и модальных состояний.', criteria: 'Зачёт: 3 учебных урока и 8 практических проверок.', ids: ['gcode-1','gcode-2','turn-1','read-01','read-02','read-03','read-04','axis-01','axis-02','debug-01','debug-02'] },
    { id: 'drawing', name: 'Чтение чертежей', description: 'Распознавать размеры, обозначения и требования чертежа.', criteria: 'Зачёт: 2 урока и практическое задание по чертежу.', ids: ['draw-1','draw-2','drawing-01'] },
    { id: 'measurement', name: 'Измерения и качество', description: 'Различать измерительный инструмент и понимать допуски.', criteria: 'Зачёт: урок по измерениям, урок по качеству и 2 практических задания.', ids: ['draw-2','quality-1','measure-01','quality-01'] },
    { id: 'fixture', name: 'Оснастка и базирование', description: 'Различать назначение оснастки, базирование и закрепление.', criteria: 'Зачёт: 2 урока и практическая проверка.', ids: ['fixture-1','fixture-2','fixture-01'] },
  ].map(group => {
    const completed = group.ids.filter(id => completedLessons.includes(id) || completedPractice.includes(id)).length
    const total = group.ids.length
    const percent = Math.round(completed / total * 100)
    return { ...group, completed, total, percent, status: percent === 100 ? 'Освоено' : percent > 0 ? 'В процессе' : 'Не начато' }
  })

  return {
    completedLessons,
    completedPractice,
    lessonCount: completedLessons.length,
    practiceCount: completedPractice.length,
    skillProgress: skillGroups,
    totalItems: VALID_LESSON_IDS.length + VALID_PRACTICE_IDS.length,
    completedItems: completedLessons.length + completedPractice.length,
    progressPercent: Math.round((completedLessons.length + completedPractice.length) / (VALID_LESSON_IDS.length + VALID_PRACTICE_IDS.length) * 100),
    xp,
    level: level.name,
    levelDescription: level.description,
    nextLevel: nextLevel?.name ?? null,
    xpToNextLevel: nextLevel ? nextLevel.minXp - xp : 0,
    levelProgress,
    achievements,
    maxXp: VALID_LESSON_IDS.length * 10 + VALID_PRACTICE_IDS.length * 15,
  }
}
