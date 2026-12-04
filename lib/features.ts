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
} as const
