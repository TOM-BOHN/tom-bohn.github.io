/**
 * Winter Disco bio-picture accessories: the Eyewear, Beards and Shirts rows
 * of the dress-up panel (PhotoDressPickers; the Hats row is lib/winterHatModel.ts,
 * quick outfits that set all four are lib/outfitModel.ts). Each row is one slot,
 * so the picture wears at most one of each. Client-safe (no React, no DOM). Spec:
 * docs/specs/disco-seasons.md.
 */

import { REFERENCE_FACE, eyeMid, type FacePoint } from '@/lib/faceModel'
import type { ShirtNeckline } from '@/lib/shirtModel'
import type { HatFaceArtId } from '@/lib/winterHatModel'

/**
 * The slots, in row order: top to bottom as they sit on the face, under the
 * Hats row (eyewear, beard, shirt). `label` names each row, `noun` one of its parts.
 */
export const ACCESSORY_SLOTS = [
  { id: 'eyewear', label: 'Eyewear', noun: 'eyewear' },
  { id: 'beard', label: 'Beards', noun: 'beard' },
  { id: 'shirt', label: 'Shirts', noun: 'shirt' },
] as const
export type AccessorySlot = (typeof ACCESSORY_SLOTS)[number]['id']

export const PHOTO_ACCESSORIES = [
  { id: 'santa-beard', label: 'Santa beard', short: 'Santa', slot: 'beard' },
  { id: 'mustache', label: 'Handlebar mustache', short: 'Stache', slot: 'beard' },
  { id: 'viking', label: 'Viking beard', short: 'Viking', slot: 'beard' },
  { id: 'icicle-beard', label: 'Jack Frost icicle beard', short: 'Frost', slot: 'beard' },
  { id: 'snowy-beard', label: 'Snowy lumberjack beard', short: 'Snowy', slot: 'beard' },
  { id: 'goatee', label: 'Goatee', short: 'Goatee', slot: 'beard' },
  { id: 'mutton-chops', label: 'Mutton chops', short: 'Chops', slot: 'beard' },
  { id: 'fu-manchu', label: 'Fu Manchu mustache', short: 'Manchu', slot: 'beard' },
  { id: 'wizard', label: 'Wizard beard', short: 'Wizard', slot: 'beard' },
  { id: 'chin-strap', label: 'Chin-strap beard', short: 'Strap', slot: 'beard' },
  { id: 'pirate', label: 'Pirate beard', short: 'Pirate', slot: 'beard' },
  { id: 'rudolph-nose', label: "Rudolph's red nose", short: 'Rudolph', slot: 'beard' },
  { id: 'tinsel-beard', label: 'Tinsel beard', short: 'Tinsel', slot: 'beard' },
  { id: 'snowman-face', label: 'Snowman face: carrot nose and coal smile', short: 'Carrot', slot: 'beard' },
  { id: 'glasses', label: 'Glasses', short: 'Glasses', slot: 'eyewear' },
  { id: 'goggles', label: 'Ski goggles', short: 'Goggles', slot: 'eyewear' },
  { id: 'monocle', label: 'Monocle', short: 'Monocle', slot: 'eyewear' },
  { id: 'snowflake-glasses', label: 'Snowflake glasses', short: 'Flakes', slot: 'eyewear' },
  { id: 'light-glasses', label: 'Christmas-light glasses', short: 'Lights', slot: 'eyewear' },
  { id: 'star-shades', label: 'Star sunglasses', short: 'Stars', slot: 'eyewear' },
  { id: 'disguise', label: 'Disguise glasses with nose, brows and mustache', short: 'Disguise', slot: 'eyewear' },
  { id: '3d-glasses', label: '3D glasses', short: '3D', slot: 'eyewear' },
  { id: 'heart-shades', label: 'Heart sunglasses', short: 'Hearts', slot: 'eyewear' },
  { id: 'eye-patch', label: 'Pirate eye patch', short: 'Patch', slot: 'eyewear' },
  { id: 'aviators', label: 'Aviator sunglasses', short: 'Aviators', slot: 'eyewear' },
  { id: 'peppermint-glasses', label: 'Peppermint candy glasses', short: 'Mint', slot: 'eyewear' },
  { id: 'ornament-glasses', label: 'Ornament glasses', short: 'Bauble', slot: 'eyewear' },
  { id: 'frosted-glasses', label: 'Frosted glasses', short: 'Frost', slot: 'eyewear' },
  { id: 'santa-suit', label: 'Santa suit', short: 'Santa', slot: 'shirt', neckline: 'v' },
  { id: 'elf-tunic', label: 'Elf tunic', short: 'Elf', slot: 'shirt', neckline: 'v' },
  { id: 'winter-sweater', label: 'Winter sweater', short: 'Sweater', slot: 'shirt', neckline: 'closed' },
  { id: 'reindeer-sweater', label: 'Reindeer sweater', short: 'Reindeer', slot: 'shirt', neckline: 'closed' },
  { id: 'tuxedo', label: 'Tuxedo with bow tie', short: 'Tux', slot: 'shirt', neckline: 'closed' },
  { id: 'hawaiian', label: 'Hawaiian shirt', short: 'Hawaii', slot: 'shirt', neckline: 'v' },
  { id: 'hockey-jersey', label: 'Hockey jersey', short: 'Hockey', slot: 'shirt', neckline: 'closed' },
  { id: 'flannel', label: 'Lumberjack flannel', short: 'Flannel', slot: 'shirt', neckline: 'v' },
  { id: 'pirate-coat', label: 'Pirate coat', short: 'Pirate', slot: 'shirt', neckline: 'v' },
  { id: 'wizard-robe', label: 'Wizard robe', short: 'Wizard', slot: 'shirt', neckline: 'v' },
  { id: 'scarf', label: 'Striped scarf', short: 'Scarf', slot: 'shirt', neckline: 'closed' },
  { id: 'light-up-sweater', label: 'Light-up holiday sweater', short: 'Lights', slot: 'shirt', neckline: 'closed' },
  { id: 'nutcracker-coat', label: 'Nutcracker coat', short: 'Soldier', slot: 'shirt', neckline: 'closed' },
  { id: 'puffer-jacket', label: 'Puffer ski jacket', short: 'Puffer', slot: 'shirt', neckline: 'closed' },
] as const satisfies readonly {
  id: string
  label: string
  short: string
  slot: AccessorySlot
  /** Shirts: which template it's drawn on (lib/shirtModel.ts); a new shirt must pick one. */
  neckline?: ShirtNeckline
}[]

