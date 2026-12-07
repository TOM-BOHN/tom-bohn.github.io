'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import { INK, INK_STICKER, InkFlat, InkLine, InkShape, InkStroke, PALETTE, ellipsePath, type Paint } from '@/components/illustration/ink'
import { between, clampTo, pick, type Range } from './random'
import { useFlyby } from './useFlyby'
import { useViewport } from './useViewport'

/* Winter's Santa party light (docs/specs/star-controls.md, section 6e), in
   the site's ink style (components/illustration/ink.tsx): now and then
   Santa's sleigh, pulled by two reindeer, crosses the sky and drops presents
   that tumble down and pile up along the bottom of the screen. Decorative,
   in the party-lights layer behind the page. Look: app/winter.css. */

/** The sleigh's width: a share of the screen, within bounds (px). */
const SLEIGH_SHARE = 0.26
const SLEIGH_PX: Range = [200, 340]
/** One crossing, in s: from just off the left edge to just off the right (shares of the screen's width). Linear, so a drop's place follows from its time. */
const FLIGHT_S = 16
const FLIGHT_FROM = -0.45
const FLIGHT_TO = 1.1
/** How high Santa flies (dvh: the screen as shown, browser toolbars and all), and how much he climbs on the way across. */
const FLIGHT_Y: Range = [10, 26]
const CLIMB_VH = 6
/** First pass soon after the light comes on, then every so often (s). */
const FIRST_PASS_S: Range = [1, 3]
const NEXT_PASS_S: Range = [18, 30]
/** Presents per pass. */
const DROPS: Range = [3, 6]
/** Where the sack sits on the sleigh, as shares of its width: across (the drawing's x 22–50 of 300) and down (y 30). */
const SACK_X = 0.12
const SACK_Y = 0.1
/** A present's size: a share of the screen, within bounds (px). The pile is columns of that width, this many high at most. */
const PRESENT_SHARE = 0.032
const PRESENT_PX: Range = [26, 42]
const PILE_ROWS = 2
/** How long a present takes to fall (s), and how far it tumbles on the way down (deg). */
const FALL_S: Range = [2.2, 3.2]
const SPIN_DEG: Range = [160, 400]
/** Under reduced motion: a few presents already piled up. */
const PARKED_PILE = 7
/** The width assumed before the page knows its own (server render). */
const SERVER_WIDTH = 1280

/** Wrapping paper and ribbon for a present. */
interface Wrap {
  paper: Paint
  ribbon: string
}

const WRAPS: readonly Wrap[] = [
  { paper: PALETTE.red, ribbon: PALETTE.gold.base },
  { paper: PALETTE.green, ribbon: PALETTE.white.base },
  { paper: PALETTE.blue, ribbon: PALETTE.white.base },
  { paper: PALETTE.gold, ribbon: PALETTE.red.base },
  { paper: PALETTE.pink, ribbon: PALETTE.green.base },
]

/** A present in the pile: its column (from the left) and row (from the bottom). */
interface PileSlot {
  id: number
  wrap: Wrap
  column: number
  row: number
}

/** A present dropped from the sleigh: where it leaves the sack (x px, y as CSS), when (s into the pass), how long it falls and how far it tumbles. */
interface Drop extends PileSlot {
  fromX: number
  fromY: string
  delay: number
  fall: number
  spin: number
}

const isDrop = (present: PileSlot): present is Drop => 'delay' in present

/** A wrapped box with a ribbon and a bow, 40 × 40. */
function PresentArt({ wrap: { paper, ribbon } }: { wrap: Wrap }) {
  return (
    <svg viewBox="0 0 40 40" className="santa-present-art">
      <g filter={INK_STICKER}>
        <InkShape d="M5 16 H35 V37 H5 Z M3 10 H37 V17 H3 Z" paint={paper} light={[-1.5, -1]}>
          <rect x="17.5" y="8" width="5" height="30" fill={ribbon} />
        </InkShape>
        <path d="M20 10 C13 2 8 6 12 9 C14 10.5 17 10.5 20 10 C23 10.5 26 10.5 28 9 C32 6 27 2 20 10 Z" fill={ribbon} stroke={INK.color} strokeWidth={INK.detail} strokeLinejoin="round" />
        <InkLine d="M17.5 17 V37 M22.5 17 V37" />
      </g>
    </svg>
  )
}

