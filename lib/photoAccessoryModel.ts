/**
 * Winter Disco bio-picture accessories: two rows of tiles under the profile
 * photo, one of beards and one of eyewear. Independent of the hat (and its
 * matching shirt): any hat, or none, can wear any accessories. Each row is
 * one slot, so the picture wears at most one beard and one eyewear or extra
 * (the second row also holds the eye patch and earmuffs). A row
 * longer than four tiles folds behind a More tile.
 * Client-safe (no React, no DOM). Spec: docs/specs/disco-seasons.md.
 */

/** The slots, in row order; `label` names each row's picker, `noun` its tiles. */
export const ACCESSORY_SLOTS = [
  { id: 'beard', label: 'Beard for the photo', noun: 'beards' },
  { id: 'eyewear', label: 'Eyewear and extras for the photo', noun: 'eyewear and extras' },
] as const
export type AccessorySlot = (typeof ACCESSORY_SLOTS)[number]['id']

export const PHOTO_ACCESSORIES = [
  { id: 'santa-beard', label: 'Santa beard', short: 'Santa', slot: 'beard' },
  { id: 'mustache', label: 'Handlebar mustache', short: 'Stache', slot: 'beard' },
  { id: 'viking', label: 'Viking beard', short: 'Viking', slot: 'beard' },
  { id: 'goatee', label: 'Goatee', short: 'Goatee', slot: 'beard' },
  { id: 'mutton-chops', label: 'Mutton chops', short: 'Chops', slot: 'beard' },
  { id: 'fu-manchu', label: 'Fu Manchu mustache', short: 'Manchu', slot: 'beard' },
  { id: 'wizard', label: 'Wizard beard', short: 'Wizard', slot: 'beard' },
  { id: 'chin-strap', label: 'Chin-strap beard', short: 'Strap', slot: 'beard' },
  { id: 'pirate', label: 'Pirate beard', short: 'Pirate', slot: 'beard' },
  { id: 'glasses', label: 'Glasses', short: 'Glasses', slot: 'eyewear' },
  { id: 'goggles', label: 'Ski goggles', short: 'Goggles', slot: 'eyewear' },
  { id: 'monocle', label: 'Monocle', short: 'Monocle', slot: 'eyewear' },
  { id: 'star-shades', label: 'Star sunglasses', short: 'Stars', slot: 'eyewear' },
  { id: 'disguise', label: 'Disguise glasses with nose, brows and mustache', short: 'Disguise', slot: 'eyewear' },
  { id: '3d-glasses', label: '3D glasses', short: '3D', slot: 'eyewear' },
  { id: 'heart-shades', label: 'Heart sunglasses', short: 'Hearts', slot: 'eyewear' },
  { id: 'eye-patch', label: 'Pirate eye patch', short: 'Patch', slot: 'eyewear' },
  { id: 'earmuffs', label: 'Earmuffs', short: 'Muffs', slot: 'eyewear' },
] as const satisfies readonly { id: string; label: string; short: string; slot: AccessorySlot }[]

export type AccessoryId = (typeof PHOTO_ACCESSORIES)[number]['id']

export const ACCESSORY_IDS: readonly AccessoryId[] = PHOTO_ACCESSORIES.map((accessory) => accessory.id)

export const isAccessoryId = (value: string): value is AccessoryId => (ACCESSORY_IDS as readonly string[]).includes(value)

const SLOT_OF = Object.fromEntries(PHOTO_ACCESSORIES.map((a) => [a.id, a.slot])) as Record<AccessoryId, AccessorySlot>

/** One row's tiles. */
export const accessoriesIn = (slot: AccessorySlot) => PHOTO_ACCESSORIES.filter((a) => a.slot === slot)

/** localStorage key (this browser only), beside `winter-bio-hat`. */
export const ACCESSORY_KEY = 'winter-bio-accessories'

/**
 * Known ids only, the first per slot, in picker order (so the same look is
 * always the same string). Unknown ids are dropped.
 */
export function normalizeAccessories(ids: readonly string[]): AccessoryId[] {
  const taken = new Set<AccessorySlot>()
  const kept = new Set<AccessoryId>()
  for (const id of ids) {
    if (!isAccessoryId(id) || taken.has(SLOT_OF[id])) continue
    taken.add(SLOT_OF[id])
    kept.add(id)
  }
  return ACCESSORY_IDS.filter((id) => kept.has(id))
}

/** The comma list saved in storage and Share links (`a=`); null or junk is none. */
export const parseAccessories = (raw: string | null | undefined): AccessoryId[] =>
  raw ? normalizeAccessories(raw.split(',').map((part) => part.trim())) : []

/** The stored / linked form; null when nothing is worn. */
export const serializeAccessories = (worn: readonly AccessoryId[]): string | null =>
  worn.length > 0 ? normalizeAccessories(worn).join(',') : null

/** Take an accessory off, or put it on in place of whatever shares its slot. */
export function toggleAccessory(worn: readonly AccessoryId[], id: AccessoryId): AccessoryId[] {
  if (worn.includes(id)) return worn.filter((other) => other !== id)
  return normalizeAccessories([id, ...worn.filter((other) => SLOT_OF[other] !== SLOT_OF[id])])
}

/**
 * Where each accessory sits on the photo card, tuned against
 * `public/images/profile.jpg` (a new photo means retuning, like the hats).
 * `x` / `y` place the drawing's viewBox center; `width` is its width. All are
 * % of the card (the photo is cropped a little at the sides, so x and width
 * are in card units, not image units).
 *
 * - Eyewear: the eye line is about 41.5% down, centered near 48% across.
 * - Beards: the upper lip is about 59% down; the jaw is about 50% wide. The
 *   full beards start at the cheeks, about 54.5% down.
 */
/**
 * Drawings traced in card space (their viewBox is the whole card): they fill
 * the card, stretching a little where the phone card is taller, so they stay
 * on the jaw, ears and eyes at both sizes.
 */
const FULL_CARD = { x: '50%', y: '50%', width: '100%', fill: true }

export const ACCESSORY_PLACEMENT: Record<AccessoryId, { x: string; y: string; width: string; fill?: boolean }> = {
  'santa-beard': { x: '47.7%', y: '72%', width: '60%' },
  mustache: { x: '47.7%', y: '60.2%', width: '44%' },
  viking: { x: '47.7%', y: '74.5%', width: '60%' },
  goatee: { x: '47.7%', y: '67.6%', width: '44%' },
  'mutton-chops': FULL_CARD,
  'fu-manchu': { x: '47.7%', y: '73.7%', width: '30%' },
  wizard: { x: '47.7%', y: '77%', width: '60%' },
  'chin-strap': FULL_CARD,
  pirate: { x: '47.7%', y: '74.5%', width: '60%' },
  glasses: { x: '48%', y: '41.5%', width: '50%' },
  goggles: { x: '48%', y: '41.5%', width: '62%' },
  monocle: { x: '35.8%', y: '41.6%', width: '19%' },
  'star-shades': { x: '48%', y: '41.5%', width: '54%' },
  disguise: { x: '48%', y: '49.7%', width: '50%' },
  '3d-glasses': { x: '48%', y: '41.5%', width: '50%' },
  'heart-shades': { x: '48%', y: '41.5%', width: '54%' },
  'eye-patch': FULL_CARD,
  earmuffs: FULL_CARD,
}
