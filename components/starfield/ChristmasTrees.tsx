'use client'

import { INK, INK_STICKER, InkFlat, InkShape, InkStroke, PALETTE, ellipsePath } from '@/components/illustration/ink'
import { HOLIDAY_BULBS } from './HolidayLights'
import { twinkleStyle } from './party'

/* Winter's Trees party light (docs/specs/star-controls.md, section 6e): two
   tall Christmas trees in the site's ink style (components/illustration/
   ink.tsx), standing in the bottom corners either side of the text column,
   with a glowing star on top and lights that swell and fade in turn. Only
   on screens wide enough to have room beside the text (the light's button
   is wide-only too). Look: app/trees.css. */

/** The tiers, bottom up (drawn in that order, so each sits over the one below): scalloped triangles in a 200 × 340 box. */
const TIERS = [
  'M100 150 L188 298 Q170 312 150 302 Q125 314 100 303 Q75 314 50 302 Q30 312 12 298 Z',
  'M100 86 L170 210 Q150 222 128 212 Q100 224 72 212 Q50 222 30 210 Z',
  'M100 34 L150 130 Q132 140 112 132 Q100 138 88 132 Q68 140 50 130 Z',
]
/** Gold tinsel swagged across each tier. */
const TINSEL = 'M40 262 Q100 288 166 256 M54 182 Q100 202 150 176 M70 110 Q100 124 132 104'
/** Bauble radius (the big ornaments). Small tinsel lights use LIGHT_R. */
const BAUBLE_R = 6
const LIGHT_R = 4
/** Halo sits behind the solid bulb; scales with the bulb so big ones still read. */
const SHIMMER_RATIO = 1.4
/** Baubles: [x, y, paint]. */
const BAUBLES = [
  [62, 228, PALETTE.red],
  [138, 236, PALETTE.blue],
  [100, 160, PALETTE.gold],
  [80, 278, PALETTE.pink],
  [126, 92, PALETTE.red],
] as const
/** The lights: [x, y] along the tinsel, each in the next holiday bulb color on its own slow clock. */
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

/** One glowing bulb: solid ink disc with a sized shimmer halo behind it. */
function TreeBulb({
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
        className="party-tree-light-shimmer"
        style={{ color, ...twinkle }}
      />
      <InkFlat d={ellipsePath(x, y, r, r)} paint={{ base: color }} className="party-tree-light" />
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
  return (
    <svg viewBox="0 0 200 340" className={`party-tree party-tree-${side}`} aria-hidden="true">
      <g filter={INK_STICKER}>
        <InkShape d="M86 296 H114 V334 H86 Z" paint={PALETTE.wood} light={[-2, -1]} />
        {TIERS.map((d) => (
          <InkShape key={d} d={d} paint={PALETTE.green} light={[-4, -3]} />
        ))}
        <InkStroke d={TINSEL} color={PALETTE.gold.base} width={3} />
      </g>
      {/* Bulbs outside the wobble: solid + sized halo (app/trees.css). */}
      {BAUBLES.map(([x, y, paint], i) => (
        <TreeBulb key={`b-${x}-${y}`} x={x} y={y} r={BAUBLE_R} color={paint.base} twinkle={twinkleStyle(i + 20)} />
      ))}
      {LIGHTS.map(([x, y], i) => (
        <TreeBulb
          key={`l-${x}-${y}`}
          x={x}
          y={y}
          r={LIGHT_R}
          color={HOLIDAY_BULBS[i % HOLIDAY_BULBS.length].base}
          twinkle={twinkleStyle(i)}
        />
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
