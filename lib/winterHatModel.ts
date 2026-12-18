/**
 * Winter Disco bio-picture hats: the Hats row under the profile photo (and
 * the hat half of each quick outfit, lib/outfitModel.ts). A hat is a drawing
 * above the brim that may spill past the frame (`brim`), a drawing traced on
 * the face inside the frame (`face`, components/illustration/PhotoAccessories.tsx),
 * or both (the elf hat brings elf ears). Shirts are their own row now
 * (lib/photoAccessoryModel.ts). Client-safe (no React, no DOM). Spec:
 * docs/specs/disco-seasons.md.
 */

/** Hats drawn above the brim (components/illustration/WinterHats.tsx). */
export type BrimHatId = 'santa' | 'elf' | 'winter' | 'reindeer' | 'pirate' | 'wizard' | 'top-hat'

/** Hat parts traced on the face, inside the frame. */
export type HatFaceArtId = 'elf-ears' | 'earmuffs'

export const WINTER_HATS = [
  { id: 'santa', label: 'Santa hat', short: 'Santa', brim: 'santa' },
  { id: 'elf', label: 'Elf hat and ears', short: 'Elf', brim: 'elf', face: 'elf-ears' },
  { id: 'winter', label: 'Winter hat', short: 'Winter', brim: 'winter' },
  { id: 'reindeer', label: 'Reindeer antlers and ears', short: 'Reindeer', brim: 'reindeer' },
  { id: 'pirate', label: 'Pirate hat', short: 'Pirate', brim: 'pirate' },
  { id: 'wizard', label: 'Wizard hat', short: 'Wizard', brim: 'wizard' },
  { id: 'top-hat', label: 'Top hat', short: 'Top hat', brim: 'top-hat' },
  { id: 'earmuffs', label: 'Earmuffs', short: 'Muffs', face: 'earmuffs' },
] as const satisfies readonly { id: string; label: string; short: string; brim?: BrimHatId; face?: HatFaceArtId }[]

export type WornWinterHatId = (typeof WINTER_HATS)[number]['id']
export type WinterHatId = 'none' | WornWinterHatId

export const WINTER_HAT_IDS: readonly WinterHatId[] = ['none', ...WINTER_HATS.map((hat) => hat.id)]

export const isWinterHatId = (value: string): value is WinterHatId => (WINTER_HAT_IDS as readonly string[]).includes(value)

/** localStorage key (this browser only), same pattern as `disco-season`. */
export const WINTER_HAT_KEY = 'winter-bio-hat'

/** What a hat draws: its brim drawing and its face drawing, either optional. Null for None. */
export const hatLook = (id: WinterHatId): { brim?: BrimHatId; face?: HatFaceArtId } | null =>
  WINTER_HATS.find((hat) => hat.id === id) ?? null

/** The shirt drawings (components/illustration/WinterShirts.tsx). */
export type WinterShirtStyle =
  | 'santa'
  | 'elf'
  | 'winter'
  | 'reindeer'
  | 'tuxedo'
  | 'hawaiian'
  | 'hockey'
  | 'flannel'
  | 'pirate'
  | 'wizard'
  | 'scarf'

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
export const WINTER_HAT_PLACEMENT: Record<BrimHatId, { brim: string; left: string; width: string }> = {
  // Santa: 4% larger than the shared head-fit, recentered.
  santa: { brim: '33%', left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' },
  // Elf: 10% larger than the shared head-fit, recentered.
  elf: { brim: '33%', left: 'calc(10.4% - 11px)', width: 'calc(79.2% + 22px)' },
  // Winter knit brim: ~22% smaller than the shared head-fit, recentered.
  winter: { brim: '33%', left: 'calc(21.773% - 7.84px)', width: 'calc(56.454% + 15.68px)' },
  // Reindeer headband: the Santa fit, so the band sits like a brim.
  reindeer: { brim: '33%', left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' },
  // Pirate tricorn: the brim reaches past the head, as a tricorn does.
  pirate: { brim: '33%', left: 'calc(10.4% - 11px)', width: 'calc(79.2% + 22px)' },
  // Wizard: the Santa fit; the brim spans the head.
  wizard: { brim: '33%', left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' },
  // Top hat: the Santa fit; its crown is narrower than its brim.
  'top-hat': { brim: '33%', left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' },
}

/**
 * Shared shirt silhouette, traced from `profile.jpg` (path units: % of the
 * photo card). Shirt fills (Santa / elf / blue ugly sweater) paint inside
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
  /** A closed neckline's curve control: neck join to neck join, just under the chin. */
  closed: { x: 49, y: 95 },
  /** Whole outline vertical nudge in px (negative = up). */
  nudgeYPx: -23,
  /** Extra V depth in px (positive = deeper). */
  vDepthPx: 15,
} as const
