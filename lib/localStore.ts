'use client'

/**
 * Tiny localStorage store for useSyncExternalStore. Same-tab writes don't
 * fire the `storage` event, so writes notify subscribers directly.
 */
const listeners = new Set<() => void>()

/** Values written while the browser blocks storage (e.g. Safari's "Block all cookies"), so a choice still holds for the visit. */
const memory = new Map<string, string | null>()

export function subscribeToStorage(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function readStorage(key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Write (or with `null`, remove) a value and notify subscribers. Returns false if storage is unavailable. */
export function writeStorage(key: string, value: string | null): boolean {
  let ok = true
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    memory.delete(key)
  } catch {
    // Private mode or quota: nothing persisted, so keep it in memory for this visit.
    memory.set(key, value)
    ok = false
  }
  listeners.forEach((listener) => listener())
  return ok
}
