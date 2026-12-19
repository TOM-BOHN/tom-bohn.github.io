/**
 * URL deep-link state: short keys, allowlisted values, share scopes, and
 * serialize/parse that keeps unrelated query params and the hash. Client-safe
 * (no React, no Node). Spec: docs/specs/url-deep-link-state.md.
 *
 * `buildShareUrl` writes only what `validateShareSearch` accepts, so a link
 * made from any mix of saved settings lands (see the "settings links always
 * land" tests).
 */

import {
  DISCO_SEASON_IDS,
  discoSeason,
  type DiscoSeasonId,
  type PartyLightId,
} from '@/lib/discoSeasonModel'
import {
  filterLightsForSeason,
  isPartyLightId,
  playlistHasTrack,
} from '@/lib/discoPartyModel'
import { FEATURES } from '@/lib/features'
import { parseAccessories, serializeAccessories, type AccessoryId } from '@/lib/photoAccessoryModel'
import { STAR_PRESETS, isDisco, type StarPresetId } from '@/lib/starfieldModel'
import { resolveShareStars } from '@/lib/starsUrl'
import { DARK_ONLY_SHARE_KEYS, THEMES, type Theme, isTheme } from '@/lib/theme'
import { WINTER_HAT_IDS, type WinterHatId } from '@/lib/winterHatModel'

export const SHARE_SCOPES = ['page', 'setup', 'settings'] as const
export type ShareScope = (typeof SHARE_SCOPES)[number]

/** Short query keys reserved for deep links (live nav + Share-only). */
export const URL_STATE_KEYS = {
  q: 'q',
  topic: 'topic',
  view: 'view',
  side: 'side',
  show: 'show',
  t: 't',
  x: 'x',
  /** The holiday card's recipient (lib/greetingModel.ts). */
  to: 'to',
  /** The bio-picture dress-up opened full screen (components/starfield/PhotoDressFocus.tsx). */
  dress: 'dress',
  d: 'd',
  s: 's',
  l: 'l',
  h: 'h',
  /** Bio-picture accessories, comma-separated (lib/photoAccessoryModel.ts). */
  a: 'a',
  m: 'm',
  p: 'p',
  stars: 'stars',
  hide: 'hide',
} as const

export type UrlStateKey = (typeof URL_STATE_KEYS)[keyof typeof URL_STATE_KEYS]

/**
 * Theme and party toys written only when sharing (and stripped after apply).
 * `x` is live while Xanga is on, but still travels in setup/settings shares.
 */
export const SHARE_ONLY_KEYS = [
  URL_STATE_KEYS.t,
  URL_STATE_KEYS.d,
  URL_STATE_KEYS.s,
  URL_STATE_KEYS.l,
  URL_STATE_KEYS.h,
  URL_STATE_KEYS.a,
  URL_STATE_KEYS.m,
  URL_STATE_KEYS.p,
  URL_STATE_KEYS.stars,
  URL_STATE_KEYS.hide,
] as const

export const PROJECT_VIEW_VALUES = ['cards', 'timeline'] as const
export type ProjectViewValue = (typeof PROJECT_VIEW_VALUES)[number]

export const TIMELINE_SIDE_VALUES = ['show', 'hide'] as const
export type TimelineSideValue = (typeof TIMELINE_SIDE_VALUES)[number]

export const RELEASE_SHOW_VALUES = ['highlights', 'notable', 'all'] as const
export type ReleaseShowValue = (typeof RELEASE_SHOW_VALUES)[number]

/** `dress=full`: the dress-up in focus mode (the panel scrolled into view where there's none). */
export const DRESS_UP_VIEW_VALUES = ['full'] as const
export type DressUpViewValue = (typeof DRESS_UP_VIEW_VALUES)[number]
export const DRESS_UP_FULL: DressUpViewValue = 'full'

export const XANGA_PANEL_VALUES = ['left', 'right', 'hide'] as const
export type XangaPanelValue = (typeof XANGA_PANEL_VALUES)[number]

/** Default Xanga panel side (omitted from the live URL). */
export const DEFAULT_XANGA_PANEL: XangaPanelValue = 'right'

