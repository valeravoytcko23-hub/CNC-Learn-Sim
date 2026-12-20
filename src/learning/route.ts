export type LearningRouteItem = { id: string; title: string; course: string; icon: string }
export type LearningRouteStep = { item: LearningRouteItem; type: 'lesson' | 'checkpoint'; moduleId: string }

/**
 * Returns the earliest unfinished lesson or module checkpoint in route order.
 * A module checkpoint is surfaced immediately after all its lessons are complete.
 */
export function getNextLearningStep(
  route: readonly LearningRouteItem[],
  completedLessons: string[],
  completedModules: string[],
): LearningRouteStep | null {
  const lessonSet = new Set(completedLessons)
  const moduleSet = new Set(completedModules)
  const groups = new Map<string, LearningRouteItem[]>()
  for (const item of route) {
    const separator = item.id.lastIndexOf('-')
    const moduleId = separator > 0 ? item.id.slice(0, separator) : item.id
    const group = groups.get(moduleId) ?? []
    group.push(item)
    groups.set(moduleId, group)
  }
  for (const [moduleId, items] of groups) {
    if (moduleSet.has(moduleId)) continue
    const firstIncomplete = items.find(item => !lessonSet.has(item.id))
    if (firstIncomplete) return { item: firstIncomplete, type: 'lesson', moduleId }
    return { item: items[0], type: 'checkpoint', moduleId }
  }
  return null
}
