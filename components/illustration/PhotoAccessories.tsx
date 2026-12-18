import type { ReactNode } from 'react'
import { INK, INK_WOBBLE, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import type { AccessoryId } from '@/lib/photoAccessoryModel'

/*
 * Bio-picture accessories (Winter Disco): a row of beards (Santa, handlebar
 * mustache, Viking, goatee, mutton chops, Fu Manchu, wizard, chin-strap,
 * pirate) and a row of eyewear (glasses, ski goggles, monocle, star
 * sunglasses, disguise glasses), drawn in the site's ink style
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

/** Mutton chops: bushy brown sideburns down the cheeks, joined by a mustache, chin bare. */
const muttonChops = {
  viewBox: '0 0 100 60',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M4 0 C0 14 2 34 10 46 C16 54 26 56 32 50 C30 44 26 40 22 36 C18 26 16 12 16 0 Z" paint={PALETTE.wood} light={[-1.5, -1.5]} />
      <InkShape d="M96 0 C100 14 98 34 90 46 C84 54 74 56 68 50 C70 44 74 40 78 36 C82 26 84 12 84 0 Z" paint={PALETTE.wood} light={[-1.5, -1.5]} />
      <InkShape d="M24 38 C34 30 44 31 50 34 C56 31 66 30 76 38 C70 44 60 42 50 40 C40 42 30 44 24 38 Z" paint={PALETTE.wood} light={[-1, -1]} weight={INK.medium} />
      <InkLine d="M8 14 q3 6 1 12 M10 30 q4 5 2 11 M92 14 q-3 6 -1 12 M90 30 q-4 5 -2 11" width={INK.detail} />
    </>
  ),
}

/** Fu Manchu: a thin mustache whose ends hang straight down past the chin. */
const fuManchu = {
  viewBox: '0 0 60 80',
  Glass: () => null,
  Ink: () => (
    <InkShape
      d="M30 6 C24 3 16 4 10 10 C7 14 6 30 7 50 C7 62 6 72 8 78 C10 80 12 78 11 72 C11 60 12 40 14 16 C18 12 24 12 30 13 C36 12 42 12 46 16 C48 40 49 60 49 72 C48 78 50 80 52 78 C54 72 53 62 53 50 C54 30 53 14 50 10 C44 4 36 3 30 6 Z"
      paint={PALETTE.wood}
      light={[-1, -1]}
      weight={INK.medium}
    />
  ),
}

/** Wizard beard: a long grey beard tapering to a point down onto the shirt. */
const wizard = {
  viewBox: '0 0 100 90',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d="M6 4 C0 4 0 22 8 32 C12 46 24 58 34 70 C40 78 46 84 50 90 C54 84 58 78 64 70 C76 58 88 46 92 32 C100 22 100 4 94 4 C88 4 84 10 76 13 C66 9 58 7 50 7 C42 7 34 9 24 13 C16 10 12 4 6 4 Z"
        paint={PALETTE.steel}
        light={[-2, -2]}
      />
      <InkLine d="M24 30 Q32 48 42 66 M76 30 Q68 48 58 66 M50 34 Q53 56 50 78" width={INK.detail} />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.steel} light={[-1.5, -1.5]} weight={INK.medium} />
    </>
  ),
}

/** Chin-strap (Lincoln): a thin band along the jaw from ear to ear, no mustache. */
const chinStrap = {
  viewBox: '0 0 100 70',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape d="M2 0 C2 30 24 66 50 68 C76 66 98 30 98 0 L89 0 C87 26 70 57 50 59 C30 57 13 26 11 0 Z" paint={PALETTE.wood} light={[-1, -1]} />
      <InkLine d="M8 16 l3 4 M14 36 l3 3 M28 54 l2 4 M50 60 v5 M72 54 l-2 4 M86 36 l-3 3 M92 16 l-3 4" width={INK.detail} />
    </>
  ),
}

/** Pirate beard: black and scraggly, with red and gold beads on its spikes. */
const pirate = {
  viewBox: '0 0 100 80',
  Glass: () => null,
  Ink: () => (
    <>
      <InkShape
        d="M6 4 C0 4 0 22 8 34 L12 50 L18 44 L22 60 L28 52 L34 68 L40 58 L46 74 L52 60 L58 72 L64 56 L70 64 L74 50 L80 56 L84 44 L88 48 L92 34 C100 22 100 4 94 4 C88 4 84 10 76 13 C66 9 58 7 50 7 C42 7 34 9 24 13 C16 10 12 4 6 4 Z"
        paint={PALETTE.coal}
        light={[-2, -2]}
      />
      <InkShape d={PUFF_MUSTACHE_PATH} paint={PALETTE.coal} light={[-1.5, -1.5]} weight={INK.medium} />
      <InkFlat d={ellipsePath(22, 61, 3, 3)} paint={PALETTE.red} />
      <InkFlat d={ellipsePath(46, 75, 3, 3)} paint={PALETTE.gold} />
      <InkFlat d={ellipsePath(58, 73, 3, 3)} paint={PALETTE.red} />
      <InkFlat d={ellipsePath(70, 65, 3, 3)} paint={PALETTE.gold} />
    </>
  ),
}

const DISGUISE_LENS = { left: roundRectPath(25, 20, 30, 22, 10), right: roundRectPath(75, 20, 30, 22, 10) }

/** Disguise glasses: black frames with bushy brows, a big pink nose and a mustache built in. */
const disguise = {
  viewBox: '0 0 100 80',
  Glass: () => (
    <>
      <Lens d={DISGUISE_LENS.left} glint="M15 15 Q17 11 22 11" />
      <Lens d={DISGUISE_LENS.right} glint="M65 15 Q67 11 72 11" />
    </>
  ),
  Ink: () => (
    <>
      <InkStroke d="M10 15 L2 13 M90 15 L98 13" color={PALETTE.coal.base} width={2.4} />
      <InkStroke d={DISGUISE_LENS.left} color={PALETTE.coal.base} width={3.2} />
      <InkStroke d={DISGUISE_LENS.right} color={PALETTE.coal.base} width={3.2} />
      <InkShape d="M8 9 C12 0 34 -2 44 5 C36 7 22 6 10 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M92 9 C88 0 66 -2 56 5 C64 7 78 6 90 12 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
      <InkShape d="M43 16 C41 32 35 44 37 53 C39 62 61 62 63 53 C65 44 59 32 57 16 Z" paint={PALETTE.pink} light={[-2, -2]} />
      <InkShape d="M30 62 C38 54 46 56 50 58 C54 56 62 54 70 62 C64 70 56 68 50 66 C44 68 36 70 30 62 Z" paint={PALETTE.coal} light={[-1, -1]} weight={INK.medium} />
    </>
  ),
}

const ACCESSORY_ART: Record<AccessoryId, { viewBox: string; Glass: () => ReactNode; Ink: () => ReactNode }> = {
  'santa-beard': santaBeard,
  mustache,
  viking,
  goatee,
  'mutton-chops': muttonChops,
  'fu-manchu': fuManchu,
  wizard,
  'chin-strap': chinStrap,
  pirate,
  glasses,
  goggles,
  monocle,
  'star-shades': starShades,
  disguise,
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
