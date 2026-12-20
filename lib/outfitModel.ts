/**
 * Quick outfits for the Winter Disco bio picture: the first row of the dress-up
 * panel (PhotoDressPickers), which dresses it in one tap (a hat, a beard, eyewear
 * and a shirt). Each part can still be changed on its own in the rows after it. Client-safe
 * (no React, no DOM). Spec: docs/specs/disco-seasons.md.
 */

import { normalizeAccessories, type AccessoryId } from '@/lib/photoAccessoryModel'
import type { WinterHatId } from '@/lib/winterHatModel'

export interface QuickOutfit {
  id: string
  label: string
  short: string
  hat: WinterHatId
  /** One per accessory row at most (lib/photoAccessoryModel.ts). */
  accessories: readonly AccessoryId[]
  /** The tile's picture: the hat's, or one of the outfit's accessories. */
  icon: 'hat' | AccessoryId
}

export const QUICK_OUTFITS = [
  { id: 'none', label: 'No outfit: take everything off', short: 'None', hat: 'none', accessories: [], icon: 'hat' },
  {
    id: 'santa',
    label: 'Santa outfit',
    short: 'Santa',
    hat: 'santa',
    accessories: ['santa-beard', 'glasses', 'santa-suit'],
    icon: 'hat',
  },
  // Elves are clean-shaven: no beard.
  { id: 'elf', label: 'Elf outfit', short: 'Elf', hat: 'elf', accessories: ['star-shades', 'elf-tunic'], icon: 'hat' },
  {
    id: 'winter',
    label: 'Winter outfit',
    short: 'Winter',
    hat: 'winter',
    accessories: ['viking', 'goggles', 'winter-sweater'],
    icon: 'hat',
  },
  {
    id: 'jack-frost',
    label: 'Jack Frost outfit',
    short: 'Frost',
    hat: 'trapper',
    accessories: ['icicle-beard', 'snowflake-glasses', 'scarf'],
    icon: 'icicle-beard',
  },
  {
    id: 'pirate',
    label: 'Pirate outfit',
    short: 'Pirate',
    hat: 'pirate',
    accessories: ['pirate', 'eye-patch', 'pirate-coat'],
    icon: 'hat',
  },
  {
    id: 'wizard',
    label: 'Wizard outfit',
    short: 'Wizard',
    hat: 'wizard',
    accessories: ['wizard', 'monocle', 'wizard-robe'],
    icon: 'hat',
  },
  {
    id: 'lumberjack',
    label: 'Lumberjack outfit',
    short: 'Lumber',
    hat: 'earmuffs',
    accessories: ['mutton-chops', 'flannel'],
    icon: 'flannel',
  },
  {
    id: 'fancy',
    label: 'Fancy outfit',
    short: 'Fancy',
    hat: 'top-hat',
    accessories: ['mustache', 'monocle', 'tuxedo'],
    icon: 'hat',
  },
  {
    id: 'nutcracker',
    label: 'Nutcracker outfit',
    short: 'Soldier',
    hat: 'nutcracker',
    accessories: ['mustache', 'nutcracker-coat'],
    icon: 'hat',
  },
  // A snowman's face is drawn on: no eyewear.
  {
    id: 'snowman',
    label: 'Snowman outfit',
    short: 'Snow',
    hat: 'top-hat',
    accessories: ['snowman-face', 'scarf'],
    icon: 'snowman-face',
  },
  {
    id: 'apres-ski',
    label: 'Après-ski outfit',
    short: 'Ski',
    hat: 'winter',
    accessories: ['cocoa-mustache', 'goggles', 'puffer-jacket'],
    icon: 'puffer-jacket',
  },
  {
    id: 'sweater-party',
    label: 'Ugly-sweater party outfit',
    short: 'Party',
    hat: 'tree',
    accessories: ['light-glasses', 'light-up-sweater'],
    icon: 'light-up-sweater',
  },
  {
    id: 'snow-king',
    label: 'Snow King outfit',
    short: 'King',
    hat: 'ice-crown',
    accessories: ['icicle-beard', 'frosted-glasses', 'wizard-robe'],
    icon: 'hat',
  },
] as const satisfies readonly QuickOutfit[]

export type QuickOutfitId = (typeof QUICK_OUTFITS)[number]['id']

const BY_ID: Record<QuickOutfitId, QuickOutfit> = Object.fromEntries(QUICK_OUTFITS.map((o): [string, QuickOutfit] => [o.id, o])) as Record<QuickOutfitId, QuickOutfit>

/** The outfit for an id. */
export const quickOutfit = (id: QuickOutfitId): QuickOutfit => BY_ID[id]

/** Whether the picture is wearing exactly this outfit (so its stop is the one picked). */
export function isWearing(outfit: QuickOutfit, hat: WinterHatId, worn: readonly AccessoryId[]): boolean {
  const want = normalizeAccessories(outfit.accessories)
  return hat === outfit.hat && want.length === worn.length && want.every((id) => worn.includes(id))
}

/**
 * The outfit row's last stop: where it rests when the parts are a mix of your own. It
 * puts nothing on (a stop the visitor can't pick); the part rows lead it there.
 */
export const CUSTOM_OUTFIT = { id: 'custom', label: 'Your own mix', short: 'Custom' } as const

export type OutfitStopId = QuickOutfitId | typeof CUSTOM_OUTFIT.id

/** The outfit row: every quick outfit, then Custom. */
export const OUTFIT_STOPS: readonly { id: OutfitStopId; label: string; short: string }[] = [...QUICK_OUTFITS, CUSTOM_OUTFIT]

/** The outfit the picture is wearing, else Custom. */
export const currentOutfit = (hat: WinterHatId, worn: readonly AccessoryId[]): OutfitStopId =>
  QUICK_OUTFITS.find((outfit) => isWearing(outfit, hat, worn))?.id ?? CUSTOM_OUTFIT.id
