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
  { name: 'Новичок', minXp: 0, nextXp: 50 },
  { name: 'Ученик', minXp: 50, nextXp: 120 },
  { name: 'Практик', minXp: 120, nextXp: 210 },
  { name: 'Мастер', minXp: 210, nextXp: 210 },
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
    { id: 'program', name: 'Чтение программ', ids: ['read-01','read-02','read-03','read-04','axis-01','axis-02','debug-01','debug-02'] },
    { id: 'drawing', name: 'Чтение чертежей', ids: ['drawing-01'] },
    { id: 'measurement', name: 'Измерения и качество', ids: ['measure-01','quality-01'] },
    { id: 'fixture', name: 'Оснастка и базирование', ids: ['fixture-01'] },
  ].map(group => ({ ...group, completed: group.ids.filter(id => completedPractice.includes(id)).length, total: group.ids.length, percent: Math.round(group.ids.filter(id => completedPractice.includes(id)).length / group.ids.length * 100) }))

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
    nextLevel: nextLevel?.name ?? null,
    xpToNextLevel: nextLevel ? nextLevel.minXp - xp : 0,
    levelProgress,
    achievements,
    maxXp: VALID_LESSON_IDS.length * 10 + VALID_PRACTICE_IDS.length * 15,
  }
}
