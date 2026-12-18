/**
 * Persisted visitor settings (theme, Disco toys, Xanga panel). Used to reset
 * after a crash so a bad localStorage value can't hard-stick the page.
 * Never clears V2ME (`v2me-plan`) — that plan is personal content, not chrome.
 * Spec: docs/specs/url-deep-link-state.md (settings scope).
 */

import {
  DISCO_SEASON_STORAGE_KEY,
  DISCO_TRACK_STORAGE_KEY,
  PARTY_STORAGE_KEY,
  STARFIELD_STORAGE_KEY,
} from '@/lib/discoPartyModel'
import { writeStorage } from '@/lib/localStore'
import { ACCESSORY_KEY } from '@/lib/photoAccessoryModel'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { XANGA_PANEL_LAST_VISIBLE_KEY, XANGA_PANEL_STORAGE_KEY } from '@/lib/urlState'
import { WINTER_HAT_KEY } from '@/lib/winterHatModel'

/** Disco / star / hat / accessory keys — the party layer of Share settings. */
export const PARTY_SETTING_KEYS = [
  STARFIELD_STORAGE_KEY,
  DISCO_SEASON_STORAGE_KEY,
  PARTY_STORAGE_KEY,
  DISCO_TRACK_STORAGE_KEY,
  WINTER_HAT_KEY,
  ACCESSORY_KEY,
] as const

/** Every chrome setting the site persists (not V2ME). */
export const SITE_SETTING_KEYS = [
  THEME_STORAGE_KEY,
  XANGA_PANEL_STORAGE_KEY,
  XANGA_PANEL_LAST_VISIBLE_KEY,
  ...PARTY_SETTING_KEYS,
] as const

export type SettingsResetScope = 'party' | 'site'

const KEYS_FOR: Record<SettingsResetScope, readonly string[]> = {
  party: PARTY_SETTING_KEYS,
  site: SITE_SETTING_KEYS,
}

/** Clear persisted settings for `scope`. Returns how many keys were cleared. */
export function resetSiteSettings(scope: SettingsResetScope = 'site'): number {
  const keys = KEYS_FOR[scope]
  for (const key of keys) writeStorage(key, null)
  return keys.length
}

/** Same as resetSiteSettings, but never throws (error / recovery UI). */
export function safeResetSiteSettings(scope: SettingsResetScope = 'site'): number {
  try {
    return resetSiteSettings(scope)
  } catch {
    return 0
  }
}

/** sessionStorage key for the last caught render error (debug / bug reports). */
export const LAST_ERROR_STORAGE_KEY = 'site:last-error'
