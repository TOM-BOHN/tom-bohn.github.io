/**
 * Apply validated Share setup/settings bundles: persist theme, Xanga, stars,
 * season, hat, party lights, track; strip Share-only keys. Client-only.
 * Spec: docs/specs/url-deep-link-state.md.
 */

import { writeStorage } from '@/lib/localStore'
import {
  DISCO_SEASON_STORAGE_KEY,
  DISCO_TRACK_STORAGE_KEY,
  PARTY_OFF,
  PARTY_STORAGE_KEY,
  STARFIELD_STORAGE_KEY,
  type DiscoPartyState,
} from '@/lib/discoPartyModel'
import { resolveShareStars } from '@/lib/starsUrl'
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
import { WINTER_HAT_KEY } from '@/lib/winterHatModel'
import { isDefaultStars } from '@/lib/starfieldModel'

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

function stripKeysFromLocation(keys: readonly string[], xUpdate?: string | null) {
  const updates: Record<string, string | null> = Object.fromEntries(keys.map((key) => [key, null]))
  if (xUpdate !== undefined) updates[URL_STATE_KEYS.x] = xUpdate
  const nextSearch = mergeSearchParams(window.location.search, updates)
  if (nextSearch !== normalizedSearch(window.location.search)) {
    replaceSearch(nextSearch)
  }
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

  let xUpdate: string | null | undefined
  if (state.xangaPanel) {
    persistXangaPanel(state.xangaPanel, { syncUrl: false })
    xUpdate = liveXangaParam(state.xangaPanel)
    applied = true
  }

  stripKeysFromLocation(keysToStrip, xUpdate)
  return applied
}

/** Persist party lights / hide text for Share apply and live Share snapshots. */
export function persistDiscoParty(party: DiscoPartyState) {
  if (!party.hideText && party.lights.length === 0) {
    writeStorage(PARTY_STORAGE_KEY, null)
    return
  }
  writeStorage(PARTY_STORAGE_KEY, JSON.stringify(party))
}

export function persistDiscoTrack(trackId: string | null) {
  writeStorage(DISCO_TRACK_STORAGE_KEY, trackId)
}

/**
 * Apply a full settings Share bundle: setup + stars/season/hat/party/track,
 * then strip every Share-only key.
 */
export function applySettingsShare(state: AppliedShareState): boolean {
  applySetupShare(state, []) // persist theme/x without stripping yet
  let applied = Boolean(state.theme || state.xangaPanel)

  if (state.season) {
    writeStorage(DISCO_SEASON_STORAGE_KEY, state.season)
    applied = true
  }

  const stars = resolveShareStars({
    disco: state.disco,
    preset: state.preset,
    stars: state.stars,
  })
  if (stars) {
    if (isDefaultStars(stars)) writeStorage(STARFIELD_STORAGE_KEY, null)
    else writeStorage(STARFIELD_STORAGE_KEY, JSON.stringify(stars))
    applied = true
  } else if (state.disco) {
    // resolveShareStars should have returned MAX_STARS; belt and suspenders.
    writeStorage(STARFIELD_STORAGE_KEY, JSON.stringify(resolveShareStars({ disco: true })))
    applied = true
  }

  if (state.hat) {
    writeStorage(WINTER_HAT_KEY, state.hat)
    applied = true
  }

  const party: DiscoPartyState = {
    hideText: Boolean(state.hideText),
    lights: state.lights ?? [],
  }
  if (party.hideText || party.lights.length > 0 || state.disco) {
    persistDiscoParty(party.hideText || party.lights.length > 0 ? party : PARTY_OFF)
    applied = true
  }

  if (state.trackId) {
    persistDiscoTrack(state.trackId)
    applied = true
  }

  let xUpdate: string | null | undefined
  if (state.xangaPanel) xUpdate = liveXangaParam(state.xangaPanel)
  stripKeysFromLocation(SHARE_ONLY_KEYS, xUpdate)

  window.dispatchEvent(new Event('urlsettingsapplied'))
  return applied
}

/** Conflict path: strip Share-only keys without applying them. */
export function stripShareOnlyFromLocation() {
  const nextSearch = stripShareOnlyParams(window.location.search)
  if (nextSearch !== normalizedSearch(window.location.search)) {
    replaceSearch(nextSearch)
  }
}
