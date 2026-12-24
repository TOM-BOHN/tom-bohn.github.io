import type { DiscoSeasonId } from '@/lib/discoSeasonModel'

/**
 * Site-wide feature switches. The site is a static export, so these are read
 * at build time: changing one takes a PR and a deploy.
 */
export const FEATURES = {
  /**
   * ✨ star controls and Disco mode in the dark theme.
   * Off: no button, saved settings are ignored (not deleted), and visitors
   * see the default star field. Spec: docs/specs/star-controls.md.
   */
  starControls: true,
  /**
   * DJ stand in Disco mode: the Disco playlist (data/music.json), the Lights
   * tray (party lights, Max stars, Hide text) and "Party's over". Needs
   * starControls. Off: Disco keeps the mirror ball, with no stand and no audio.
   */
  djStand: true,
  /**
   * The Disco season visitors get (DISCO_SEASONS in lib/discoSeasonModel.ts):
   * `space` (mirror ball, aliens) or `winter` (moon, holiday party). Flip it
   * with a PR and a deploy. Winter runs through January 31, 2027 (owner's call).
   * Spec: docs/specs/disco-seasons.md.
   */
  discoSeason: 'winter' as DiscoSeasonId,
  /**
   * A Space / Winter picker in the star popover, so visitors can pick a
   * season; it stays on at launch (owner's call). The choice is saved in the
   * visitor's browser. Off: the picker is gone and everyone gets discoSeason.
   */
  seasonPicker: true,
  /**
   * The holiday card (/greetings/) in the footer's page list. Off: the
   * footer link goes, but the page stays up so links already sent still
   * work. On through January 31, 2027 (owner's call). Spec: docs/specs/greeting-card.md.
   */
  greetingsCard: true,
} as const
