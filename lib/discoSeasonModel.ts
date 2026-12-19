import type { PlaylistId } from '@/lib/playlists'

/**
 * Disco seasons: one row per look Disco mode can take. The row says what's
 * the same kind of thing in every season (its playlist, its Lights tray, the
 * words in the star popover); the art for each lives in
 * components/starfield/seasons.tsx. `space` is the original look. The
 * deployed season is FEATURES.discoSeason (lib/features.ts). Client-safe (no
 * React, no DOM). Spec: docs/specs/disco-seasons.md.
 */

/**
 * A row of a season's Lights tray. `wideOnly`: the light only shows where
 * there's room beside the text column, so on narrower screens its button and
 * its art (both `data-wide-only`) hide (app/dj-stand.css).
 */
interface LightRow {
  id: string
  label: string
  wideOnly?: boolean
}

export const DISCO_SEASONS = [
  {
    id: 'space',
    label: 'Space',
    emoji: '🪩',
    playlist: 'disco',
    /** Hang beside the page title when there's room; otherwise the top-right corner. */
    anchorBesideTitle: true,
    /** What arrives with Disco, for the popover's note: "…the stars throw a party: <arrival>, and a DJ stand starts playing <music>." */
    arrival: 'a mirror ball drops in',
    music: 'music',
    /** The party lights in words, for the Home page's Disco mode card. */
    lightsTour: 'spotlights, lasers, a glowing dance floor, a flying saucer and a crew of dancing aliens',
    /** Whether the bio picture can be dressed up: hats, eyewear, beards, shirts (PhotoDressPhoto, PhotoDressPickers). */
    dressUp: false,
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
    emoji: '❄️',
    playlist: 'winter',
    /** A moon belongs in the sky to the right, not beside the title. */
    anchorBesideTitle: false,
    arrival: 'a big moon comes out',
    music: 'holiday music',
    lightsTour: 'an aurora, falling snow, Santa’s sleigh, Christmas trees, parachuting elves and a crew of dancing friends',
    dressUp: true,
    lights: [
      { id: 'aurora', label: 'Aurora' },
      { id: 'snow', label: 'Snow' },
      { id: 'santa', label: 'Santa' },
      { id: 'trees', label: 'Trees', wideOnly: true },
      { id: 'friends', label: 'Friends' },
      { id: 'elves', label: 'Elves' },
    ],
  },
] as const satisfies readonly {
  id: string
  label: string
  emoji: string
  playlist: PlaylistId
  anchorBesideTitle: boolean
  arrival: string
  music: string
  lightsTour: string
  dressUp: boolean
  lights: readonly LightRow[]
}[]

export type DiscoSeason = (typeof DISCO_SEASONS)[number]
export type DiscoSeasonId = DiscoSeason['id']

/** Every party light across the seasons. Ids are unique site-wide, so one effect map serves them all. */
export type PartyLightId = DiscoSeason['lights'][number]['id']

/** A season's Lights tray row, with its id narrowed to the known lights. */
export type PartyLight = LightRow & { id: PartyLightId }

/** A season's Lights tray rows, widened from the const table so optional fields (`wideOnly`) can be read. */
export const seasonLights = (season: DiscoSeason): readonly PartyLight[] => season.lights

export const DISCO_SEASON_IDS: readonly DiscoSeasonId[] = DISCO_SEASONS.map((s) => s.id)

/** A season's row. */
export const discoSeason = (id: DiscoSeasonId): DiscoSeason => DISCO_SEASONS.find((s) => s.id === id)!
