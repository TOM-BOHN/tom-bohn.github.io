/**
 * Quick outfits for the Winter Disco bio picture: the row beside the photo
 * that dresses it in one tap (a hat, a beard, eyewear and a shirt). Each part
 * can still be changed on its own in the rows under the photo. Client-safe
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
}

export const QUICK_OUTFITS = [
  { id: 'none', label: 'No outfit: take everything off', short: 'None', hat: 'none', accessories: [] },
  {
    id: 'santa',
    label: 'Santa outfit',
    short: 'Santa',
    hat: 'santa',
    accessories: ['santa-beard', 'glasses', 'santa-suit'],
  },
  // Elves are clean-shaven: no beard.
  { id: 'elf', label: 'Elf outfit', short: 'Elf', hat: 'elf', accessories: ['star-shades', 'elf-tunic'] },
  {
    id: 'winter',
    label: 'Winter outfit',
    short: 'Winter',
    hat: 'winter',
    accessories: ['viking', 'goggles', 'winter-sweater'],
  },
] as const satisfies readonly QuickOutfit[]

export type QuickOutfitId = (typeof QUICK_OUTFITS)[number]['id']

const BY_ID: Record<QuickOutfitId, QuickOutfit> = Object.fromEntries(QUICK_OUTFITS.map((o): [string, QuickOutfit] => [o.id, o])) as Record<QuickOutfitId, QuickOutfit>

/** The outfit for an id. */
export const quickOutfit = (id: QuickOutfitId): QuickOutfit => BY_ID[id]

/** Whether the picture is wearing exactly this outfit (so its tile shows pressed). */
export function isWearing(outfit: QuickOutfit, hat: WinterHatId, worn: readonly AccessoryId[]): boolean {
  const want = normalizeAccessories(outfit.accessories)
  return hat === outfit.hat && want.length === worn.length && want.every((id) => worn.includes(id))
}
