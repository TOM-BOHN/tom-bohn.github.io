'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { readStorage, subscribeToStorage, writeStorage } from '@/lib/localStore'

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
    subscribeToStorage,
    () => readStorage(key),
    () => null
  )
  const value = raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback

  const setValue = useCallback((next: T) => void writeStorage(key, next), [key])

  return [value, setValue]
}
