/**
 * Winter Disco bio-picture hats: the Hats row under the profile photo (and
 * the hat half of each quick outfit, lib/outfitModel.ts). A hat is a drawing
 * above the brim that may spill past the frame (`brim`), a drawing traced on
 * the face inside the frame (`face`, components/illustration/PhotoAccessories.tsx),
 * or both (the elf hat brings elf ears). Shirts are their own row
 * (lib/photoAccessoryModel.ts, drawn from lib/shirtModel.ts). Client-safe (no React, no DOM). Spec:
 * docs/specs/disco-seasons.md.
 */

/** Hat parts traced on the face, inside the frame. */
export type HatFaceArtId = 'elf-ears' | 'earmuffs'

export const WINTER_HATS = [
  { id: 'santa', label: 'Santa hat', short: 'Santa', brim: true },
  { id: 'elf', label: 'Elf hat and ears', short: 'Elf', brim: true, face: 'elf-ears' },
  { id: 'winter', label: 'Winter hat', short: 'Winter', brim: true },
  { id: 'reindeer', label: 'Reindeer antlers and ears', short: 'Reindeer', brim: true },
  { id: 'trapper', label: 'Trapper hat with ear flaps', short: 'Trapper', brim: true },
  { id: 'tree', label: 'Christmas tree hat', short: 'Tree', brim: true },
  { id: 'viking-helmet', label: 'Viking helmet', short: 'Viking', brim: true },
  { id: 'pirate', label: 'Pirate hat', short: 'Pirate', brim: true },
  { id: 'wizard', label: 'Wizard hat', short: 'Wizard', brim: true },
  { id: 'top-hat', label: 'Top hat', short: 'Top hat', brim: true },
  { id: 'earmuffs', label: 'Earmuffs', short: 'Muffs', face: 'earmuffs' },
  { id: 'nutcracker', label: 'Nutcracker shako', short: 'Shako', brim: true },
  { id: 'ice-crown', label: 'Ice crown', short: 'Crown', brim: true },
  { id: 'gingerbread', label: 'Gingerbread house hat', short: 'Ginger', brim: true },
] as const satisfies readonly { id: string; label: string; short: string; brim?: true; face?: HatFaceArtId }[]

type WinterHat = (typeof WINTER_HATS)[number]

/** Hats drawn above the brim (components/illustration/WinterHats.tsx): those marked `brim`. */
export type BrimHatId = Extract<WinterHat, { brim: true }>['id']

export type WinterHatId = 'none' | WinterHat['id']

export const WINTER_HAT_IDS: readonly WinterHatId[] = ['none', ...WINTER_HATS.map((hat) => hat.id)]

/** localStorage key (this browser only), same pattern as `disco-season`. */
export const WINTER_HAT_KEY = 'winter-bio-hat'

const isBrimHat = (hat: WinterHat): hat is Extract<WinterHat, { brim: true }> => 'brim' in hat

/** What a hat draws: its brim drawing and its face drawing, either optional. Null for None. */
export function hatLook(id: WinterHatId): { brim?: BrimHatId; face?: HatFaceArtId } | null {
  const hat = WINTER_HATS.find((h) => h.id === id)
  if (!hat) return null
  return { brim: isBrimHat(hat) ? hat.id : undefined, face: 'face' in hat ? hat.face : undefined }
}

type HatFit = { brim: string; left: string; width: string }

/**
 * The hats' bottom edges sit at `brim`, about ⅔ of the way down from the
 * hairline toward the eyebrows (⅓ up from the brows); `left` and `width`
 * size the drawing, recentered on the head (tuned against
 * `public/images/profile.jpg`).
 */
const BRIM = '33%'

/** The Santa fit: 4% larger than the head, so a brim or band spans it. */
const SANTA_FIT: HatFit = { brim: BRIM, left: 'calc(12.56% - 10.4px)', width: 'calc(74.88% + 20.8px)' }

/** The elf fit: 10% larger, so a wide brim covers the temples and the crown the hair. */
const ELF_FIT: HatFit = { brim: BRIM, left: 'calc(10.4% - 11px)', width: 'calc(79.2% + 22px)' }

/** Per-hat fit on the profile photo. */
export const WINTER_HAT_PLACEMENT: Record<BrimHatId, HatFit> = {
  santa: SANTA_FIT,
  elf: ELF_FIT,
  // The knit brim reads at head width about 22% smaller.
  winter: { brim: BRIM, left: 'calc(21.773% - 7.84px)', width: 'calc(56.454% + 15.68px)' },
  reindeer: SANTA_FIT,
  trapper: SANTA_FIT,
  tree: SANTA_FIT,
  'viking-helmet': SANTA_FIT,
  // A tricorn's brim reaches past the head.
  pirate: ELF_FIT,
  wizard: ELF_FIT,
  'top-hat': ELF_FIT,
  nutcracker: SANTA_FIT,
  'ice-crown': SANTA_FIT,
  gingerbread: SANTA_FIT,
}
