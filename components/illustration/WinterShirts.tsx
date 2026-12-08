import type { ReactNode } from 'react'
import { INK, INK_WOBBLE, InkFlat, InkLine, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { WornWinterHatId } from '@/lib/winterHatModel'

/*
 * Shirt replacements for Winter Disco bio hats. Same ink kit as the hats.
 * Covers the photo's real open collar (blue wings + V); natural aspect so
 * the card clips overflow instead of squashing. Spec: star-controls.md §6e.
 */

/**
 * Full-bleed torso: high neckline blankets the blue collar; sides run past
 * the frame so shoulders don't read as a floating bib.
 */
const SHIRT_BODY =
  'M-30 140 L-30 12 Q-5 -2 25 -4 L75 -4 Q105 -2 130 12 L130 140 Z'

/** Soft neck trim along the high collar line (sits on top of the body). */
const COLLAR_TRIM =
  'M10 -2 Q32 6 50 8 Q68 6 90 -2 Q74 10 50 12 Q26 10 10 -2 Z'

/** Santa suit jacket. */
function SantaSuitArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.red} light={[-2.5, -2]} />
      <InkShape d={COLLAR_TRIM} paint={PALETTE.white} light={[-1, -0.8]} weight={INK.medium} />
      <InkShape
        d="M46 12 Q50 10 54 12 L56 70 Q50 74 44 70 Z"
        paint={PALETTE.white}
        light={[-0.8, -0.6]}
        weight={INK.medium}
      />
      <InkShape d="M-20 78 L120 78 L120 94 L-20 94 Z" paint={PALETTE.coal} light={[-1, -0.5]} weight={INK.medium} />
      <InkFlat d="M42 76 H58 V96 H42 Z" paint={PALETTE.gold} />
      <InkLine d="M50 78 V94" width={INK.detail} />
    </>
  )
}

/** Elf tunic. */
function ElfTunicArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.green} light={[-2.5, -2]} />
      <InkShape d={COLLAR_TRIM} paint={PALETTE.gold} light={[-1, -0.8]} weight={INK.medium} />
      <InkShape d="M-20 56 L120 56 L120 72 L-20 72 Z" paint={PALETTE.red} light={[-1, -0.6]} weight={INK.medium} />
      <InkFlat d={ellipsePath(50, 64, 6, 5)} paint={PALETTE.gold} />
      <InkLine d="M20 36 Q50 44 80 36" width={INK.detail} />
    </>
  )
}

/** Ugly Christmas sweater. */
function UglySweaterArt() {
  return (
    <>
      <InkShape d={SHIRT_BODY} paint={PALETTE.red} light={[-2.5, -2]} />
      <InkShape d="M-20 32 L120 32 L120 50 L-20 50 Z" paint={PALETTE.green} light={[-1.5, -1]} weight={INK.medium} />
      <InkShape d={COLLAR_TRIM} paint={PALETTE.green} light={[-1, -0.6]} weight={INK.medium} />
      <InkLine d="M24 2 V14 M36 4 V16 M50 4 V16 M64 4 V16 M76 2 V14" width={INK.detail} />
      <InkLine d="M22 62 L22 78 M17 70 H27 M19 64 L25 76 M19 76 L25 64" width={INK.detail} />
      <InkLine d="M78 62 L78 78 M73 70 H83 M75 64 L81 76 M75 76 L81 64" width={INK.detail} />
      <InkShape
        d="M50 52 L64 68 L56 68 L66 82 L34 82 L44 68 L36 68 Z"
        paint={PALETTE.green}
        light={[-1, -0.5]}
        weight={INK.medium}
      />
      <InkFlat d="M47 82 H53 V90 H47 Z" paint={PALETTE.wood} />
      <InkFlat d={ellipsePath(50, 48, 4, 4)} paint={PALETTE.gold} />
      <InkShape d="M-24 108 L124 108 L124 140 L-24 140 Z" paint={PALETTE.green} light={[-1, -0.5]} weight={INK.medium} />
      <InkLine d="M5 108 V140 M30 108 V140 M55 108 V140 M80 108 V140 M105 108 V140" width={INK.detail} />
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
    <svg
      viewBox="-30 -8 160 148"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMin meet"
    >
      <g filter={INK_WOBBLE}>{children}</g>
    </svg>
  )
}

/** Ink shirt that covers the photo's real shirt (card clips the overflow). */
export function WinterShirtArt({ id, className = '' }: { id: WornWinterHatId; className?: string }) {
  const Art = SHIRT_ART[id]
  return (
    <ShirtSvg className={className}>
      <Art />
    </ShirtSvg>
  )
}
