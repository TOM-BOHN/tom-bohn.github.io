import type { ReactNode } from 'react'
import { INK, INK_WOBBLE, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { AccessoryId } from '@/lib/photoAccessoryModel'

/*
 * Bio-picture accessories (Winter Disco): four beards (Santa, handlebar
 * mustache, Viking, goatee) and four eyewear (glasses, ski goggles, monocle,
 * star sunglasses), drawn in the site's ink style
 * (components/illustration/ink.tsx). One wobble filter per drawing. Spec:
 * docs/specs/disco-seasons.md.
 *
 * Each viewBox is centered on its anchor (the eye line's middle, the upper
 * lip, the jaw), which the overlay places at ACCESSORY_PLACEMENT's x / y.
 * Lens tints and glints are see-through glass: they sit outside the wobble
 * filter, under the inked frames.
 */

/** A rounded rectangle as a path, centered on (cx, cy). */
const roundRectPath = (cx: number, cy: number, w: number, h: number, r: number) => {
  const x = cx - w / 2
  const y = cy - h / 2
  return `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`
}

/** Flat pale lens tint plus a white glint (upper left, where the light is). */
function Lens({ d, glint }: { d: string; glint: string }) {
  return (
    <>
      <path d={d} fill={PALETTE.sky.base} fillOpacity={0.28} />
      <path d={glint} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" strokeOpacity={0.85} />
    </>
  )
}

const GLASSES_LENS = { left: roundRectPath(25, 18, 32, 24, 8), right: roundRectPath(75, 18, 32, 24, 8) }

/** Round-cornered red frames over both eyes. */
const glasses = {
  viewBox: '0 0 100 36',
  Glass: () => (
    <>
      <Lens d={GLASSES_LENS.left} glint="M14 13 Q16 9 21 9" />
      <Lens d={GLASSES_LENS.right} glint="M64 13 Q66 9 71 9" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M9 13 L1 11 M91 13 L99 11" color={PALETTE.red.base} width={2.4} />
      <InkStroke d="M41 15 Q50 9 59 15" color={PALETTE.red.base} width={2.2} />
      <InkStroke d={GLASSES_LENS.left} color={PALETTE.red.base} width={3.2} />
      <InkStroke d={GLASSES_LENS.right} color={PALETTE.red.base} width={3.2} />
    </>
  ),
}

const GOGGLE_LENS =
  'M22 15 Q60 7 98 15 Q106 26 98 37 Q82 42 70 39 Q60 31 50 39 Q38 42 22 37 Q14 26 22 15 Z'
const GOGGLE_FRAME =
  'M17 10 Q60 0 103 10 Q114 26 103 42 Q82 49 70 44 Q60 37 50 44 Q38 49 17 42 Q6 26 17 10 Z'

/** Ski goggles: red strap round the head, dark frame, mirrored orange lens. */
const goggles = {
  viewBox: '0 0 120 50',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M0 19 L14 17 L14 35 L0 33 Z M106 17 L120 19 L120 33 L106 35 Z" paint={PALETTE.red} light={[-1, -1]} weight={INK.medium} />
      <InkShape d={GOGGLE_FRAME} paint={PALETTE.coal} light={[-1.5, -1.5]} />
      <InkShape d={GOGGLE_LENS} paint={PALETTE.orange} light={[-2.5, -2.5]} weight={INK.medium}>
        <path d="M30 32 L52 14 M40 34 L60 17" stroke={PALETTE.gold.base} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </InkShape>
      <InkLine d="M28 20 Q36 15 46 14" width={INK.medium} />
    </>
  ),
}

/** Monocle on the left eye (viewer's side): gold rim, lens, a chain swinging down the cheek. */
const monocle = {
  viewBox: '0 0 40 40',
  Glass: () => <Lens d={ellipsePath(20, 20, 13, 13)} glint="M12 15 Q14 10 19 9" />,
  Ink: () => (
    <>
      <InkStroke d="M9 29 C1 50 -6 82 -3 114" color={PALETTE.gold.base} width={1.2} />
      <InkStroke d={ellipsePath(20, 20, 13, 13)} color={PALETTE.gold.base} width={2.6} />
    </>
  ),
}

const MUSTACHE_PATH =
  'M50 10 C42 6 28 6 18 11 C13 13 8 12 6 8 C4 4 7 1 10 2 C8 3 7 6 9 8 C12 13 18 16 26 18 C34 21 44 21 50 17 ' +
  'C56 21 66 21 74 18 C82 16 88 13 91 8 C93 6 92 3 90 2 C93 1 96 4 94 8 C92 12 87 13 82 11 C72 6 58 6 50 10 Z'

/** Handlebar mustache: thick in the middle, waxed tips curling up. */
const mustache = {
  viewBox: '0 0 100 24',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d={MUSTACHE_PATH} paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M30 12 Q38 11 44 14 M70 12 Q62 11 56 14" width={INK.detail} />
    </>
  ),
}

/** Santa's beard outline: sideburns down the jaw to a scalloped point. */
const FULL_BEARD_PATH =
  'M6 4 C0 4 0 22 8 32 C4 40 8 46 16 46 C14 54 22 58 28 56 C28 64 38 68 44 64 C48 72 56 72 58 64 C64 68 74 64 72 56 C80 58 88 52 84 46 C92 46 96 40 92 32 C100 22 100 4 94 4 C88 4 84 10 76 13 C66 9 58 7 50 7 C42 7 34 9 24 13 C16 10 12 4 6 4 Z'

