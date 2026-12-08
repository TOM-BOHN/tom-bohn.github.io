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
   too). Look: app/trees.css.

   Layer order (back → front): base tree → gold tinsel cords → baubles →
   light wires + bulbs → star. */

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
  stops?: readonly number[]
}

/**
 * Sag halfway between the old deep droop and a straight cord (ySag === yTop).
 * Raw deep sags were 84 / 136 / 192 / 252 / 304.
 */
const STRANDS: readonly Strand[] = [
  { x0: 78, x1: 122, yTop: 62, ySag: 73, stops: [0.28, 0.5, 0.72] },
  { x0: 60, x1: 140, yTop: 108, ySag: 122, stops: [0.2, 0.4, 0.6, 0.8] },
  { x0: 48, x1: 152, yTop: 158, ySag: 175, stops: [0.16, 0.38, 0.62, 0.84] },
  { x0: 36, x1: 164, yTop: 214, ySag: 233, stops: [0.14, 0.34, 0.54, 0.74, 0.9] },
  { x0: 26, x1: 174, yTop: 268, ySag: 286, stops: [0.12, 0.32, 0.52, 0.72, 0.9] },
]

/** Point on a strand's quadratic (same math as the header swag). */
const onStrand = ({ x0, x1, yTop, ySag }: Strand, t: number) => ({
  x: x0 + (x1 - x0) * t,
  y: yTop + 4 * t * (1 - t) * (ySag - yTop),
})

const strandPath = ({ x0, x1, yTop, ySag }: Strand) =>
  `M${x0} ${yTop} Q${(x0 + x1) / 2} ${2 * ySag - yTop} ${x1} ${yTop}`

const WIRES = STRANDS.map(strandPath).join(' ')

/** Thicker than the ink light cord (INK.outline ≈ 2.2). */
const TINSEL_WIDTH = 3.6
/** Keep gold stroke (+ ink rim) inside the scalloped canopy — light margin so upper swags stay long. */
const TINSEL_EDGE = TINSEL_WIDTH / 2 + INK.detail + 2

/**
 * Half-width of the foliage silhouette at y (union of the three tiers).
 * Ranges include the scalloped hems below each triangle tip so mid-gap
 * tinsel isn't clamped to a bare apex.
 */
const canopyHalf = (y: number) => {
  let h = 0
  // Top 34→130 (half 0→50), scallops to ~140 at full base width
  if (y >= 34 && y <= 140) h = Math.max(h, y <= 130 ? 50 * ((y - 34) / 96) : 50)
  // Mid 86→210 (0→70), scallops to ~222
  if (y >= 86 && y <= 222) h = Math.max(h, y <= 210 ? 70 * ((y - 86) / 124) : 70)
  // Bottom 150→298 (0→88), scallops to ~312
  if (y >= 150 && y <= 312) h = Math.max(h, y <= 298 ? 88 * ((y - 150) / 148) : 88)
  return h
}

/**
 * Gold tinsel cords — thicker light-string cousins, one in each gap between
 * the five bulb strands, sharing the same flattened bend. Ends are clamped
 * to the canopy; sag scales with span so a clamp doesn't deepen the U.
 */
const TINSEL_STRANDS: readonly Strand[] = STRANDS.slice(0, -1).map((upper, i) => {
  const lower = STRANDS[i + 1]
  const yTop = (upper.yTop + lower.yTop) / 2
  const ySagRaw = (upper.ySag + lower.ySag) / 2
  const x0Raw = (upper.x0 + lower.x0) / 2
  const x1Raw = (upper.x1 + lower.x1) / 2
  const spanRaw = x1Raw - x0Raw
  const sagRaw = ySagRaw - yTop
  const half = Math.min(canopyHalf(yTop), canopyHalf(ySagRaw)) - TINSEL_EDGE
  const x0 = Math.max(x0Raw, 100 - half)
  const x1 = Math.min(x1Raw, 100 + half)
  const span = Math.max(x1 - x0, 1)
  const ySag = yTop + sagRaw * (span / spanRaw)
  return { x0, x1, yTop, ySag }
})

const TINSEL = TINSEL_STRANDS.map(strandPath).join(' ')

