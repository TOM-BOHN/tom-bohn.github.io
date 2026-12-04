/**
 * Site-wide feature switches. The site is a static export, so these are read
 * at build time: changing one takes a PR and a deploy.
 */
export const FEATURES = {
  /**
   * ✨ star controls in the dark theme (and, in later phases, Disco mode).
   * Off: no button, saved settings are ignored (not deleted), and visitors
   * see the default star field. Spec: docs/specs/star-controls.md.
   */
  starControls: true,
} as const
