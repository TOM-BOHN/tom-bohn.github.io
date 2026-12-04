'use client'

import { useCallback } from 'react'
import { useStoredString } from '@/lib/useStoredString'

/**
 * A string choice persisted in localStorage, limited to `allowed` values.
 * Renders `fallback` on the server and until a valid saved value is read.
 */
export function useLocalStorageChoice<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T
): [T, (value: T) => void] {
  const [raw, write] = useStoredString(key)
  const value = raw !== null && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback

  const setValue = useCallback((next: T) => void write(next), [write])

  return [value, setValue]
}
