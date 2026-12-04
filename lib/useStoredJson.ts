'use client'

import { useCallback, useMemo } from 'react'
import { useStoredString } from '@/lib/useStoredString'

/**
 * A JSON value persisted in localStorage. `normalize` validates what was
 * saved (return null to reject it); pass a stable, module-level function so
 * the saved copy isn't re-parsed every render. `value` is null on the server,
 * when nothing is saved, or when the saved copy doesn't parse or validate.
 * `save` returns false when the browser blocks storage.
 */
export function useStoredJson<T>(key: string, normalize: (raw: unknown) => T | null) {
  const [raw, write] = useStoredString(key)

  const value = useMemo(() => {
    if (!raw) return null
    try {
      return normalize(JSON.parse(raw))
    } catch {
      return null
    }
  }, [raw, normalize])

  const save = useCallback((next: T) => write(JSON.stringify(next)), [write])
  const clear = useCallback(() => void write(null), [write])

  return { value, save, clear }
}
