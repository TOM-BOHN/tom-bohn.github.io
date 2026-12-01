'use client'

import { useCallback, useSyncExternalStore } from 'react'

// Same-tab writes don't fire the `storage` event, so notify subscribers ourselves.
const listeners = new Set<() => void>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * A string choice persisted in localStorage, limited to `allowed` values.
 * Renders `fallback` on the server and until a valid saved value is read.
 */
export function useLocalStorageChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T
): [T, (value: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readItem(key),
    () => null
  )
  const value = raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback

  const setValue = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(key, next)
      } catch {
        // Storage unavailable (private mode, quota): nothing to persist.
      }
      listeners.forEach((listener) => listener())
    },
    [key]
  )

  return [value, setValue]
}