/** localStorage keys for the Xanga panel (mirrored by live `x=`). */
export const XANGA_PANEL_STORAGE_KEY = 'xangaSidebarSide'
export const XANGA_PANEL_LAST_VISIBLE_KEY = 'xangaSidebarLastVisibleSide'

export const FLAG_ON = '1'

const STAR_PRESET_IDS: readonly StarPresetId[] = STAR_PRESETS.map((preset) => preset.id)

function isOneOf<T extends string>(value: string, allowed: readonly T[]): value is T {
  return (allowed as readonly string[]).includes(value)
}

export function isXangaPanelValue(value: string | null | undefined): value is XangaPanelValue {
  return value != null && isOneOf(value, XANGA_PANEL_VALUES)
}

/** Allowlisted value tables for every reserved key that has a fixed set. */
export const URL_VALUE_ALLOWLISTS = {
  t: THEMES,
  x: XANGA_PANEL_VALUES,
  view: PROJECT_VIEW_VALUES,
  side: TIMELINE_SIDE_VALUES,
  show: RELEASE_SHOW_VALUES,
  dress: DRESS_UP_VIEW_VALUES,
  s: DISCO_SEASON_IDS,
  h: WINTER_HAT_IDS,
  p: STAR_PRESET_IDS,
  d: [FLAG_ON] as const,
  hide: [FLAG_ON] as const,
} as const

export type ParsedUrlState = {
  q: string | null
  topic: string | null
  view: ProjectViewValue | null
  side: TimelineSideValue | null
  show: ReleaseShowValue | null
  dress: DressUpViewValue | null
  t: Theme | null
  x: XangaPanelValue | null
  d: boolean
  s: DiscoSeasonId | null
  l: PartyLightId[]
  h: WinterHatId | null
  a: AccessoryId[]
  m: string | null
  p: StarPresetId | null
  /** Raw slider encoding (lib/starsUrl.ts). */
  stars: string | null
  hide: boolean
  /** Known reserved keys whose values failed their allowlist. */
  invalidKeys: UrlStateKey[]
  /** Whether any Share-only key appeared in the search string. */
  hasShareOnlyKeys: boolean
  /** Whether any dark-only key (stars, party toys) appeared: the bundle implies the dark theme. */
  impliesDark: boolean
}

export type ShareSnapshot = {
  /** Absolute origin, e.g. `https://thomaslbohn.com` (no trailing slash). */
  origin: string
  /** Path including trailing slash when the site uses one. */
  pathname: string
  /** Current `location.search` (with or without `?`) — merged for setup/settings. */
  search?: string
  /** Current hash including `#`, or empty. */
  hash?: string
  theme?: Theme
  xangaPanel?: XangaPanelValue
  disco?: boolean
  season?: DiscoSeasonId
  lights?: readonly PartyLightId[]
  hat?: WinterHatId
  accessories?: readonly AccessoryId[]
  trackId?: string
  preset?: StarPresetId
  stars?: string
  hideText?: boolean
}

export type AppliedShareState = {
  theme?: Theme
  xangaPanel?: XangaPanelValue
  disco?: boolean
  season?: DiscoSeasonId
  lights?: PartyLightId[]
  hat?: WinterHatId
  accessories?: AccessoryId[]
  trackId?: string
  preset?: StarPresetId
  stars?: string
  hideText?: boolean
}

export type ValidateShareResult =
  | { ok: true; kind: 'none' }
  | { ok: true; kind: 'setup' | 'settings'; state: AppliedShareState }
  | { ok: false; reason: 'conflict' }

function readSearchParams(search: string): URLSearchParams {
  const trimmed = search.startsWith('?') ? search.slice(1) : search
  return new URLSearchParams(trimmed)
}

/**
 * Merge updates into an existing query string without dropping unrelated
 * params. Pass `null` (or `''`) to remove a key. Returns a leading-`?` string
 * or `''` when empty.
 */
export function mergeSearchParams(
  search: string,
  updates: Readonly<Record<string, string | null | undefined>>,
): string {
  const params = readSearchParams(search)
  for (const [key, value] of Object.entries(updates)) {
    if (value == null || value === '') params.delete(key)
    else params.set(key, value)
  }
  const next = params.toString()
  return next ? `?${next}` : ''
}