type Accessory = (typeof PHOTO_ACCESSORIES)[number]
export type AccessoryId = Accessory['id']
/** The accessories in one row. */
export type AccessoryIdIn<S extends AccessorySlot> = Extract<Accessory, { slot: S }>['id']
export type ShirtAccessoryId = AccessoryIdIn<'shirt'>
/** Accessories drawn on the face (everything but shirts). */
export type FaceAccessoryId = Exclude<AccessoryId, ShirtAccessoryId>
/** Every drawing traced on the face inside the frame: face accessories and the face parts of hats. */
export type FaceArtId = FaceAccessoryId | HatFaceArtId

export const ACCESSORY_IDS: readonly AccessoryId[] = PHOTO_ACCESSORIES.map((accessory) => accessory.id)

export const isAccessoryId = (value: string): value is AccessoryId => (ACCESSORY_IDS as readonly string[]).includes(value)

const BY_ID = Object.fromEntries(PHOTO_ACCESSORIES.map((a) => [a.id, a])) as Record<AccessoryId, Accessory>

/** One row's tiles. */
export const accessoriesIn = (slot: AccessorySlot) => PHOTO_ACCESSORIES.filter((a) => a.slot === slot)

/** A shirt (drawn under the face, components/illustration/WinterShirts.tsx). */
export const isShirt = (id: AccessoryId): id is ShirtAccessoryId => BY_ID[id].slot === 'shirt'

/** A shirt's template: an open V or a closed neckline. */
export const necklineOf = (id: ShirtAccessoryId): ShirtNeckline => (BY_ID[id] as Extract<Accessory, { slot: 'shirt' }>).neckline

/** The shirt in a worn list, if any. */
export const wornShirt = (worn: readonly AccessoryId[]): ShirtAccessoryId | null => worn.find(isShirt) ?? null

