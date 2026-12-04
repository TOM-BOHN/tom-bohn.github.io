'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { readStorage, subscribeToStorage, writeStorage } from '@/lib/localStore'

/**
 * The raw localStorage string for `key` (null on the server and when unset),
 * kept in sync across components and tabs. `write(null)` removes it and
 * returns false when the browser blocks storage. Typed hooks build on this:
 * useLocalStorageChoice, useStoredJson.
 */
export function useStoredString(key: string): [string | null, (value: string | null) => boolean] {
  const raw = useSyncExternalStore(subscribeToStorage, () => readStorage(key), () => null)
  const write = useCallback((value: string | null) => writeStorage(key, value), [key])
  return [raw, write]
}
