export type ProgressStorageKey =
  | 'cnc-learn-sim:completed-practice'
  | 'cnc-learn-sim:completed-modules'
  | 'cnc-learn-sim:completed-lessons'

/** Parse persisted progress defensively: reject malformed data, unknown IDs and duplicates. */
export function parseProgressIds(raw: string | null, allowedIds: readonly string[]): string[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    const allowed = new Set(allowedIds)
    return [...new Set(value.filter((item): item is string => typeof item === 'string' && allowed.has(item)))]
  } catch {
    return []
  }
}

/** Read local progress without allowing unavailable/corrupt storage to break app startup. */
export function loadProgressIds(key: ProgressStorageKey, allowedIds: readonly string[]): string[] {
  try {
    return parseProgressIds(localStorage.getItem(key), allowedIds)
  } catch {
    return []
  }
}

/** Persist progress defensively; the in-memory React state remains usable if storage is unavailable. */
export function saveProgressIds(key: ProgressStorageKey, ids: readonly string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // Storage may be unavailable or full. Do not interrupt the learning session.
  }
}
