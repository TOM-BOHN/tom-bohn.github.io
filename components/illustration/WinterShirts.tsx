import type { ReactNode } from 'react'
import { INK, INK_WOBBLE, InkFlat, InkLine, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { WornWinterHatId } from '@/lib/winterHatModel'

/*
 * Shirt replacements for Winter Disco bio hats. Same ink kit as the hats.
 * Each outfit covers the photo's real shirt from the collar down; CSS clips
 * the overlay to the photo frame. Spec: docs/specs/star-controls.md §6e.
 *
 * viewBox 100×70: collar along the top edge, body fills to the bottom so
 * `--shirt-top` maps the neckline onto the neck.
 */

/** Shared torso silhouette: wide shoulders past the frame, open collar scoop. */
const SHIRT_BODY =
  'M-8 16 Q10 2 30 6 Q42 16 50 20 Q58 16 70 6 Q90 2 108 16 L110 72 L-10 72 Z'

/** Santa suit jacket: red body, white fur collar + front trim, belt + buckle. */
function SantaSuitArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.red} light={[-2.5, -2]} />
      {/* Fur collar. */}
      <InkShape
        d="M8 18 Q28 4 42 14 Q50 22 58 14 Q72 4 92 18 Q78 28 50 32 Q22 28 8 18 Z"
        paint={PALETTE.white}
        light={[-1, -0.8]}
        weight={INK.medium}
      />
      {/* Front fur placket. */}
      <InkShape
        d="M46 30 Q50 28 54 30 L56 62 Q50 66 44 62 Z"
        paint={PALETTE.white}
        light={[-0.8, -0.6]}
        weight={INK.medium}
      />
      {/* Belt. */}
      <InkShape d="M-4 52 L104 52 L104 62 L-4 62 Z" paint={PALETTE.coal} light={[-1, -0.5]} weight={INK.medium} />
      <InkFlat d="M42 50 H58 V64 H42 Z" paint={PALETTE.gold} />
      <InkLine d="M50 52 V62" width={INK.detail} />
    </>
  )
}

/** Elf tunic: green body, gold collar trim, red sash, pointed hem hint. */
function ElfTunicArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.green} light={[-2.5, -2]} />
      <InkShape
        d="M10 18 Q30 6 42 14 Q50 22 58 14 Q70 6 90 18 Q74 26 50 30 Q26 26 10 18 Z"
        paint={PALETTE.gold}
        light={[-1, -0.8]}
        weight={INK.medium}
      />
      <InkShape d="M-4 44 L104 44 L104 54 L-4 54 Z" paint={PALETTE.red} light={[-1, -0.6]} weight={INK.medium} />
      <InkFlat d={ellipsePath(50, 49, 5, 4)} paint={PALETTE.gold} />
      <InkLine d="M22 34 Q50 38 78 34" width={INK.detail} />
    </>
  )
}

/** Ugly Christmas sweater: busy knit — red base, green yoke, motifs, rib cuff. */
function UglySweaterArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.red} light={[-2.5, -2]} />
      {/* Green yoke band. */}
      <InkShape d="M-4 28 L104 28 L104 40 L-4 40 Z" paint={PALETTE.green} light={[-1.5, -1]} weight={INK.medium} />
      {/* Ribbed collar. */}
      <InkShape
        d="M22 14 Q36 8 42 16 Q50 26 58 16 Q64 8 78 14 Q68 24 50 28 Q32 24 22 14 Z"
        paint={PALETTE.green}
        light={[-1, -0.6]}
        weight={INK.medium}
      />
      <InkLine d="M30 16 V26 M40 14 V28 M50 16 V28 M60 14 V28 M70 16 V26" width={INK.detail} />
      {/* Snowflake / tree motifs. */}
      <InkLine d="M22 48 L22 58 M17 53 H27 M19 50 L25 56 M19 56 L25 50" width={INK.detail} />
      <InkLine d="M78 48 L78 58 M73 53 H83 M75 50 L81 56 M75 56 L81 50" width={INK.detail} />
      <InkShape
        d="M50 40 L58 50 L54 50 L60 58 L40 58 L46 50 L42 50 Z"
        paint={PALETTE.green}
        light={[-1, -0.5]}
        weight={INK.medium}
      />
      <InkFlat d="M47 58 H53 V62 H47 Z" paint={PALETTE.wood} />
      <InkFlat d={ellipsePath(50, 36, 3, 3)} paint={PALETTE.gold} />
      {/* Bottom rib. */}
      <InkShape d="M-6 62 L106 62 L106 72 L-6 72 Z" paint={PALETTE.green} light={[-1, -0.5]} weight={INK.medium} />
      <InkLine d="M10 62 V72 M25 62 V72 M40 62 V72 M55 62 V72 M70 62 V72 M85 62 V72" width={INK.detail} />
    </>
  )
}

const SHIRT_ART: Record<WornWinterHatId, () => ReactNode> = {
  santa: SantaSuitArt,
  elf: ElfTunicArt,
  winter: UglySweaterArt,
}

function ShirtSvg({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 100 70" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <g filter={INK_WOBBLE}>{children}</g>
    </svg>
  )
}

/** Ink shirt that covers the photo's real shirt (clipped to the frame by CSS). */
export function WinterShirtArt({ id, className = '' }: { id: WornWinterHatId; className?: string }) {
  const Art = SHIRT_ART[id]
  return (
    <ShirtSvg className={className}>
      <Art />
    </ShirtSvg>
  )
}
