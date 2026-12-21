export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('cnc2:' + key)
    return raw === null ? fallback : JSON.parse(raw) as T
  } catch { return fallback }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem('cnc2:' + key, JSON.stringify(value)) } catch { /* хранилище недоступно */ }
}
