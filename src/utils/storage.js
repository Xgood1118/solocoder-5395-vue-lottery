export function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(key)
    return fallback
  }
}