/** Bulbs: socket sits on the cord; glass hangs below (HolidayBulb). */
const LIGHTS = STRANDS.flatMap((strand, si) =>
  (strand.stops ?? []).map((t, bi) => {
    const { x, y } = onStrand(strand, t)
    const i = STRANDS.slice(0, si).reduce((n, s) => n + (s.stops?.length ?? 0), 0) + bi
    return { i, x, y, paintIndex: i % HOLIDAY_BULBS.length }
  }),
)

/** 0.62 → −15% for five strands → +10% per review. */
const TREE_BULB_SCALE = 0.62 * 0.85 * 1.1
/** Near-header bloom so the halo still reads on green foliage. */
const TREE_GLOW_SCALE = 1.05

const BAUBLE_COLORS = [PALETTE.red, PALETTE.blue, PALETTE.gold, PALETTE.pink, PALETTE.orange, PALETTE.sky] as const

/**
 * Scattered baubles across the canopy (deterministic “random”). Sit above
 * tinsel and under the light cords; no shimmer. [x, y, colorIndex, r]
 */
const BAUBLES = [
  [72, 78, 0, 4.5],
  [118, 70, 1, 5],
  [95, 100, 2, 4],
  [55, 125, 3, 5.5],
  [140, 130, 0, 4.5],
  [85, 148, 1, 5],
  [115, 160, 4, 4],
  [45, 185, 3, 5],
  [155, 190, 0, 5.5],
  [70, 210, 5, 4.5],
  [100, 225, 2, 5],
  [130, 240, 3, 4],
  [50, 255, 0, 5],
  [160, 270, 1, 4.5],
  [90, 280, 2, 5.5],
] as const

/** The star on top: center and outer radius. */
const STAR = { x: 100, y: 28, r: 16 }

/** One bauble: solid ink disc with a tiny hangar — no flash/shimmer. */
function TreeBauble({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g className="party-tree-bauble">
      <path
        d={`M${x} ${y - r - 3.2} L${x} ${y - r + 0.4}`}
        fill="none"
        stroke={INK.color}
        strokeWidth={INK.detail}
        strokeLinecap="round"
      />
      <InkFlat d={ellipsePath(x, y, r, r)} paint={{ base: color }} />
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
 * One tree: base foliage → gold tinsel cords → scattered baubles → light
 * wires + bulbs → star. Foliage wobbles as one sticker; cords stay crisp.
 */
function Tree({ side }: { side: 'left' | 'right' }) {
  const glowId = useId()
  // Offset twinkle clocks per side so the pair doesn't sparkle in lockstep.
  const clock = side === 'left' ? 0 : 17
  // Flip inside SVG — a CSS scale on the <svg> would isolate mix-blend-mode
  // and kill the right tree's blooms against the sky.
  const flip = side === 'right' ? 'translate(200 0) scale(-1 1)' : undefined
  return (
    <svg viewBox="0 0 200 340" className={`party-tree party-tree-${side}`} aria-hidden="true">
      <defs>
        <HolidayBulbDefs glowId={glowId} />
      </defs>
      <g transform={flip}>
        {/* 1 — base tree (CSS drop-shadow on the outer g so bulb screen-blend can reach the sky) */}
        <g className="party-tree-foliage">
          <g filter={INK_STICKER}>
            <InkShape d="M86 296 H114 V334 H86 Z" paint={PALETTE.wood} light={[-2, -1]} />
            {TIERS.map((d) => (
              <InkShape key={d} d={d} paint={PALETTE.green} light={[-4, -3]} />
            ))}
          </g>
        </g>
        {/* 2 — gold tinsel cords between the light strands */}
        <InkStroke d={TINSEL} color={PALETTE.gold.base} width={TINSEL_WIDTH} />
        {/* 3 — baubles (may overlap tinsel; no flash) */}
        {BAUBLES.map(([x, y, ci, r]) => (
          <TreeBauble key={`o-${x}-${y}`} x={x} y={y} r={r} color={BAUBLE_COLORS[ci].base} />
        ))}
        {/* 4 — lights on top (glass small; bloom near header strength) */}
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
              glowScale={TREE_GLOW_SCALE}
            />
          ))}
        </g>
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
        {/* Star glow sits behind the solid star so the points stay sharp. */}
        <circle cx={STAR.x} cy={STAR.y} r={STAR.r * 0.7} fill={PALETTE.gold.base} className="party-tree-star-shimmer" />
        <path d={starPath(STAR)} fill={PALETTE.gold.base} stroke={INK.color} strokeWidth={INK.medium} strokeLinejoin="round" className="party-tree-star" />
      </g>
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
