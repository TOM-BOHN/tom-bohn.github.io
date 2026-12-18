/**
 * Winter Disco bio-picture accessories: the second picker beside the profile
 * photo. Independent of the hat (and its matching shirt): any hat, or none,
 * can wear any accessories. Each accessory fills one face slot, so the
 * picture wears at most one per slot (glasses replace goggles, a beard
 * replaces a mustache). Client-safe (no React, no DOM). Spec:
 * docs/specs/disco-seasons.md.
 */

export const ACCESSORY_SLOTS = ['eyes', 'mouth'] as const
export type AccessorySlot = (typeof ACCESSORY_SLOTS)[number]

export const PHOTO_ACCESSORIES = [
  { id: 'beard', label: 'Santa beard', short: 'Beard', slot: 'mouth' },
  { id: 'mustache', label: 'Handlebar mustache', short: 'Stache', slot: 'mouth' },
  { id: 'glasses', label: 'Glasses', short: 'Glasses', slot: 'eyes' },
  { id: 'goggles', label: 'Ski goggles', short: 'Goggles', slot: 'eyes' },
  { id: 'monocle', label: 'Monocle', short: 'Monocle', slot: 'eyes' },
] as const satisfies readonly { id: string; label: string; short: string; slot: AccessorySlot }[]

export type AccessoryId = (typeof PHOTO_ACCESSORIES)[number]['id']

export const ACCESSORY_IDS: readonly AccessoryId[] = PHOTO_ACCESSORIES.map((accessory) => accessory.id)

export const isAccessoryId = (value: string): value is AccessoryId => (ACCESSORY_IDS as readonly string[]).includes(value)

const SLOT_OF = Object.fromEntries(PHOTO_ACCESSORIES.map((a) => [a.id, a.slot])) as Record<AccessoryId, AccessorySlot>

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
 * - Eyes: the eye line is about 41.5% down, centered near 48% across.
 * - Mouth: the upper lip is about 59% down; the jaw is about 50% wide.
 */
export const ACCESSORY_PLACEMENT: Record<AccessoryId, { x: string; y: string; width: string }> = {
  beard: { x: '47.7%', y: '72%', width: '60%' },
  mustache: { x: '47.7%', y: '57.8%', width: '44%' },
  glasses: { x: '48%', y: '41.5%', width: '50%' },
  goggles: { x: '48%', y: '41.5%', width: '62%' },
  monocle: { x: '35.8%', y: '41.6%', width: '15.5%' },
}
