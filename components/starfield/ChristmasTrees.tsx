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
   with a glowing star on top and holiday bulbs (shared with the header
   string) that twinkle in turn. Only on screens wide enough to have room
   beside the text (the light's button is wide-only too). Look: app/trees.css. */

/** The tiers, bottom up (drawn in that order, so each sits over the one below): scalloped triangles in a 200 × 340 box. */
const TIERS = [
  'M100 150 L188 298 Q170 312 150 302 Q125 314 100 303 Q75 314 50 302 Q30 312 12 298 Z',
  'M100 86 L170 210 Q150 222 128 212 Q100 224 72 212 Q50 222 30 210 Z',
  'M100 34 L150 130 Q132 140 112 132 Q100 138 88 132 Q68 140 50 130 Z',
]
/** Gold tinsel swagged across each tier — bulbs sit along these arcs (LIGHTS). */
const TINSEL = 'M40 262 Q100 288 166 256 M54 182 Q100 202 150 176 M70 110 Q100 124 132 104'
/** Bauble radius (big ornaments; not the shared holiday bulb). */
const BAUBLE_R = 6
/** Halo sits behind the solid bauble; scales with it so big ones still read. */
const SHIMMER_RATIO = 1.4
/** Tree holiday bulbs are smaller than the header strip (~0.62 of canonical). */
const TREE_BULB_SCALE = 0.62
/** Baubles: [x, y, paint]. */
const BAUBLES = [
  [62, 228, PALETTE.red],
  [138, 236, PALETTE.blue],
  [100, 160, PALETTE.gold],
  [80, 278, PALETTE.pink],
  [126, 92, PALETTE.red],
] as const
/** Holiday bulbs along the tinsel: [x, y], colors cycle HOLIDAY_BULBS. */
const LIGHTS = [
  [48, 266],
  [76, 276],
  [104, 280],
  [132, 274],
  [158, 261],
  [62, 188],
  [88, 197],
  [116, 196],
  [142, 182],
  [78, 114],
  [102, 120],
  [124, 109],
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
 * One tree: a trunk and three scalloped tiers with tinsel and baubles,
 * wobbled as one still drawing; the star and the lights sit outside the
 * wobble, so their glow doesn't re-filter the tree.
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
        <InkStroke d={TINSEL} color={PALETTE.gold.base} width={3} />
      </g>
      {/* Holiday bulbs outside the wobble: shared glass+bloom (HolidayBulb.tsx). */}
      <g className="party-tree-lights-glow">
        {LIGHTS.map(([x, y], i) => (
          <HolidayBulbGlow
            key={`g-${x}-${y}`}
            x={x}
            y={y}
            tilt={bulbTilt(i + clock)}
            paintIndex={i % HOLIDAY_BULBS.length}
            style={twinkleStyle(i + clock)}
            glowId={glowId}
            scale={TREE_BULB_SCALE}
          />
        ))}
      </g>
      <g className="party-tree-lights-ink">
        {LIGHTS.map(([x, y], i) => (
          <HolidayBulb
            key={`b-${x}-${y}`}
            x={x}
            y={y}
            paint={HOLIDAY_BULBS[i % HOLIDAY_BULBS.length]}
            tilt={bulbTilt(i + clock)}
            scale={TREE_BULB_SCALE}
          />
        ))}
      </g>
      {/* Baubles stay round ornaments (not the hanging glass bulb). */}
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
