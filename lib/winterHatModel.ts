/**
 * Winter Disco bio-hat choices: the picker beside the profile photo. Client-safe
 * (no React, no DOM). Spec: docs/specs/disco-seasons.md.
 */

export const WINTER_HATS = [
  { id: 'none', label: 'No hat', short: 'None' },
  { id: 'santa', label: 'Santa hat', short: 'Santa' },
  { id: 'elf', label: 'Elf hat', short: 'Elf' },
  { id: 'winter', label: 'Winter hat', short: 'Winter' },
] as const

export type WinterHatId = (typeof WINTER_HATS)[number]['id']
export type WornWinterHatId = Exclude<WinterHatId, 'none'>

export const WINTER_HAT_IDS: readonly WinterHatId[] = WINTER_HATS.map((hat) => hat.id)

export const isWinterHatId = (value: string): value is WinterHatId => (WINTER_HAT_IDS as readonly string[]).includes(value)

/** localStorage key (this browser only), same pattern as `disco-season`. */
export const WINTER_HAT_KEY = 'winter-bio-hat'

/** The worn hat for an id, or null when None. */
export const wornWinterHat = (id: WinterHatId): WornWinterHatId | null => (id === 'none' ? null : id)

/**
 * Per-hat fit on the profile photo (tuned against `public/images/profile.jpg`).
 *
 * `brim` is the Y of the hat's bottom edge: about ⅔ of the way down from the
 * hairline toward the eyebrows (⅓ up from the brows).
 *
 * Width is custom per hat (same numbers for now — the drawings map the
 * head-fit band to nearly the full viewBox):
 * - Santa / Elf: overall size so the colored cone reads at head width.
 * - Winter: overall size so the knit brim reads at head width.
 */
export const WINTER_HAT_PLACEMENT: Record<
  WornWinterHatId,
  { brim: string; left: string; width: string }
> = {
  // Santa: 4% larger than the shared head-fit, recentered.
  santa: { brim: '33%', left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' },
  // Elf: 10% larger than the shared head-fit, recentered.
  elf: { brim: '33%', left: 'calc(10.4% - 11px)', width: 'calc(79.2% + 22px)' },
  // Winter knit brim: ~22% smaller than the shared head-fit, recentered.
  winter: { brim: '33%', left: 'calc(21.773% - 7.84px)', width: 'calc(56.454% + 15.68px)' },
}

/**
 * Shared shirt silhouette, traced from `profile.jpg` (path units: % of the
 * photo card). Outfit fills (Santa / elf / blue ugly sweater) paint inside
 * this path in `WinterShirts.tsx`.
 *
 * - `nudgeYPx`: shoulder/V up (−) / down (+), pixels; hem stays at the frame bottom.
 * - `vDepthPx`: V apex deeper (+) / shallower (−), pixels.
 */
export const WINTER_SHIRT_OUTLINE = {
  /** Left shoulder: frame edge → neck join. */
  leftShoulder: { edge: { x: 0, y: 91.5 }, neck: { x: 29, y: 81.5 } },
  /** Right shoulder: neck join → frame edge. */
  rightShoulder: { neck: { x: 69, y: 80.5 }, edge: { x: 100, y: 94.5 } },
  /** Open collar V (inner neckline). */
  v: {
    left: { x: 41.5, y: 90.5 },
    apex: { x: 50, y: 97.5 },
    right: { x: 58.5, y: 90.5 },
  },
  /** Whole outline vertical nudge in px (negative = up). */
  nudgeYPx: -23,
  /** Extra V depth in px (positive = deeper). */
  vDepthPx: 15,
} as const
