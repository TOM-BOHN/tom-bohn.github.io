/**
 * Winter Disco bio-picture accessories: the Beards, Eyewear and Shirts rows
 * under the profile photo (the Hats row is lib/winterHatModel.ts; quick
 * outfits that set all four are lib/outfitModel.ts). Each row is one slot, so
 * the picture wears at most one of each; a row longer than four tiles folds
 * behind a More tile. Client-safe (no React, no DOM). Spec:
 * docs/specs/disco-seasons.md.
 */

import { REFERENCE_FACE, eyeMid, type FacePoint } from '@/lib/faceModel'
import type { WinterShirtStyle } from '@/lib/shirtModel'
import type { HatFaceArtId } from '@/lib/winterHatModel'

/**
 * The slots, in row order: top to bottom as they sit on the face, under the
 * Hats row (eyewear, beard, shirt). `label` names each row, `noun` its tiles.
 */
export const ACCESSORY_SLOTS = [
  { id: 'eyewear', label: 'Eyewear', noun: 'glasses' },
  { id: 'beard', label: 'Beards', noun: 'beards' },
  { id: 'shirt', label: 'Shirts', noun: 'shirts' },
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
  { id: 'santa-suit', label: 'Santa suit', short: 'Santa', slot: 'shirt', shirt: 'santa' },
  { id: 'elf-tunic', label: 'Elf tunic', short: 'Elf', slot: 'shirt', shirt: 'elf' },
  { id: 'winter-sweater', label: 'Winter sweater', short: 'Sweater', slot: 'shirt', shirt: 'winter' },
  { id: 'reindeer-sweater', label: 'Reindeer sweater', short: 'Reindeer', slot: 'shirt', shirt: 'reindeer' },
  { id: 'tuxedo', label: 'Tuxedo with bow tie', short: 'Tux', slot: 'shirt', shirt: 'tuxedo' },
  { id: 'hawaiian', label: 'Hawaiian shirt', short: 'Hawaii', slot: 'shirt', shirt: 'hawaiian' },
  { id: 'hockey-jersey', label: 'Hockey jersey', short: 'Hockey', slot: 'shirt', shirt: 'hockey' },
  { id: 'flannel', label: 'Lumberjack flannel', short: 'Flannel', slot: 'shirt', shirt: 'flannel' },
  { id: 'pirate-coat', label: 'Pirate coat', short: 'Pirate', slot: 'shirt', shirt: 'pirate' },
  { id: 'wizard-robe', label: 'Wizard robe', short: 'Wizard', slot: 'shirt', shirt: 'wizard' },
  { id: 'scarf', label: 'Striped scarf', short: 'Scarf', slot: 'shirt', shirt: 'scarf' },
] as const satisfies readonly {
  id: string
  label: string
  short: string
  slot: AccessorySlot
  shirt?: WinterShirtStyle
}[]

type Accessory = (typeof PHOTO_ACCESSORIES)[number]
export type AccessoryId = Accessory['id']
export type ShirtAccessoryId = Extract<Accessory, { slot: 'shirt' }>['id']
/** Accessories drawn on the face (everything but shirts). */
export type FaceAccessoryId = Exclude<AccessoryId, ShirtAccessoryId>
/** Every drawing traced on the face inside the frame: face accessories and the face parts of hats. */
export type FaceArtId = FaceAccessoryId | HatFaceArtId

export const ACCESSORY_IDS: readonly AccessoryId[] = PHOTO_ACCESSORIES.map((accessory) => accessory.id)

export const isAccessoryId = (value: string): value is AccessoryId => (ACCESSORY_IDS as readonly string[]).includes(value)

const BY_ID = Object.fromEntries(PHOTO_ACCESSORIES.map((a) => [a.id, a])) as Record<AccessoryId, Accessory>

/** One row's tiles. */
export const accessoriesIn = (slot: AccessorySlot) => PHOTO_ACCESSORIES.filter((a) => a.slot === slot)

/** The shirt drawing an accessory is, or null for a face drawing. */
export const shirtOf = (id: AccessoryId): WinterShirtStyle | null => {
  const item = BY_ID[id]
  return 'shirt' in item ? item.shirt : null
}

/** The shirt drawing a worn list asks for, if any. */
export const wornShirt = (worn: readonly AccessoryId[]): WinterShirtStyle | null =>
  worn.map(shirtOf).find((shirt) => shirt != null) ?? null

/**
 * How the picture is built, bottom layer first: the shirt, then the beard,
 * then eyewear (so glasses sit over a beard's top). Hats go on top of all
 * three, their face parts included (the stage draws those last).
 */
export const LAYER_ORDER: readonly AccessorySlot[] = ['shirt', 'beard', 'eyewear']

const layerOf = (id: AccessoryId) => LAYER_ORDER.indexOf(BY_ID[id].slot)

/** A face drawing (beard or eyewear), not a shirt. */
export const isFaceAccessory = (id: AccessoryId): id is FaceAccessoryId => BY_ID[id].slot !== 'shirt'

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

/** Take an accessory off, or put it on in place of whatever shares its slot. */
export function toggleAccessory(worn: readonly AccessoryId[], id: AccessoryId): AccessoryId[] {
  if (worn.includes(id)) return worn.filter((other) => other !== id)
  return normalizeAccessories([id, ...worn.filter((other) => BY_ID[other].slot !== BY_ID[id].slot)])
}

/**
 * Where a face drawing sits, on REFERENCE_FACE (lib/faceModel.ts), in % of
 * the card: `at` is the drawing's viewBox center, `width` its width. `fill`
 * drawings are traced in card space and cover the whole card. The stage moves
 * every one onto the photo's face with FACE_FIT.
 */
export type FacePlacement = { at: FacePoint; width: number } | { fill: true }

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
  glasses: onEyes(50),
  goggles: onEyes(62),
  monocle: { at: REFERENCE_FACE.eyes.left, width: 19 },
  'star-shades': onEyes(54),
  disguise: onEyes(50, 8.2),
  '3d-glasses': onEyes(50),
  'heart-shades': onEyes(54),
  'eye-patch': FILL,
  aviators: onEyes(52, 0.5),
  'snowflake-glasses': onEyes(54),
  'light-glasses': onEyes(54),
  'elf-ears': FILL,
  earmuffs: FILL,
}
