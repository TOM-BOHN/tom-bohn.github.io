'use client'

import { useEffect, useId, useState, type AnimationEvent, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { flockStyle, type FlyerProps } from './party'
import { between, type Range } from './random'

/* The Aliens party light: four little cartoon aliens dancing on the DJ
   stand's top edge (StandAliens, inside the stand), and now and then a bigger
   alien in a bubble helmet floating and dancing across the sky (SpaceAlien,
   in the party-lights layer). Decorative and hidden from assistive tech.
   Look and moves: app/aliens.css. */

/** Ink for every outline: one dark, opaque line, like a cartoon. */
const OUTLINE = '#1d1630'

/** A cartoon color: the flat base, the cel shade on its far side, and a light patch (belly, hands). */
interface Toon {
  base: string
  shade: string
  light: string
}

/** How long each alien dances one move before the next, in seconds. */
const MOVE_S = 4

/**
 * The dance routine. Every move starts and ends in the same rest pose, so an
 * alien can switch moves at the end of any loop without a jump. `beat`: one
 * loop of the move, in seconds (app/aliens.css reads it as --beat).
 */
const MOVES = [
  { id: 'floss', beat: 1.2 },
  { id: 'robot', beat: 2.4 },
  { id: 'sprinkler', beat: 3.6 },
  { id: 'running-man', beat: 1 },
  { id: 'disco-point', beat: 1.6 },
  { id: 'twist', beat: 1 },
  { id: 'raise-the-roof', beat: 1.2 },
] as const

/** Loops of a move that fill about MOVE_S. */
const loopsOf = (beat: number) => Math.max(1, Math.round(MOVE_S / beat))

/** The stand crew's colors; each alien starts at a different point in the routine. */
const CREW: Toon[] = [
  { base: '#8fe066', shade: '#4fa03a', light: '#d6f7b8' },
  { base: '#ab86ff', shade: '#7150cf', light: '#e2d6ff' },
  { base: '#5fd3ef', shade: '#2d93b5', light: '#cdf3fb' },
  { base: '#ff93c4', shade: '#cf5690', light: '#ffd9ea' },
]

/** Stagger between neighbors: when each one blinks, and when each one pops up on the stand. */
const BLINK_STAGGER_S = 1.3
const RISE_STAGGER_S = 0.13

/**
 * A cel-shaded ellipse: the shade color underneath, the base color offset
 * up and to the left on top (clipped to the shape, so only a crescent of
 * shade shows on the far side), any texture inside, and an ink outline.
 */
function ToonEllipse({
  cx,
  cy,
  rx,
  ry,
  toon,
  stroke = 1.8,
  children,
}: {
  cx: number
  cy: number
  rx: number
  ry: number
  toon: Toon
  stroke?: number
  children?: ReactNode
}) {
  const clip = useId()
  return (
    <>
      <clipPath id={clip}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={toon.shade} />
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={cx - rx * 0.14} cy={cy - ry * 0.16} rx={rx} ry={ry} fill={toon.base} />
        {children}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={OUTLINE} strokeWidth={stroke} />
    </>
  )
}

/** Freckles in the shade color: [cx, cy, r] each. Drawn inside a ToonEllipse. */
function Freckles({ toon, dots }: { toon: Toon; dots: readonly (readonly [number, number, number])[] }) {
  return dots.map(([cx, cy, r]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} fill={toon.shade} fillOpacity="0.6" />)
}

/** A round knob in the light color with an ink rim: mitten hands and antenna tips. */
function Knob({ cx, cy, r, toon, className }: { cx: number; cy: number; r: number; toon: Toon; className?: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={toon.light} stroke={OUTLINE} strokeWidth={r * 0.42} className={className} />
}

/** A stroke: a thick ink line under a colored one, so it reads at 60px. */
function LimbStroke({ d, color, width = 4 }: { d: string; color: string; width?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={OUTLINE} strokeWidth={width + 2.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** A limb path's points ("M21 46 L16 54 L15 61" → [[21, 46], [16, 54], [15, 61]]). */
const pointsOf = (path: string) => {
  const n = path.trim().split(/[\sML]+/).filter(Boolean).map(Number)
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as const)
}

/**
 * A limb that turns on its first point (the joint, set as the transform
 * origin) and ends in a mitten at its last: the crew's arms and the space
 * alien's.
 */
function Limb({ d, toon, width = 4, hand = 3.3, className }: { d: string; toon: Toon; width?: number; hand?: number; className: string }) {
  const points = pointsOf(d)
  const [jx, jy] = points[0]
  const [hx, hy] = points[points.length - 1]
  return (
    <g className={className} style={{ transformOrigin: `${jx}px ${jy}px` }}>
      <LimbStroke d={d} color={toon.base} width={width} />
      <Knob cx={hx} cy={hy} r={hand} toon={toon} />
    </g>
  )
}

/** The figure is symmetric about x = 30: the right side mirrors the left. */
const ALIEN_W = 60
type Side = 'left' | 'right'
const mirror = (x: number, side: Side) => (side === 'left' ? x : ALIEN_W - x)

/** An arm hanging loose from the shoulder at (21, 46), the rest pose every move turns it from (app/aliens.css). */
const armPath = (side: Side) => `M${mirror(21, side)} 46 L${mirror(16, side)} 54 L${mirror(15, side)} 61`

/** A short leg from the hip at (26, 60), in a chunky sneaker. */
function Leg({ side, toon }: { side: Side; toon: Toon }) {
  const m = (x: number) => mirror(x, side)
  const [heel, toe] = [m(17.4), m(27.8)].sort((a, b) => a - b)
  return (
    <g className={`dj-alien-leg dj-alien-leg-${side}`} style={{ transformOrigin: `${m(26)}px 60px` }}>
      <LimbStroke d={`M${m(26)} 60 L${m(25)} 74`} color={toon.base} />
      <path
        d={`M${heel} 79 Q${heel} 74 ${(heel + toe) / 2} 74 Q${toe} 74 ${toe} 79 Z`}
        fill="#f4f1ff"
        stroke={OUTLINE}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d={`M${heel} 78.6 H${toe}`} stroke={OUTLINE} strokeWidth="1.2" />
    </g>
  )
}

/** One eye: a white with an ink rim, a big pupil and a catch-light. */
function Eye({ cx }: { cx: number }) {
  return (
    <>
      <ellipse cx={cx} cy="25" rx="5.4" ry="6.6" fill="#fff" stroke={OUTLINE} strokeWidth="1.4" />
      <circle cx={cx + 0.8} cy="26.2" r="3.1" fill={OUTLINE} />
      <circle cx={cx + 1.8} cy="24.8" r="1.2" fill="#fff" />
    </>
  )
}

/** An open smile with a tongue, `w` wide, its corners at (cx ± w/2, y): the tongue sits inside, above the ink line. */
function Smile({ cx, y, w }: { cx: number; y: number; w: number }) {
  const depth = w * 0.7
  return (
    <>
      <path d={`M${cx - w / 2} ${y} Q${cx} ${y + depth} ${cx + w / 2} ${y} Z`} fill="#4a1830" />
      <ellipse cx={cx} cy={y + depth * 0.36} rx={w * 0.23} ry={w * 0.12} fill="#ff7aa2" />
      <path
        d={`M${cx - w / 2} ${y} Q${cx} ${y + depth} ${cx + w / 2} ${y} Z`}
        fill="none"
        stroke={OUTLINE}
        strokeWidth={w * 0.13}
        strokeLinejoin="round"
      />
    </>
  )
}

/**
 * A little cartoon alien: a round head with freckles, two antennae, big
 * blinking eyes, an open smile, a belly patch, mitten hands and sneakers.
 * Cycles through the dance routine (MOVES), switching moves at the end of a
 * loop. Under reduced motion no move is defined (app/aliens.css), so it
 * stands in the rest pose and never switches.
 */
function Alien({ toon, firstMove, index }: { toon: Toon; firstMove: number; index: number }) {
  const [step, setStep] = useState({ move: firstMove, loop: 0 })
  const move = MOVES[step.move]

  // The dancer group's own loop is the clock (its children's events bubble up too).
  const onIteration = (event: AnimationEvent<SVGGElement>) => {
    if (event.target !== event.currentTarget) return
    setStep(({ move: m, loop }) =>
      loop + 1 < loopsOf(MOVES[m].beat) ? { move: m, loop: loop + 1 } : { move: (m + 1) % MOVES.length, loop: 0 },
    )
  }

  const style = {
    '--alien': toon.base,
    '--beat': `${move.beat}s`,
    '--blink-delay': `${-index * BLINK_STAGGER_S}s`,
    animationDelay: `${-index * RISE_STAGGER_S}s`,
  } as CSSProperties
  return (
    <svg viewBox={`0 0 ${ALIEN_W} 84`} className="dj-alien" data-move={move.id} style={style}>
      {/* A soft shadow on the stand, so the crew stands on something. */}
      <ellipse cx="30" cy="80.5" rx="13" ry="2.4" fill="#000" fillOpacity="0.35" />
      {/* One group, so every part moves together and nothing comes loose. */}
      <g className="dj-alien-dancer" onAnimationIteration={onIteration}>
        <Leg side="left" toon={toon} />
        <Leg side="right" toon={toon} />
        <ToonEllipse cx={30} cy={52} rx={10.5} ry={11.5} toon={toon}>
          <ellipse cx="30" cy="54.5" rx="5.6" ry="6.6" fill={toon.light} />
        </ToonEllipse>
        {/* Arms over the body (a hand on the hip or pointing across shows), under the head. */}
        <Limb d={armPath('left')} toon={toon} className="dj-alien-arm dj-alien-arm-left" />
        <Limb d={armPath('right')} toon={toon} className="dj-alien-arm dj-alien-arm-right" />
        <g className="dj-alien-antennae">
          <LimbStroke d="M23 15 Q19 8 15 5" color={toon.base} width={2.2} />
          <LimbStroke d="M37 15 Q41 8 45 5" color={toon.base} width={2.2} />
          <Knob cx={15} cy={5} r={3.2} toon={toon} className="dj-alien-tip" />
          <Knob cx={45} cy={5} r={3.2} toon={toon} className="dj-alien-tip" />
        </g>
        <ToonEllipse cx={30} cy={26} rx={18} ry={15} toon={toon}>
          <Freckles toon={toon} dots={HEAD_FRECKLES} />
        </ToonEllipse>
        <g className="dj-alien-eyes">
          <Eye cx={23} />
          <Eye cx={37} />
        </g>
        <ellipse cx="16.8" cy="31.5" rx="2.8" ry="1.7" fill="#ff5f96" fillOpacity="0.5" />
        <ellipse cx="43.2" cy="31.5" rx="2.8" ry="1.7" fill="#ff5f96" fillOpacity="0.5" />
        <Smile cx={30} y={32.4} w={10} />
      </g>
    </svg>
  )
}

const HEAD_FRECKLES = [
  [40, 15, 2.1],
  [42.5, 19.5, 1.2],
  [19, 14.5, 1.4],
] as const

/** Four aliens dancing along the DJ stand's top edge, spread through the routine. */
export function StandAliens() {
  return (
    <div className="dj-aliens" aria-hidden="true">
      {CREW.map((toon, i) => (
        <Alien key={i} toon={toon} firstMove={Math.round((i * MOVES.length) / CREW.length)} index={i} />
      ))}
    </div>
  )
}

/** Seconds before the first fly-by, and between later ones: rare, so it's a surprise. */
const FIRST_VISIT_S: Range = [6, 14]
const NEXT_VISIT_S: Range = [25, 55]
/** Where a fly-by starts, in vh from the top, and how far up or down it drifts on the way across. */
const FLIGHT_Y_VH: Range = [12, 52]
const FLIGHT_DRIFT_VH: Range = [-10, 10]
/** Off-screen start and end points, in vw. */
const OFF_LEFT = '-20vw'
const OFF_RIGHT = '110vw'

/** One fly-by: in from one side, out the other, drifting up or down a little. */
const randomFlight = () => {
  const fromLeft = Math.random() < 0.5
  const y = between(FLIGHT_Y_VH)
  return {
    '--alien-from-x': fromLeft ? OFF_LEFT : OFF_RIGHT,
    '--alien-to-x': fromLeft ? OFF_RIGHT : OFF_LEFT,
    '--alien-from-y': `${y}vh`,
    '--alien-to-y': `${y + between(FLIGHT_DRIFT_VH)}vh`,
  } as CSSProperties
}

/** The space alien's colors: the same flat, cel-shaded look as the crew. */
const SPACE_TOON: Toon = { base: '#ff8fc8', shade: '#cc5799', light: '#ffd6ec' }
const BODY_FRECKLES = [
  [76, 54, 3],
  [81, 62, 1.8],
  [42, 74, 2.2],
] as const

/** The space alien: one big blinking eye, a bubble helmet and tentacles, doing the Disco Point. */
function SpaceAlienArt() {
  const glass = `${useId()}-glass`
  const t = SPACE_TOON
  return (
    <svg viewBox="0 0 120 150" className="party-alien-art">
      <defs>
        <radialGradient id={glass} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e6fbff" stopOpacity="0.3" />
          <stop offset="0.6" stopColor="#7fd6ff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#3ddcff" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      {[44, 60, 76].map((x, i) => (
        <g key={x} className="party-alien-tentacle" style={{ animationDelay: `${-i * 0.3}s`, transformOrigin: `${x}px 88px` }}>
          <LimbStroke d={`M${x} 88 q-8 12 0 22 q8 10 0 22`} color={t.base} width={6} />
        </g>
      ))}
      {/* Arms kept inside the bubble (radius 44 around 60, 56). */}
      <Limb d="M36 66 L26 54 L24 41" toon={t} width={6} hand={4.6} className="party-alien-arm party-alien-arm-up" />
      <Limb d="M84 66 L92 70 L94 78" toon={t} width={6} hand={4.6} className="party-alien-arm party-alien-arm-down" />
      <ToonEllipse cx={60} cy={66} rx={26} ry={24} toon={t} stroke={2.4}>
        <Freckles toon={t} dots={BODY_FRECKLES} />
      </ToonEllipse>
      <g className="party-alien-lid">
        <ellipse cx="60" cy="59" rx="12.5" ry="13" fill="#fff" stroke={OUTLINE} strokeWidth="2" />
        <g className="party-alien-eye">
          <circle cx="61" cy="61" r="6.8" fill="#3ddcff" stroke={OUTLINE} strokeWidth="1.4" />
          <circle cx="61" cy="61" r="3.4" fill={OUTLINE} />
          <circle cx="63.5" cy="58" r="1.8" fill="#fff" />
        </g>
      </g>
      <Smile cx={60} y={76} w={18} />
      <ellipse cx="60" cy="90" rx="30" ry="6" fill="#aab4c2" stroke={OUTLINE} strokeWidth="2" />
      <circle cx="60" cy="56" r="44" fill={`url(#${glass})`} stroke="#cfe9ff" strokeOpacity="0.7" strokeWidth="2" />
      <path d="M30 40 Q38 22 58 18" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Now and then (first after 6–14s, then every 25–55s) a space alien floats
 * across the sky, dancing as it goes; each alien in a flock keeps its own
 * random schedule. Under reduced motion each stays parked, down a diagonal
 * from the upper left.
 */
export function SpaceAlien(flyer: FlyerProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [flight, setFlight] = useState<CSSProperties | null>(null)
  const [visits, setVisits] = useState(0)

  useEffect(() => {
    if (reducedMotion) return
    const wait = between(visits === 0 ? FIRST_VISIT_S : NEXT_VISIT_S)
    const timer = setTimeout(() => setFlight(randomFlight()), wait * 1000)
    return () => clearTimeout(timer)
  }, [visits, reducedMotion])

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName !== 'party-alien-drift') return
    setFlight(null)
    setVisits((n) => n + 1)
  }

  if (!reducedMotion && !flight) return null
  return (
    <div className="party-alien" style={{ ...flockStyle(flyer), ...flight }} onAnimationEnd={onAnimationEnd}>
      <SpaceAlienArt />
    </div>
  )
}
