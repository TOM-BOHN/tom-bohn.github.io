'use client'

import { useCallback } from 'react'
import { useStoredJson } from '@/lib/useStoredJson'
import { DEFAULT_STARS, normalizeStars, type StarSettingId } from '@/lib/starfieldModel'

/** Where a visitor's star settings are kept (this browser only). */
const STORAGE_KEY = 'starfield'

/**
 * The visitor's star settings, shared by every component that calls it (and
 * across tabs) through localStorage. `reset` returns everything to defaults.
 */
export function useStarfield() {
  const { value, save, clear } = useStoredJson(STORAGE_KEY, normalizeStars)
  const settings = value ?? DEFAULT_STARS

  const setSetting = useCallback(
    (id: StarSettingId, next: number) => void save({ ...settings, [id]: next }),
    [save, settings]
  )

  return { settings, setSetting, reset: clear }
}
