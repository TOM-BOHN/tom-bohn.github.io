/**
 * Disco party extras (lights, hide text, DJ track) persisted for Share settings
 * apply. Client-safe types/helpers; storage writes go through localStore.
 * Spec: docs/specs/url-deep-link-state.md.
 */

import { DISCO_SEASONS, type DiscoSeasonId, type PartyLightId } from '@/lib/discoSeasonModel'
import { getPlaylist, type PlaylistId } from '@/lib/playlists'

export const PARTY_STORAGE_KEY = 'disco-party'
export const DISCO_TRACK_STORAGE_KEY = 'disco-track'
/** Same key as useStarControls (kept here so apply/Share don't import the hook). */
export const DISCO_SEASON_STORAGE_KEY = 'disco-season'
export const STARFIELD_STORAGE_KEY = 'starfield'

/** The DJ stand's Lights tray (spec star-controls.md, section 6b). Cleared when Disco ends. */
export type DiscoPartyState = {
  /** Page text faded out, so only the sky is left. */
  hideText: boolean
  /** Party lights switched on. */
  lights: readonly PartyLightId[]
}

export const PARTY_OFF: DiscoPartyState = { hideText: false, lights: [] }

/** Turn one party light on or off. */
export const toggleLight = (party: DiscoPartyState, id: PartyLightId): DiscoPartyState => ({
  ...party,
  lights: party.lights.includes(id) ? party.lights.filter((light) => light !== id) : [...party.lights, id],
})

const ALL_LIGHT_IDS: readonly PartyLightId[] = DISCO_SEASONS.flatMap((season) =>
  season.lights.map((light) => light.id),
)

export function isPartyLightId(value: string): value is PartyLightId {
  return (ALL_LIGHT_IDS as readonly string[]).includes(value)
}

function lightsForSeason(season: DiscoSeasonId): readonly PartyLightId[] {
  return DISCO_SEASONS.find((row) => row.id === season)?.lights.map((light) => light.id) ?? []
}

/** Drop unknown ids; flag when a known light belongs to another season. */
export function filterLightsForSeason(
  lights: readonly string[],
  season: DiscoSeasonId,
): { lights: PartyLightId[]; crossSeason: boolean } {
  const allowed = new Set(lightsForSeason(season))
  const kept: PartyLightId[] = []
  let crossSeason = false
  for (const id of lights) {
    if (!isPartyLightId(id)) continue
    if (allowed.has(id)) kept.push(id)
    else crossSeason = true
  }
  return { lights: kept, crossSeason }
}

export function normalizeParty(input: unknown): DiscoPartyState | null {
  if (typeof input !== 'object' || input === null) return null
  const raw = input as { hideText?: unknown; lights?: unknown }
  const lights = Array.isArray(raw.lights)
    ? raw.lights.filter((id): id is PartyLightId => typeof id === 'string' && isPartyLightId(id))
    : []
  return {
    hideText: raw.hideText === true,
    lights,
  }
}

/** Parse a storage string into party state (unknown ids dropped). */
export function parsePartyRaw(raw: string | null): DiscoPartyState {
  if (!raw) return PARTY_OFF
  try {
    const parsed = normalizeParty(JSON.parse(raw))
    if (!parsed || (!parsed.hideText && parsed.lights.length === 0)) return PARTY_OFF
    return parsed
  } catch {
    return PARTY_OFF
  }
}

/** Persist form: null means "clear the key" (defaults / party off). */
export function serializeParty(party: DiscoPartyState): string | null {
  if (!party.hideText && party.lights.length === 0) return null
  return JSON.stringify({ hideText: party.hideText, lights: [...party.lights] })
}

export function playlistHasTrack(playlist: PlaylistId, trackId: string): boolean {
  return getPlaylist(playlist).some((track) => track.id === trackId)
}

export function trackIndexInPlaylist(playlist: PlaylistId, trackId: string): number {
  return getPlaylist(playlist).findIndex((track) => track.id === trackId)
}
