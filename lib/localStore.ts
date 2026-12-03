'use client'

/**
 * Tiny localStorage store for useSyncExternalStore. Same-tab writes don't
 * fire the `storage` event, so writes notify subscribers directly.
 */
const listeners = new Set<() => void>()

export function subscribeToStorage(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function readStorage(key: string): string | null {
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
  } catch {
    // Private mode or quota: nothing persisted.
    ok = false
  }
  listeners.forEach((listener) => listener())
  return ok
}
