// Tiny, fault-tolerant localStorage helpers
export function load (key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch (e) {
    return fallback
  }
}

export function save (key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (e) {
    return false
  }
}

export function remove (key) {
  try { window.localStorage.removeItem(key) } catch (e) { /* ignore */ }
}
