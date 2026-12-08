/**
 * Winter Disco bio-hat choices: the picker beside the profile photo. Client-safe
 * (no React, no DOM). Spec: docs/specs/star-controls.md (section 6e, Winter hats).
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

/** localStorage key (this browser only), same pattern as `disco-season`. */
export const WINTER_HAT_KEY = 'winter-bio-hat'

/** The worn hat for an id, or null when None. */
export const wornWinterHat = (id: WinterHatId): WornWinterHatId | null => (id === 'none' ? null : id)

/**
 * Where each hat sits on the profile photo. `brim` is the Y of the hat's
 * bottom edge: the midline between the eyebrows and the hairline. Width spans
 * the head and oversizes each side by 10px (`calc`). Tuned against
 * `public/images/profile.jpg` at desktop and phone widths.
 */
export const WINTER_HAT_PLACEMENT: Record<
  WornWinterHatId,
  { brim: string; left: string; width: string }
> = {
  // Head ~72% of the frame at the temples, centered; +10px each side.
  // Brim Y: midline between eyebrows and hairline on profile.jpg.
  santa: { brim: '32%', left: 'calc(14% - 10px)', width: 'calc(72% + 20px)' },
  elf: { brim: '32%', left: 'calc(14% - 10px)', width: 'calc(72% + 20px)' },
  winter: { brim: '32%', left: 'calc(14% - 10px)', width: 'calc(72% + 20px)' },
}