/** A flying reindeer seen from the side, heading right, its front at x. */
function FlyingReindeer({ x }: { x: number }) {
  const fur = PALETTE.wood
  return (
    <>
      {/* Legs stretched out: front pair reaching ahead, back pair kicked out behind. */}
      <InkStroke d={`M${x - 8} 62 L${x + 4} 72 M${x - 12} 63 L${x - 2} 75 M${x - 34} 62 L${x - 48} 68 M${x - 30} 63 L${x - 42} 74`} color={fur.shade} width={3} />
      <InkStroke d={`M${x - 4} 38 Q${x - 9} 30 ${x - 6} 24 M${x - 7} 31 Q${x - 13} 30 ${x - 15} 26 M${x + 1} 37 Q${x + 2} 29 ${x + 7} 25`} color={PALETTE.bone.base} width={2} />
      <InkShape d={`${ellipsePath(x - 22, 58, 18, 9)} M${x - 9} 54 Q${x - 6} 44 ${x - 2} 40 L${x + 4} 44 Q${x - 1} 50 ${x - 3} 58 Z`} paint={fur} light={[-1.5, -1.5]} />
      <InkShape d={ellipsePath(x + 3, 40, 8, 5.5)} paint={fur} light={[-1, -1]} weight={INK.medium} />
      <circle cx={x + 1} cy={38.5} r="1.3" fill={INK.color} />
      <InkLine d={`M${x - 40} 56 q-4 -5 -1 -8`} width={INK.medium} />
    </>
  )
}

/** The front reindeer's nose: outside the drawing's wobble, so its glow doesn't re-filter it. */
const NOSE = { x: 291, y: 41 }

/**
 * The sleigh, 300 × 100: two reindeer out front on the reins, and Santa in
 * a red sleigh on gold runners with his sack of presents behind him.
 */
function SleighArt() {
  return (
    <svg viewBox="0 0 300 100" className="santa-sleigh-art">
      <g filter={INK_STICKER}>
        {/* Reins and traces, from Santa's hand and the sleigh to each reindeer. */}
        <InkLine d="M98 36 Q160 30 205 44 M98 36 Q180 26 276 44 M118 58 Q170 64 200 60 Q240 58 266 60" />
        <FlyingReindeer x={214} />
        <FlyingReindeer x={286} />
        {/* The sack, bulging out behind Santa. */}
        <InkShape d="M24 46 C16 30 28 12 40 14 C52 12 58 30 50 46 Z" paint={PALETTE.wood} light={[-2, -1.5]} />
        <InkLine d="M33 17 q4 -5 9 -1" width={INK.medium} />
        {/* Santa: coat, belt, beard, face and hat. */}
        <InkShape d="M56 52 C54 34 62 26 74 26 C86 26 94 34 92 52 Z" paint={PALETTE.red} light={[-2, -1.5]}>
          <rect x="54" y="42" width="40" height="4" fill={INK.color} />
        </InkShape>
        <InkStroke d="M86 36 Q94 38 98 36" color={PALETTE.red.base} width={4} />
        <InkShape d={ellipsePath(80, 19, 8, 8)} paint={PALETTE.peach} light={[-1.2, -1.2]} weight={INK.medium} />
        <InkShape d="M72 20 Q73 34 82 34 Q90 33 89 22 Q84 26 80 25 Q76 26 72 20 Z" paint={PALETTE.white} light={[-0.6, -0.6]} weight={INK.medium} />
        <circle cx={83} cy={17} r="1.3" fill={INK.color} />
        <InkShape d="M71 14 Q74 4 86 8 Q92 10 90 15 Z M62 13 Q60 8 66 6 L70 10 Z" paint={PALETTE.red} light={[-1, -0.8]} weight={INK.medium} />
        <InkFlat d={ellipsePath(63, 9, 3.2, 3.2)} paint={PALETTE.white} />
        <InkStroke d="M70 14 H91" color={PALETTE.white.base} width={3} />
        {/* The sleigh: a curled red body on gold runners. */}
        <InkShape d="M18 46 H112 Q122 46 120 58 L116 74 H34 Q16 74 14 58 Q13 50 18 46 Z" paint={PALETTE.red} light={[-2.5, -1.5]}>
          <path d="M22 54 H112" stroke={PALETTE.gold.base} strokeWidth="2.4" />
        </InkShape>
        <InkStroke d="M8 88 H104 Q124 88 126 72 M40 74 L36 88 M96 74 L98 88" color={PALETTE.gold.base} width={3} />
      </g>
      <circle cx={NOSE.x} cy={NOSE.y} r="3.2" fill={PALETTE.red.base} stroke={INK.color} strokeWidth={INK.detail} className="santa-nose" />
    </svg>
  )
}

/** Sizes for a screen this wide: the sleigh's and a present's width (px), and how many pile columns fit. */
const sizesFor = (width: number) => {
  const present = clampTo(PRESENT_PX, width * PRESENT_SHARE)
  return { width, sleigh: clampTo(SLEIGH_PX, width * SLEIGH_SHARE), present, columns: Math.floor(width / present) }
}

type Sizes = ReturnType<typeof sizesFor>

/** The next free row in each column of the pile. */
const pileHeights = (pile: readonly PileSlot[], columns: number) => {
  const heights = Array<number>(columns).fill(0)
  for (const { column, row } of pile) if (column < columns) heights[column] = Math.max(heights[column], row + 1)
  return heights
}

/** Where the DJ stand covers the bottom of the screen (px from the left). */
interface Span {
  left: number
  right: number
}

