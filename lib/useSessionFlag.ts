'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * A yes/no that lasts for this tab (sessionStorage), e.g. "the card was
 * opened", so a reload picks up where the visitor was. False on the server
 * and when the browser blocks storage.
 */
const listeners = new Set<() => void>()
/** Flags set while the browser blocks sessionStorage, so they still hold for this page view. */
const memory = new Set<string>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => void listeners.delete(onChange)
}

function read(key: string) {
  if (memory.has(key)) return true
  try {
    return sessionStorage.getItem(key) !== null
  } catch {
    return false
  }
}

export function useSessionFlag(key: string): [boolean, () => void] {
  const value = useSyncExternalStore(subscribe, () => read(key), () => false)
  const set = useCallback(() => {
    try {
      sessionStorage.setItem(key, '1')
    } catch {
      memory.add(key)
    }
    listeners.forEach((listener) => listener())
  }, [key])
  return [value, set]
}
