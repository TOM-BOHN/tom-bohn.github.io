'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * Yes/no flags that last for this tab (sessionStorage): "the card was
 * opened", "this visit was counted". False on the server. When the browser
 * blocks storage a flag holds in memory for this page view instead.
 */
const listeners = new Set<() => void>()
const memory = new Set<string>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => void listeners.delete(onChange)
}

export function readSessionFlag(key: string): boolean {
  if (memory.has(key)) return true
  try {
    return sessionStorage.getItem(key) !== null
  } catch {
    return false
  }
}

export function markSessionFlag(key: string): void {
  try {
    sessionStorage.setItem(key, '1')
  } catch {
    memory.add(key)
  }
  listeners.forEach((listener) => listener())
}

/** A session flag as React state, and a function that sets it. */
export function useSessionFlag(key: string): [boolean, () => void] {
  const value = useSyncExternalStore(subscribe, () => readSessionFlag(key), () => false)
  const set = useCallback(() => markSessionFlag(key), [key])
  return [value, set]
}
