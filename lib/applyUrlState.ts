/**
 * Apply a validated Share link: save the look it carries (theme, Xanga panel,
 * stars, season, hat, accessories, party, track), then strip the Share-only keys from the
 * address bar. Client-only. Spec: docs/specs/url-deep-link-state.md.
 */

import { writeStorage } from '@/lib/localStore'
import {
  DISCO_SEASON_STORAGE_KEY,
  DISCO_TRACK_STORAGE_KEY,
  PARTY_STORAGE_KEY,
  STARFIELD_STORAGE_KEY,
  serializeParty,
} from '@/lib/discoPartyModel'
import { ACCESSORY_KEY, serializeAccessories } from '@/lib/photoAccessoryModel'
import { isDefaultStars } from '@/lib/starfieldModel'
import { resolveShareStars } from '@/lib/starsUrl'
import { THEME_STORAGE_KEY } from '@/lib/theme'
import { replaceSearch, replaceUrlParam } from '@/lib/urlHistory'
import {
  URL_STATE_KEYS,
  XANGA_PANEL_LAST_VISIBLE_KEY,
  XANGA_PANEL_STORAGE_KEY,
  liveXangaParam,
  stripShareOnlyParams,
  type AppliedShareState,
} from '@/lib/urlState'
import { WINTER_HAT_KEY } from '@/lib/winterHatModel'

/** Drop the Share-only keys (plain page keys stay). All a conflicting link gets. */
export function stripShareOnlyFromLocation(keep: readonly string[] = []) {
  const { search } = window.location
  const next = stripShareOnlyParams(search, keep)
  if (next !== search) replaceSearch(next)
}

/** Save what the link carries; anything it leaves out stays the visitor's own. */
export function applyShare(state: AppliedShareState) {
  if (state.theme) {
    writeStorage(THEME_STORAGE_KEY, state.theme)
    document.documentElement.setAttribute('data-theme', state.theme)
  }
  if (state.xangaPanel) {
    writeStorage(XANGA_PANEL_STORAGE_KEY, state.xangaPanel)
    if (state.xangaPanel !== 'hide') writeStorage(XANGA_PANEL_LAST_VISIBLE_KEY, state.xangaPanel)
    // The live key, with the default panel left out.
    replaceUrlParam(URL_STATE_KEYS.x, liveXangaParam(state.xangaPanel))
  }

  if (state.season) writeStorage(DISCO_SEASON_STORAGE_KEY, state.season)
  if (state.hat) writeStorage(WINTER_HAT_KEY, state.hat)
  if (state.accessories) writeStorage(ACCESSORY_KEY, serializeAccessories(state.accessories))
  if (state.trackId) writeStorage(DISCO_TRACK_STORAGE_KEY, state.trackId)
  if (state.disco) {
    writeStorage(PARTY_STORAGE_KEY, serializeParty({ hideText: Boolean(state.hideText), lights: state.lights ?? [] }))
  }
  // Last: past Disco's threshold this starts the party, which reads the rest.
  const stars = resolveShareStars(state)
  if (stars) writeStorage(STARFIELD_STORAGE_KEY, isDefaultStars(stars) ? null : JSON.stringify(stars))

  stripShareOnlyFromLocation()
}