/**
 * How the picture is built, bottom layer first: the shirt, then the beard,
 * then eyewear (so glasses sit over a beard's top). Hats go on top of all
 * three, their face parts included (the stage draws those last).
 */
export const LAYER_ORDER: readonly AccessorySlot[] = ['shirt', 'beard', 'eyewear']

const layerOf = (id: AccessoryId) => LAYER_ORDER.indexOf(BY_ID[id].slot)

/** A face drawing (beard or eyewear), not a shirt. */
export const isFaceAccessory = (id: AccessoryId): id is FaceAccessoryId => !isShirt(id)

/** The face drawings in a worn list (shirts left out), bottom layer first. */
export const wornFaceArt = (worn: readonly AccessoryId[]): FaceAccessoryId[] =>
  worn
    .filter(isFaceAccessory)
    .sort((a, b) => layerOf(a) - layerOf(b))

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
    if (!isAccessoryId(id) || taken.has(BY_ID[id].slot)) continue
    taken.add(BY_ID[id].slot)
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

/** Put an accessory on in its slot, in place of whatever was there; null takes the slot's off. */
export function wearInSlot(worn: readonly AccessoryId[], slot: AccessorySlot, id: AccessoryId | null): AccessoryId[] {
  return normalizeAccessories([...(id ? [id] : []), ...worn.filter((other) => BY_ID[other].slot !== slot)])
}

/** What a slot's dial shows: the accessory worn there, or None. */
export const wornIn = (worn: readonly AccessoryId[], slot: AccessorySlot): AccessoryId | 'none' =>
  worn.find((id) => BY_ID[id].slot === slot) ?? 'none'

/**
 * Where a face drawing sits, on REFERENCE_FACE (lib/faceModel.ts), in % of
 * the card: `at` is the drawing's viewBox center, `width` its width. `fill`
 * drawings are traced in card space and cover the whole card. The stage moves
 * every one onto the photo's face with FACE_FIT.
 */
type FacePlacement = { at: FacePoint; width: number } | { fill: true }

/** Traced in card space (CARD_VIEWBOX, the whole card). */
const FILL = { fill: true } as const

const EYE_LINE = eyeMid(REFERENCE_FACE)

/** Eyewear centered on the eye line (`dy` % lower), `width` % wide. */
const onEyes = (width: number, dy = 0): FacePlacement => ({ at: { x: EYE_LINE.x, y: EYE_LINE.y + dy }, width })

/** Beards and mustaches centered under the nose, at `y` % down. */
const underNose = (y: number, width: number): FacePlacement => ({ at: { x: REFERENCE_FACE.upperLip.x, y }, width })

export const FACE_ART_PLACEMENT: Record<FaceArtId, FacePlacement> = {
  'santa-beard': underNose(67, 60),
  mustache: underNose(60.2, 44),
  viking: underNose(69.5, 60),
  goatee: underNose(67.6, 44),
  'mutton-chops': FILL,
  'fu-manchu': underNose(73.7, 30),
  wizard: underNose(70.5, 60),
  'chin-strap': FILL,
  pirate: underNose(69.5, 60),
  'icicle-beard': underNose(67, 60),
  'snowy-beard': underNose(69.5, 60),
  // On the tip of his nose, a little above its bottom.
  'rudolph-nose': { at: { x: REFERENCE_FACE.noseBottom.x, y: REFERENCE_FACE.noseBottom.y - 2.5 }, width: 17 },
  'tinsel-beard': underNose(69.5, 60),
  'snowman-face': underNose(60, 56),
  glasses: onEyes(50),
  goggles: onEyes(62),
  monocle: { at: REFERENCE_FACE.eyes.left, width: 19 },
  'star-shades': onEyes(64),
  disguise: onEyes(50, 8.2),
  '3d-glasses': onEyes(50),
  'heart-shades': onEyes(60),
  'eye-patch': FILL,
  aviators: onEyes(58, 1),
  'snowflake-glasses': onEyes(54),
  'light-glasses': onEyes(54),
  'peppermint-glasses': onEyes(52),
  'ornament-glasses': onEyes(52),
  'frosted-glasses': onEyes(50),
  'elf-ears': FILL,
  earmuffs: FILL,
}
