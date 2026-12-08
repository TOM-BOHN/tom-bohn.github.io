import type { ReactNode } from 'react'
import { INK, INK_STICKER, InkFlat, InkLine, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { WinterHatId, WornWinterHatId } from '@/lib/winterHatModel'

/*
 * Winter hats for the bio picture (Winter Disco): Santa, elf and knit beanie,
 * drawn in the site's ink style (components/illustration/ink.tsx). One wobble
 * filter per drawing. Spec: docs/specs/star-controls.md, section 6e.
 *
 * viewBox is 100 × 80; the brim sits near y 72 so the SVG's bottom edge is
 * the forehead line when the overlay anchors on `--hat-brim`.
 */

/** Shared white fur brim under Santa and elf hats. */
function FurBrim() {
  return (
    <InkShape
      d="M18 62 Q50 54 82 62 Q84 74 74 76 Q50 70 26 76 Q16 72 18 62 Z"
      paint={PALETTE.white}
      light={[-1, -0.8]}
      weight={INK.medium}
    />
  )
}

/** Santa's hat: centered white brim, red cone flopping left to a white pom. */
function SantaHatArt() {
  return (
    <>
      <InkShape d="M30 68 Q34 40 18 16 Q42 20 58 10 Q74 28 70 68 Z" paint={PALETTE.red} light={[-2.5, -2]} />
      <FurBrim />
      <InkFlat d={ellipsePath(16, 14, 7.2, 7.2)} paint={PALETTE.white} />
    </>
  )
}

/** Elf hat: centered white brim, long green cone flopping right to a gold bell. */
function ElfHatArt() {
  return (
    <>
      <InkShape d="M28 68 Q36 34 82 8 Q92 14 78 30 Q64 42 72 68 Z" paint={PALETTE.green} light={[-2, -1.5]} />
      <FurBrim />
      <InkFlat d={ellipsePath(86, 10, 5.8, 5.8)} paint={PALETTE.gold} />
    </>
  )
}

/** Knit winter beanie: blue dome, folded white cuff with rib lines, a soft pom. */
function BeanieHatArt() {
  return (
    <>
      <InkShape d="M18 58 Q16 22 50 14 Q84 22 82 58 Z" paint={PALETTE.blue} light={[-2.5, -2]} />
      <InkLine d="M28 34 Q50 28 72 34" width={INK.detail} />
      <InkLine d="M26 44 Q50 38 74 44" width={INK.detail} />
      <InkShape d="M16 56 Q50 48 84 56 L84 72 Q50 66 16 72 Z" paint={PALETTE.white} light={[-1, -0.6]} weight={INK.medium} />
      <InkLine d="M28 54 V70 M40 52 V69 M50 51 V68 M60 52 V69 M72 54 V70" width={INK.detail} />
      <InkFlat d={ellipsePath(50, 12, 6.5, 5.5)} paint={PALETTE.white} />
    </>
  )
}

/** Picker tile for "None": an uncovered head with a soft clear-mark slash. */
function NoHatArt() {
  return (
    <>
      <InkShape d={ellipsePath(50, 48, 22, 24)} paint={PALETTE.peach} light={[-2, -2]} weight={INK.medium} />
      <InkLine d="M32 42 Q50 34 68 42" width={INK.medium} />
      <InkLine d="M28 28 L72 68" width={INK.outline} />
    </>
  )
}

const WORN_HAT_ART: Record<WornWinterHatId, () => ReactNode> = {
  santa: SantaHatArt,
  elf: ElfHatArt,
  winter: BeanieHatArt,
}

const TILE_ART: Record<WinterHatId, () => ReactNode> = {
  none: NoHatArt,
  santa: SantaHatArt,
  elf: ElfHatArt,
  winter: BeanieHatArt,
}

/** One ink sticker SVG shell for hat drawings and picker tiles. */
function InkStickerSvg({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true" focusable="false">
      <g filter={INK_STICKER}>{children}</g>
    </svg>
  )
}

/** A worn winter hat as an ink SVG (overlay on the photo). */
export function WinterHatArt({ id, className = '' }: { id: WornWinterHatId; className?: string }) {
  const Art = WORN_HAT_ART[id]
  return (
    <InkStickerSvg className={className}>
      <Art />
    </InkStickerSvg>
  )
}

/** Ink icon for a picker tile (None or a worn hat). */
export function WinterHatTileArt({ id, className = '' }: { id: WinterHatId; className?: string }) {
  const Art = TILE_ART[id]
  return (
    <InkStickerSvg className={className}>
      <Art />
    </InkStickerSvg>
  )
}
