/**
 * Apply a validated Share setup bundle: persist theme / Xanga panel, update
 * `data-theme`, leave live nav params alone, strip chosen Share keys. Client-only
 * (uses localStorage helpers). Spec: docs/specs/url-deep-link-state.md.
 */

import { writeStorage } from '@/lib/localStore'
import { THEME_STORAGE_KEY, type Theme } from '@/lib/theme'
import { replaceSearch, replaceUrlParam } from '@/lib/urlHistory'
import {
  SHARE_ONLY_KEYS,
  URL_STATE_KEYS,
  XANGA_PANEL_LAST_VISIBLE_KEY,
  XANGA_PANEL_STORAGE_KEY,
  liveXangaParam,
  mergeSearchParams,
  stripShareOnlyParams,
  type AppliedShareState,
  type XangaPanelValue,
} from '@/lib/urlState'

export function persistTheme(theme: Theme) {
  writeStorage(THEME_STORAGE_KEY, theme)
  document.documentElement.setAttribute('data-theme', theme)
}

export function persistXangaPanel(side: XangaPanelValue, { syncUrl = true } = {}) {
  writeStorage(XANGA_PANEL_STORAGE_KEY, side)
  if (side !== 'hide') writeStorage(XANGA_PANEL_LAST_VISIBLE_KEY, side)
  if (syncUrl) replaceUrlParam(URL_STATE_KEYS.x, liveXangaParam(side))
}

/** Normalize `location.search` to `''` or `?…` for comparisons. */
function normalizedSearch(search: string): string {
  if (!search) return ''
  return search.startsWith('?') ? search : `?${search}`
}

/**
 * Persist setup fields (theme + Xanga panel), then strip the given query keys
 * in one `replaceState` (merging live `x=` when a panel was applied).
 */
export function applySetupShare(
  state: AppliedShareState,
  keysToStrip: readonly string[] = SHARE_ONLY_KEYS,
): boolean {
  let applied = false
  if (state.theme) {
    persistTheme(state.theme)
    applied = true
  }

  const updates: Record<string, string | null> = Object.fromEntries(
    keysToStrip.map((key) => [key, null]),
  )

  if (state.xangaPanel) {
    persistXangaPanel(state.xangaPanel, { syncUrl: false })
    updates[URL_STATE_KEYS.x] = liveXangaParam(state.xangaPanel)
    applied = true
  }

  const nextSearch = mergeSearchParams(window.location.search, updates)
  if (nextSearch !== normalizedSearch(window.location.search)) {
    replaceSearch(nextSearch)
  }

  return applied
}

/** Conflict path: strip Share-only keys without applying them. */
export function stripShareOnlyFromLocation() {
  const nextSearch = stripShareOnlyParams(window.location.search)
  if (nextSearch !== normalizedSearch(window.location.search)) {
    replaceSearch(nextSearch)
  }
}
