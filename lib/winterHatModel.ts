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
 * Where each hat sits on the profile photo, as shares of the framed image.
 * `brim` is the hairline Y (the overlay's bottom edge anchors there via CSS);
 * tuned against `public/images/profile.jpg` at desktop and phone widths.
 */
export const WINTER_HAT_PLACEMENT: Record<
  WornWinterHatId,
  { brim: string; left: string; width: string }
> = {
  santa: { brim: '15%', left: '12%', width: '74%' },
  elf: { brim: '14%', left: '11%', width: '76%' },
  winter: { brim: '17%', left: '14%', width: '70%' },
}