/** Drop Share-only keys; keep live nav params and any unknown keys. */
export function stripShareOnlyParams(search: string, keep: readonly string[] = []): string {
  const updates = Object.fromEntries(SHARE_ONLY_KEYS.filter((key) => !keep.includes(key)).map((key) => [key, null])) as Record<
    string,
    null
  >
  return mergeSearchParams(search, updates)
}

/**
 * Rebuild `origin + path + search + hash`, preserving an existing hash when
 * `hash` is omitted (`undefined`). Pass `''` to clear the hash.
 */
export function buildHref({
  origin,
  pathname,
  search = '',
  hash,
  previousHash = '',
}: {
  origin: string
  pathname: string
  search?: string
  hash?: string
  previousHash?: string
}): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`
  const query = search && !search.startsWith('?') && search.length > 0 ? `?${search}` : search
  const nextHash = hash === undefined ? previousHash : hash
  return `${origin.replace(/\/$/, '')}${path}${query}${nextHash}`
}

function parsePartyLights(raw: string | null): { lights: PartyLightId[]; invalid: boolean } {
  if (raw == null || raw === '') return { lights: [], invalid: false }
  const parts = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (parts.length === 0) return { lights: [], invalid: true }
  const lights: PartyLightId[] = []
  let sawUnknown = false
  for (const part of parts) {
    if (isPartyLightId(part)) lights.push(part)
    else sawUnknown = true
  }
  // Unknown ids alone are harmless (dropped); an empty list after only junk is invalid.
  if (lights.length === 0 && sawUnknown) return { lights: [], invalid: true }
  return { lights, invalid: false }
}

/** Parse a query string into typed fields; unknown keys are ignored. */
export function parseUrlState(search: string): ParsedUrlState {
  const params = readSearchParams(search)
  const invalidKeys: UrlStateKey[] = []

  const readAllowed = <K extends keyof typeof URL_VALUE_ALLOWLISTS>(
    key: K,
  ): (typeof URL_VALUE_ALLOWLISTS)[K][number] | null => {
    const raw = params.get(key)
    if (raw == null) return null
    const allowed = URL_VALUE_ALLOWLISTS[key]
    if (isOneOf(raw, allowed)) return raw
    invalidKeys.push(key)
    return null
  }

  const readFlag = (key: 'd' | 'hide'): boolean => {
    const raw = params.get(key)
    if (raw == null) return false
    if (isOneOf(raw, URL_VALUE_ALLOWLISTS[key])) return true
    invalidKeys.push(key)
    return false
  }

  const lightsRaw = params.get(URL_STATE_KEYS.l)
  const { lights, invalid: lightsInvalid } = parsePartyLights(lightsRaw)
  if (lightsInvalid) invalidKeys.push(URL_STATE_KEYS.l)

  // Like lights: unknown ids are dropped, but a value with nothing known is invalid.
  const accessoriesRaw = params.get(URL_STATE_KEYS.a)
  const accessories = parseAccessories(accessoriesRaw)
  if (accessoriesRaw != null && accessories.length === 0) invalidKeys.push(URL_STATE_KEYS.a)

  const hasShareOnlyKeys = SHARE_ONLY_KEYS.some((key) => params.has(key))
  const impliesDark = DARK_ONLY_SHARE_KEYS.some((key) => params.has(key))

  return {
    q: params.get(URL_STATE_KEYS.q),
    topic: params.get(URL_STATE_KEYS.topic),
    view: readAllowed('view'),
    side: readAllowed('side'),
    show: readAllowed('show'),
    dress: readAllowed('dress'),
    t: readAllowed('t'),
    x: readAllowed('x'),
    d: readFlag('d'),
    s: readAllowed('s'),
    l: lights,
    h: readAllowed('h'),
    a: accessories,
    m: params.get(URL_STATE_KEYS.m),
    p: readAllowed('p'),
    stars: params.get(URL_STATE_KEYS.stars),
    hide: readFlag('hide'),
    invalidKeys,
    hasShareOnlyKeys,
    impliesDark,
  }
}

/**
 * Conflict check for Share-only bundles (setup + settings). Illegal values and
 * incoherent toys fail the whole Share-only bundle; unknown query keys and
 * unknown light ids (dropped) stay harmless. Spec: docs/specs/url-deep-link-state.md.
 */
export function validateShareSearch(search: string): ValidateShareResult {
  const parsed = parseUrlState(search)
  // Live-only links (filters, `x=`) are not a Share-only bundle.
  if (!parsed.hasShareOnlyKeys) return { ok: true, kind: 'none' }

  const shareInvalid = parsed.invalidKeys.some((key) =>
    (SHARE_ONLY_KEYS as readonly string[]).includes(key),
  )
  if (shareInvalid) return { ok: false, reason: 'conflict' }

  // Light/Xanga theme cannot carry stars or Disco toys in the same bundle. A
  // lone season is harmless there, so it's ignored rather than refused.
  const otherTheme = parsed.t != null && parsed.t !== 'dark'
  if (otherTheme && parsed.impliesDark) {
    return { ok: false, reason: 'conflict' }
  }
  const wantsSettings = parsed.impliesDark || (parsed.s != null && !otherTheme)

  // Xanga panel in the same Share bundle as a non-Xanga theme.
  if (parsed.x && parsed.t && parsed.t !== 'xanga') {
    return { ok: false, reason: 'conflict' }
  }

  // Feature flags off but toys requested.
  if (wantsSettings && !FEATURES.starControls) {
    return { ok: false, reason: 'conflict' }
  }
  const wantsStandToys =
    parsed.l.length > 0 || parsed.hide || parsed.m != null || parsed.h != null || parsed.a.length > 0
  if (wantsStandToys && !FEATURES.djStand) {
    return { ok: false, reason: 'conflict' }
  }

  // Illegal stars pack fails the whole bundle.
  if (parsed.stars != null && resolveShareStars({ stars: parsed.stars }) == null) {
    return { ok: false, reason: 'conflict' }
  }

  const season: DiscoSeasonId = parsed.s ?? FEATURES.discoSeason

  const { lights, crossSeason } = filterLightsForSeason(parsed.l, season)
  if (crossSeason) return { ok: false, reason: 'conflict' }

  // A hat or accessories need a season with the dress-up (`dressUp`) + a Disco path (d, lights, hide, or a disco-level star pack).
  const dressed = (parsed.h != null && parsed.h !== 'none') || parsed.a.length > 0
  if (dressed) {
    if (!discoSeason(season).dressUp) return { ok: false, reason: 'conflict' }
    const stars = resolveShareStars({
      disco: parsed.d,
      preset: parsed.p ?? undefined,
      stars: parsed.stars ?? undefined,
    })
    const discoCue =
      parsed.d || parsed.hide || lights.length > 0 || (stars != null && isDisco(stars))
    if (!discoCue) return { ok: false, reason: 'conflict' }
  }

  if (parsed.m) {
    const playlist = discoSeason(season).playlist
    if (!playlistHasTrack(playlist, parsed.m)) {
      return { ok: false, reason: 'conflict' }
    }
  }

  const state: AppliedShareState = {}
  if (parsed.t && isTheme(parsed.t)) state.theme = parsed.t
  if (parsed.x) state.xangaPanel = parsed.x
  // The default panel is left out of links, so a Xanga link without `x` means it.
  else if (parsed.t === 'xanga') state.xangaPanel = DEFAULT_XANGA_PANEL
  if (parsed.d) state.disco = true
  if (wantsSettings && parsed.s) state.season = parsed.s
  if (lights.length > 0) state.lights = lights
  if (parsed.h) state.hat = parsed.h
  if (parsed.a.length > 0) state.accessories = parsed.a
  if (parsed.m) state.trackId = parsed.m
  if (parsed.p) state.preset = parsed.p
  if (parsed.stars) state.stars = parsed.stars
  if (parsed.hide) state.hideText = true

  // Coherent settings imply Disco when lights/hide/hat/track ask for the stand.
  if (wantsSettings && (state.lights?.length || state.hideText || state.trackId || dressed)) {
    state.disco = true
  }
  if (state.disco) {
    // Toys without a season belong to the deployed one; no `h` means no hat, no `a` no accessories.
    state.season = season
    if (discoSeason(season).dressUp) {
      state.hat ??= 'none'
      state.accessories ??= []
    }
  }
  if (parsed.impliesDark && !state.theme) state.theme = 'dark'

  const kind = wantsSettings ? 'settings' : 'setup'
  return { ok: true, kind, state }
}

/** Whether a Xanga panel value should appear in the live URL (defaults omitted). */
export function liveXangaParam(side: XangaPanelValue): string | null {
  return side === DEFAULT_XANGA_PANEL ? null : side
}

function appendSetupParams(params: URLSearchParams, snapshot: ShareSnapshot) {
  // Live `x=` may linger after leaving Xanga; only re-add it from the snapshot
  // (default `right` omitted, same as live browsing).
  params.delete(URL_STATE_KEYS.x)
  if (snapshot.theme) params.set(URL_STATE_KEYS.t, snapshot.theme)
  if (snapshot.xangaPanel) {
    const x = liveXangaParam(snapshot.xangaPanel)
    if (x) params.set(URL_STATE_KEYS.x, x)
  }
}

/**
 * The link keys for the bio picture's look: `h` (the hat) and `a` (the accessories, when any).
 * A bare hat (`none`) is left out unless `keepNone`, for a page whose own look a link overrides.
 */
export function photoLookParams(
  look: { hat: WinterHatId; accessories: readonly AccessoryId[] },
  { keepNone = false } = {},
): Record<string, string> {
  const worn = serializeAccessories(look.accessories)
  return {
    ...(look.hat !== 'none' || keepNone ? { [URL_STATE_KEYS.h]: look.hat } : {}),
    ...(worn ? { [URL_STATE_KEYS.a]: worn } : {}),
  }
}

/**
 * Setup plus the sky. A snapshot can hold leftovers (a hat from last week, a
 * track from the other season), so only what's on screen goes in the link:
 * stars in the dark theme, party toys during Disco, and each toy only where
 * its season has it. The Default stars are written out, so the link also
 * turns off a recipient's own Disco.
 */
function appendSettingsParams(params: URLSearchParams, snapshot: ShareSnapshot) {
  appendSetupParams(params, snapshot)
  if (snapshot.theme !== 'dark') return

  if (snapshot.disco) {
    const season = discoSeason(snapshot.season ?? FEATURES.discoSeason)
    const { lights } = filterLightsForSeason(snapshot.lights ?? [], season.id)
    params.set(URL_STATE_KEYS.d, FLAG_ON)
    params.set(URL_STATE_KEYS.s, season.id)
    if (lights.length > 0) params.set(URL_STATE_KEYS.l, lights.join(','))
    if (season.dressUp) {
      const look = { hat: snapshot.hat ?? 'none', accessories: snapshot.accessories ?? [] }
      for (const [key, value] of Object.entries(photoLookParams(look))) params.set(key, value)
    }
    if (snapshot.trackId && playlistHasTrack(season.playlist, snapshot.trackId)) {
      params.set(URL_STATE_KEYS.m, snapshot.trackId)
    }
  }
  if (snapshot.preset) params.set(URL_STATE_KEYS.p, snapshot.preset)
  if (snapshot.stars) params.set(URL_STATE_KEYS.stars, snapshot.stars)
  if (snapshot.disco && snapshot.hideText) params.set(URL_STATE_KEYS.hide, FLAG_ON)
}

/**
 * Build a shareable URL for a scope. Page is path-only (no query, no hash).
 * Setup keeps live nav params + hash and adds theme / Xanga. Settings adds
 * the sky: stars and party. Unrelated query keys already in
 * `snapshot.search` are preserved for setup/settings.
 */
export function buildShareUrl(scope: ShareScope, snapshot: ShareSnapshot): string {
  const origin = snapshot.origin.replace(/\/$/, '')
  const pathname = snapshot.pathname.startsWith('/') ? snapshot.pathname : `/${snapshot.pathname}`

  if (scope === 'page') {
    return buildHref({ origin, pathname, search: '', hash: '' })
  }

  const params = readSearchParams(snapshot.search ?? '')
  // Drop any previous Share-only keys before writing this snapshot's.
  for (const key of SHARE_ONLY_KEYS) params.delete(key)

  if (scope === 'setup') appendSetupParams(params, snapshot)
  else appendSettingsParams(params, snapshot)

  const encoded = params.toString()
  return buildHref({
    origin,
    pathname,
    search: encoded ? `?${encoded}` : '',
    hash: snapshot.hash ?? '',
  })
}