/** The full beards' puffy mustache over the lip. */
const PUFF_MUSTACHE_PATH =
  'M50 8 C44 3 32 3 24 11 C18 18 22 24 30 22 C38 20 46 18 50 14 C54 18 62 20 70 22 C78 24 82 18 76 11 C68 3 56 3 50 8 Z'

/** Santa's beard: a fluffy white cloud down the jaw with a puffy mustache over the lip. */
const santaBeard = {
  viewBox: '0 0 100 70',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d={FULL_BEARD_PATH}
        paint={PALETTE.white}
        light={[-2, -2]}
      />
      <InkLine d="M18 28 q4 4 1 9 M34 36 q4 5 0 10 M50 40 q4 5 0 11 M66 36 q-4 5 0 10 M82 28 q-4 4 -1 9" width={INK.detail} />
      <InkShape
        d={PUFF_MUSTACHE_PATH}
        paint={PALETTE.white}
        light={[-1.5, -1.5]}
        weight={INK.medium}
      />
    </>
  ),
}

/** Viking beard: a squared-off ginger beard with two braids hanging below, banded in gold. */
const viking = {
  viewBox: '0 0 100 80',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M33 50 L43 52 L42 74 Q38 80 34 74 Z" paint={PALETTE.orange} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M57 52 L67 50 L66 74 Q62 80 58 74 Z" paint={PALETTE.orange} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M34 58 L42 60 M34 70 L42 72 M58 60 L66 58 M58 72 L66 70" width={INK.detail} />
      <InkFlat d="M33 63 H43 V67 H33 Z M57 63 H67 V67 H57 Z" paint={PALETTE.gold} />
      <InkShape
        d="M6 4 C0 4 0 22 8 32 C10 44 20 52 30 54 C38 56 44 55 50 54 C56 55 62 56 70 54 C80 52 90 44 92 32 C100 22 100 4 94 4 C88 4 84 10 76 13 C66 9 58 7 50 7 C42 7 34 9 24 13 C16 10 12 4 6 4 Z"
        paint={PALETTE.orange}
        light={[-2, -2]}
      />
      <InkLine d="M18 28 q4 4 1 9 M34 36 q4 5 0 10 M66 36 q-4 5 0 10 M82 28 q-4 4 -1 9" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.orange} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
}

/** Goatee: a trim brown mustache joined down the mouth's corners to a chin patch. */
const goatee = {
  viewBox: '0 0 60 50',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M12 15 C10 24 15 31 23 34 M48 15 C50 24 45 31 37 34" color={PALETTE.wood.base} width={2.6} />
      <InkShape d="M22 32 C26 30 34 30 38 32 C40 40 36 48 30 49 C24 48 20 40 22 32 Z" paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M9 15 C17 8 25 9 30 11 C35 9 43 8 51 15 C46 18 40 17 30 16 C20 17 14 18 9 15 Z" paint={PALETTE.wood} light={[-0.8, -0.8]} weight={INK.medium} />
    </>
  ),
}

/** A star with `points` tips, outer radius `R`, inner radius `r`, one tip straight up. */
const starPath = (cx: number, cy: number, R: number, r: number, points = 5) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 === 0 ? R : r
    const angle = (Math.PI * i) / points - Math.PI / 2
    return `${i === 0 ? 'M' : 'L'}${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`
  }).join(' ') + ' Z'

/** Star sunglasses: magenta party-star frames round dark lenses. */
const starShades = {
  viewBox: '0 0 100 40',
  Glass: () => null,
  Ink: () => (
    <>
      <InkStroke d="M41 20 Q50 14 59 20" color={PALETTE.magenta.base} width={2.4} />
      {[25, 75].map((cx) => (
        <InkShape key={cx} d={starPath(cx, 21, 19, 10)} paint={PALETTE.magenta} light={[-1.5, -1.5]}>
          <path d={ellipsePath(cx - 1, 22, 9, 8)} fill={PALETTE.coal.shade} stroke={INK.color} strokeWidth={INK.detail} />
          <path d={`M${cx - 6} 20 Q${cx - 5} 17 ${cx - 2} 16`} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" />
        </InkShape>
      ))}
    </>
  ),
}

const ACCESSORY_ART: Record<AccessoryId, { viewBox: string; Glass: () => ReactNode; Ink: () => ReactNode }> = {
  'santa-beard': santaBeard,
  mustache,
  viking,
  goatee,
  glasses,
  goggles,
  monocle,
  'star-shades': starShades,
}

/**
 * An accessory as an ink SVG: on the photo (`overflow` visible, so the
 * monocle's chain can hang past its box) or in a picker tile (clipped).
 */
export function AccessoryArt({ id, className = '', tile = false }: { id: AccessoryId; className?: string; tile?: boolean }) {
  const { viewBox, Glass, Ink } = ACCESSORY_ART[id]
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true" focusable="false" overflow={tile ? 'hidden' : 'visible'}>
      <Glass />
      <g filter={INK_WOBBLE}>
        <Ink />
      </g>
    </svg>
  )
}
