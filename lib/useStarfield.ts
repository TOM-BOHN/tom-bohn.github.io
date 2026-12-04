'use client'

import { useCallback } from 'react'
import { useStoredJson } from '@/lib/useStoredJson'
import { DEFAULT_STARS, isDefaultStars, normalizeStars, type StarSettingId, type StarSettings } from '@/lib/starfieldModel'

/** Where a visitor's star settings are kept (this browser only). */
const STORAGE_KEY = 'starfield'

/**
 * The visitor's star settings, shared by every component that calls it (and
 * across tabs) through localStorage. `setAll` applies a whole look (a preset);
 * `reset` returns everything to defaults (nothing stored).
 */
export function useStarfield() {
  const { value, save, clear } = useStoredJson(STORAGE_KEY, normalizeStars)
  const settings = value ?? DEFAULT_STARS

  const setSetting = useCallback(
    (id: StarSettingId, next: number) => void save({ ...settings, [id]: next }),
    [save, settings]
  )

  const setAll = useCallback((next: StarSettings) => (isDefaultStars(next) ? clear() : void save(next)), [clear, save])

  return { settings, setSetting, setAll, reset: clear }
}