/**
 * One pass's presents. Each picks a free column of the pile, preferring the
 * ones the DJ stand doesn't cover (so the pile shows; on a phone the stand
 * covers the whole width, and presents land behind it), then leaves the
 * sack at the moment the sleigh passes over it (the crossing is linear). A
 * column that's full gets no more, so the pile is capped and Santa stops
 * dropping once it fills.
 */
function dropPresents(pile: readonly PileSlot[], { width, sleigh, present, columns }: Sizes, y: number, stand: Span | null): Drop[] {
  const heights = pileHeights(pile, columns)
  const free = heights.flatMap((height, column) => (height < PILE_ROWS ? [column] : []))
  const inView = free.filter((column) => !stand || (column + 1) * present <= stand.left || column * present >= stand.right)
  const open = inView.length > 0 ? inView : free
  const drops: Drop[] = []
  for (let i = Math.round(between(DROPS)); i > 0 && open.length > 0; i--) {
    const column = pick(open)
    const x = (column + 0.5) * present
    // When the sack is over x: the sleigh's left edge runs from FLIGHT_FROM to FLIGHT_TO screen widths.
    const at = ((x - sleigh * SACK_X) / width - FLIGHT_FROM) / (FLIGHT_TO - FLIGHT_FROM)
    if (++heights[column] >= PILE_ROWS) open.splice(open.indexOf(column), 1)
    drops.push({
      id: pile.length + drops.length,
      wrap: pick(WRAPS),
      column,
      row: heights[column] - 1,
      fromX: x,
      fromY: `calc(${y - CLIMB_VH * at}dvh + ${sleigh * SACK_Y}px)`,
      delay: FLIGHT_S * at,
      fall: between(FALL_S),
      spin: pick([-1, 1]) * between(SPIN_DEG),
    })
  }
  return drops
}

/** Where the DJ stand sits right now (fixed along the bottom, open or folded; DjStand.tsx), if it's up. */
const standSpan = (): Span | null => {
  const box = document.querySelector('.dj-stand')?.getBoundingClientRect()
  return box ? { left: box.left, right: box.right } : null
}

/** Under reduced motion: a small pile already there, spread evenly along the bottom. */
const parkedPile = (columns: number): PileSlot[] =>
  Array.from({ length: PARKED_PILE }, (_, i) => ({
    id: i,
    wrap: WRAPS[i % WRAPS.length],
    column: Math.floor(((i + 0.5) / PARKED_PILE) * columns),
    row: 0,
  }))

/** One crossing's path, at height y (dvh), as the CSS variables santa-fly reads. */
const flightStyle = (y: number) =>
  ({
    '--fly-s': `${FLIGHT_S}s`,
    '--fly-from': `${FLIGHT_FROM * 100}vw`,
    '--fly-to': `${FLIGHT_TO * 100}vw`,
    '--fly-y': `${y}dvh`,
    '--fly-climb': `${CLIMB_VH}dvh`,
  }) as CSSProperties

/** A present's place in the pile and, if it was dropped, its fall (santa-present-fall). */
const presentStyle = (present: PileSlot) =>
  ({
    '--column': present.column,
    '--row': present.row,
    ...(isDrop(present) && {
      '--from-x': `${present.fromX}px`,
      '--from-y': present.fromY,
      '--spin': `${present.spin}deg`,
      '--fall': `${present.fall}s`,
      animationDelay: `${present.delay}s`,
    }),
  }) as CSSProperties

/** Santa crossing the sky now and then, and the presents he leaves piled up along the bottom of the screen. */
export function Santa() {
  const sizes = sizesFor(useViewport(() => window.innerWidth, SERVER_WIDTH))
  const [presents, setPresents] = useState<Drop[]>([])
  const { flight, onAnimationEnd, reducedMotion } = useFlyby({
    first: FIRST_PASS_S,
    next: NEXT_PASS_S,
    animation: 'santa-fly',
    launch: (pass) => {
      const y = between(FLIGHT_Y)
      setPresents([...presents, ...dropPresents(presents, sizes, y, standSpan())])
      return { y, pass }
    },
  })
  const parked = useMemo(() => parkedPile(sizes.columns), [sizes.columns])
  const pile: readonly PileSlot[] = reducedMotion ? parked : presents

  return (
    <div className="party-sky santa" style={{ '--sleigh': `${sizes.sleigh}px`, '--present': `${sizes.present}px` } as CSSProperties}>
      {(reducedMotion || flight) && (
        <div key={flight?.pass} className="santa-sleigh" onAnimationEnd={onAnimationEnd} style={flight ? flightStyle(flight.y) : undefined}>
          <SleighArt />
        </div>
      )}
      {pile.map((present) => (
        <div key={present.id} className="santa-present" style={presentStyle(present)}>
          <PresentArt wrap={present.wrap} />
        </div>
      ))}
    </div>
  )
}
