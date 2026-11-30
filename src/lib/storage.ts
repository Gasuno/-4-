export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function saveJSON(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 容量超過などは無視（学習自体は続けられるようにする）
  }
}

export const KEYS = {
  history: 'otsu4_study_history',
  session: 'otsu4_active_session',
  settings: 'otsu4_settings',
} as const
