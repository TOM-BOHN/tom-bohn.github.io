'use client'

import { useId } from 'react'
import { INK, INK_STICKER, InkFlat, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import {
  HOLIDAY_BULBS,
  HolidayBulb,
  HolidayBulbDefs,
  HolidayBulbGlow,
  bulbTilt,
} from './HolidayBulb'
import { twinkleStyle } from './party'

/* Winter's Trees party light (docs/specs/star-controls.md, section 6e): two
   tall Christmas trees in the site's ink style (components/illustration/
   ink.tsx), standing in the bottom corners either side of the text column,
   with a glowing star on top and holiday bulbs on five drooping wire
   strands (shared bulb art with the header string). Only on screens wide
   enough to have room beside the text (the light's button is wide-only
   too). Look: app/trees.css. */

/** The tiers, bottom up (drawn in that order, so each sits over the one below): scalloped triangles in a 200 × 340 box. */
const TIERS = [
  'M100 150 L188 298 Q170 312 150 302 Q125 314 100 303 Q75 314 50 302 Q30 312 12 298 Z',
  'M100 86 L170 210 Q150 222 128 212 Q100 224 72 212 Q50 222 30 210 Z',
  'M100 34 L150 130 Q132 140 112 132 Q100 138 88 132 Q68 140 50 130 Z',
]

/**
 * One light strand: quadratic swag from (x0, yTop) through the sag to
 * (x1, yTop). `stops` are 0–1 along the curve where bulb sockets hang.
 */
type Strand = {
  x0: number
  x1: number
  yTop: number
  ySag: number
  stops: readonly number[]
}

/** Five drooping cords across the foliage (not on tier scallop edges). */
const STRANDS: readonly Strand[] = [
  { x0: 78, x1: 122, yTop: 62, ySag: 84, stops: [0.28, 0.5, 0.72] },
  { x0: 60, x1: 140, yTop: 108, ySag: 136, stops: [0.2, 0.4, 0.6, 0.8] },
  { x0: 48, x1: 152, yTop: 158, ySag: 192, stops: [0.16, 0.38, 0.62, 0.84] },
  { x0: 36, x1: 164, yTop: 214, ySag: 252, stops: [0.14, 0.34, 0.54, 0.74, 0.9] },
  { x0: 26, x1: 174, yTop: 268, ySag: 304, stops: [0.12, 0.32, 0.52, 0.72, 0.9] },
]

/** Point on a strand's quadratic (same math as the header swag). */
const onStrand = ({ x0, x1, yTop, ySag }: Strand, t: number) => ({
  x: x0 + (x1 - x0) * t,
  y: yTop + 4 * t * (1 - t) * (ySag - yTop),
})

const strandPath = ({ x0, x1, yTop, ySag }: Strand) =>
  `M${x0} ${yTop} Q${(x0 + x1) / 2} ${2 * ySag - yTop} ${x1} ${yTop}`

const WIRES = STRANDS.map(strandPath).join(' ')

/** Bulbs: socket sits on the cord; glass hangs below (HolidayBulb). */
const LIGHTS = STRANDS.flatMap((strand, si) =>
  strand.stops.map((t, bi) => {
    const { x, y } = onStrand(strand, t)
    const i = STRANDS.slice(0, si).reduce((n, s) => n + s.stops.length, 0) + bi
    return { i, x, y, paintIndex: i % HOLIDAY_BULBS.length }
  }),
)

/**
 * Gold tinsel filler in the empty foliage — not load-bearing for bulbs.
 * Short swags between the wire rows and along open flanks.
 */
/** Short gold accents in open foliage — deliberately not parallel to the cords. */
const TINSEL = [
  'M86 48 L96 54 L106 48',
  'M44 100 L54 106',
  'M146 100 L156 106',
  'M38 176 L50 180',
  'M150 176 L162 180',
  'M42 230 L54 236',
  'M146 230 L158 236',
  'M70 312 L100 318 L130 312',
].join(' ')

/** Bauble radius (big ornaments; not the shared holiday bulb). */
const BAUBLE_R = 6
/** Halo sits behind the solid bauble; scales with it so big ones still read. */
const SHIMMER_RATIO = 1.4
/** Was 0.62; −15% so drops clear the denser five-strand layout. */
const TREE_BULB_SCALE = 0.62 * 0.85

/**
 * Baubles in the gaps between strands (and clear of bulb sockets).
 * Avoids the old overlap with LIGHTS on the three tinsel rows.
 */
const BAUBLES = [
  [48, 94, PALETTE.red],
  [154, 150, PALETTE.blue],
  [100, 200, PALETTE.gold],
  [46, 230, PALETTE.pink],
  [156, 286, PALETTE.red],
] as const

/** The star on top: center and outer radius. */
const STAR = { x: 100, y: 28, r: 16 }

/** One bauble ornament: solid ink disc with a sized shimmer halo behind it. */
function TreeBauble({
  x,
  y,
  r,
  color,
  twinkle,
}: {
  x: number
  y: number
  r: number
  color: string
  twinkle: ReturnType<typeof twinkleStyle>
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={r * SHIMMER_RATIO}
        fill={color}
        className="party-tree-bauble-shimmer"
        style={{ color, ...twinkle }}
      />
      <InkFlat d={ellipsePath(x, y, r, r)} paint={{ base: color }} className="party-tree-bauble" />
    </g>
  )
}

/** A five-point star centered on (x, y). */
const starPath = ({ x, y, r }: typeof STAR) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2
    const radius = i % 2 === 0 ? r : r * 0.45
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`
  }).join(' L')} Z`

/**
 * One tree: a trunk and three scalloped tiers with filler tinsel and
 * baubles, wobbled as one still drawing; the five wire strands, bulbs, and
 * star sit outside the wobble so glow and cord stay aligned.
 */
function Tree({ side }: { side: 'left' | 'right' }) {
  const glowId = useId()
  // Offset twinkle clocks per side so the pair doesn't sparkle in lockstep.
  const clock = side === 'left' ? 0 : 17
  return (
    <svg viewBox="0 0 200 340" className={`party-tree party-tree-${side}`} aria-hidden="true">
      <defs>
        <HolidayBulbDefs glowId={glowId} />
      </defs>
      <g filter={INK_STICKER}>
        <InkShape d="M86 296 H114 V334 H86 Z" paint={PALETTE.wood} light={[-2, -1]} />
        {TIERS.map((d) => (
          <InkShape key={d} d={d} paint={PALETTE.green} light={[-4, -3]} />
        ))}
        <InkStroke d={TINSEL} color={PALETTE.gold.base} width={2.4} />
      </g>
      {/* Soft blooms under the cord and glass. */}
      <g className="party-tree-lights-glow">
        {LIGHTS.map((bulb) => (
          <HolidayBulbGlow
            key={`g-${bulb.i}`}
            x={bulb.x}
            y={bulb.y}
            tilt={bulbTilt(bulb.i + clock)}
            paintIndex={bulb.paintIndex}
            style={twinkleStyle(bulb.i + clock)}
            glowId={glowId}
            scale={TREE_BULB_SCALE}
          />
        ))}
      </g>
      {/* Cord first, then bulbs so the steel caps sit on the wire. */}
      <path
        d={WIRES}
        fill="none"
        stroke={INK.color}
        strokeWidth={INK.outline}
        strokeLinecap="round"
        className="party-tree-wires"
      />
      <g className="party-tree-lights-ink">
        {LIGHTS.map((bulb) => (
          <HolidayBulb
            key={`b-${bulb.i}`}
            x={bulb.x}
            y={bulb.y}
            paint={HOLIDAY_BULBS[bulb.paintIndex]}
            tilt={bulbTilt(bulb.i + clock)}
            scale={TREE_BULB_SCALE}
          />
        ))}
      </g>
      {/* Baubles in strand gaps — not on the cords. */}
      {BAUBLES.map(([x, y, paint], i) => (
        <TreeBauble key={`o-${x}-${y}`} x={x} y={y} r={BAUBLE_R} color={paint.base} twinkle={twinkleStyle(i + 20 + clock)} />
      ))}
      {/* Star glow sits behind the solid star so the points stay sharp. */}
      <circle cx={STAR.x} cy={STAR.y} r={STAR.r * 0.7} fill={PALETTE.gold.base} className="party-tree-star-shimmer" />
      <path d={starPath(STAR)} fill={PALETTE.gold.base} stroke={INK.color} strokeWidth={INK.medium} strokeLinejoin="round" className="party-tree-star" />
    </svg>
  )
}

/** A tree in each bottom corner, either side of the text column. */
export function ChristmasTrees() {
  return (
    <div className="party-sky party-trees" data-wide-only>
      <Tree side="left" />
      <Tree side="right" />
    </div>
  )
}
