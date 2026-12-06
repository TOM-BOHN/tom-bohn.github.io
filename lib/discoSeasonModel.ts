import type { PlaylistId } from '@/lib/playlists'

/**
 * Disco seasons: one row per look Disco mode can take. The row says what's
 * the same kind of thing in every season (its playlist, its Lights tray, the
 * words in the star popover); the art for each lives in
 * components/starfield/seasons.tsx. `space` is the original look. The
 * deployed season is FEATURES.discoSeason (lib/features.ts). Client-safe (no
 * React, no DOM). Spec: docs/specs/star-controls.md (section 6e).
 */
export const DISCO_SEASONS = [
  {
    id: 'space',
    label: 'Space',
    emoji: '🪩',
    playlist: 'disco',
    /** What arrives with Disco, for the popover's note: "…the stars throw a party: <arrival>, and a DJ stand starts playing <music>." */
    arrival: 'a mirror ball drops in',
    music: 'music',
    /** The party lights on the DJ stand's Lights tray, in order, after Max stars and Hide text. */
    lights: [
      { id: 'spots', label: 'Spotlights' },
      { id: 'lasers', label: 'Lasers' },
      { id: 'floor', label: 'Dance floor' },
      { id: 'ship', label: 'Spaceship' },
      { id: 'aliens', label: 'Aliens' },
    ],
  },
  {
    id: 'winter',
    label: 'Winter',
    emoji: '🌕',
    playlist: 'winter',
    arrival: 'a big moon comes out',
    music: 'holiday music',
    lights: [
      { id: 'aurora', label: 'Aurora' },
      { id: 'snow', label: 'Snow' },
      { id: 'santa', label: 'Santa' },
      { id: 'friends', label: 'Holiday friends' },
    ],
  },
] as const satisfies readonly {
  id: string
  label: string
  emoji: string
  playlist: PlaylistId
  arrival: string
  music: string
  lights: readonly { id: string; label: string }[]
}[]

export type DiscoSeason = (typeof DISCO_SEASONS)[number]
export type DiscoSeasonId = DiscoSeason['id']

/** Every party light across the seasons. Ids are unique site-wide, so one effect map serves them all. */
export type PartyLightId = DiscoSeason['lights'][number]['id']

export const DISCO_SEASON_IDS: readonly DiscoSeasonId[] = DISCO_SEASONS.map((s) => s.id)

/** A season's row. */
export const discoSeason = (id: DiscoSeasonId): DiscoSeason => DISCO_SEASONS.find((s) => s.id === id)!
