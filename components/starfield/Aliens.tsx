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

/**
 * The dance routine. Every move starts and ends in the same neutral pose, so
 * an alien can switch moves at the end of any loop without a jump. `loops`:
 * how many times a move plays before the next (about 4s each). The tempo of
 * each move lives in app/aliens.css.
 */
const MOVES = [
  { id: 'floss', loops: 3 },
  { id: 'robot', loops: 2 },
  { id: 'sprinkler', loops: 1 },
  { id: 'running-man', loops: 4 },
  { id: 'disco-point', loops: 3 },
  { id: 'twist', loops: 4 },
  { id: 'raise-the-roof', loops: 3 },
] as const

/** The stand crew, each starting on a different move of the routine. */
const CREW: { toon: Toon; firstMove: number }[] = [
  { toon: { base: '#8fe066', shade: '#4fa03a', light: '#d6f7b8' }, firstMove: 0 },
  { toon: { base: '#ab86ff', shade: '#7150cf', light: '#e2d6ff' }, firstMove: 2 },
  { toon: { base: '#5fd3ef', shade: '#2d93b5', light: '#cdf3fb' }, firstMove: 4 },
  { toon: { base: '#ff93c4', shade: '#cf5690', light: '#ffd9ea' }, firstMove: 6 },
]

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

/** A limb: a thick ink line under a colored one, so it reads at 60px. */
function LimbStroke({ d, color, width = 4 }: { d: string; color: string; width?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={OUTLINE} strokeWidth={width + 2.8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

/** The last point of a limb path ("M21 46 L16 54 L15 62" → [15, 62]), where the hand goes. */
const endOf = (path: string) => path.trim().split(/[\sML]+/).filter(Boolean).slice(-2).map(Number) as [number, number]

/**
 * The arms' rest pose, hanging loose from the shoulders at (21, 46) and
 * (39, 46). Every move turns them from here (app/aliens.css).
 */
const ARMS = { left: 'M21 46 L16 54 L15 61', right: 'M39 46 L44 54 L45 61' } as const

/** An arm from the shoulder, ending in a round mitten hand. */
function Arm({ side, toon }: { side: keyof typeof ARMS; toon: Toon }) {
  const d = ARMS[side]
  const [x, y] = endOf(d)
  return (
    <g className={`dj-alien-arm dj-alien-arm-${side}`}>
      <LimbStroke d={d} color={toon.base} />
      <circle cx={x} cy={y} r="3.3" fill={toon.light} stroke={OUTLINE} strokeWidth="1.4" />
    </g>
  )
}

/** A short leg from the hip at (26, 60) or (34, 60), in a chunky sneaker. */
function Leg({ side, toon }: { side: 'left' | 'right'; toon: Toon }) {
  const hip = side === 'left' ? 26 : 34
  const ankle = side === 'left' ? 25 : 35
  const toe = side === 'left' ? -2.6 : 2.6
  return (
    <g className={`dj-alien-leg dj-alien-leg-${side}`}>
      <LimbStroke d={`M${hip} 60 L${ankle} 74`} color={toon.base} />
      <path
        d={`M${ankle - 5 + toe} 79 Q${ankle - 5 + toe} 74 ${ankle + toe} 74 Q${ankle + 5.4 + toe} 74 ${ankle + 5.4 + toe} 79 Z`}
        fill="#f4f1ff"
        stroke={OUTLINE}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d={`M${ankle - 5 + toe} 78.6 H${ankle + 5.4 + toe}`} stroke={OUTLINE} strokeWidth="1.2" />
    </g>
  )
}

/** One eye: a white with an ink rim, a big pupil and two catch-lights. */
function Eye({ cx }: { cx: number }) {
  return (
    <>
      <ellipse cx={cx} cy="25" rx="5.4" ry="6.6" fill="#fff" stroke={OUTLINE} strokeWidth="1.4" />
      <circle cx={cx + 0.8} cy="26.2" r="3.1" fill={OUTLINE} />
      <circle cx={cx + 1.8} cy="24.8" r="1.2" fill="#fff" />
      <circle cx={cx - 0.2} cy="27.8" r="0.55" fill="#fff" />
    </>
  )
}

/**
 * A little cartoon alien: a round head with freckles, two antennae, big
 * blinking eyes, an open smile, a belly patch, mitten hands and sneakers.
 * Cycles through the dance routine (MOVES), switching moves at the end of a
 * loop. Under reduced motion no loop ends, so it stays still on its first
 * move's pose.
 */
function Alien({ toon, firstMove, index }: { toon: Toon; firstMove: number; index: number }) {
  const [step, setStep] = useState({ move: firstMove, loop: 0 })
  const move = MOVES[step.move]

  // The dancer group's own loop is the clock (limbs' events bubble too, so check the target).
  const onIteration = (event: AnimationEvent<SVGSVGElement>) => {
    if (!(event.target as Element).classList.contains('dj-alien-dancer')) return
    setStep(({ move: m, loop }) =>
      loop + 1 < MOVES[m].loops ? { move: m, loop: loop + 1 } : { move: (m + 1) % MOVES.length, loop: 0 },
    )
  }

  return (
    <svg
      viewBox="0 0 60 84"
      className="dj-alien"
      data-move={move.id}
      onAnimationIteration={onIteration}
      style={{ '--alien': toon.base, '--blink-delay': `${-index * 1.3}s`, animationDelay: `${-index * 0.13}s` } as CSSProperties}
    >
      {/* A soft shadow on the stand, so the crew stands on something. */}
      <ellipse cx="30" cy="80.5" rx="13" ry="2.4" fill="#000" fillOpacity="0.35" />
      {/* One group, so every part moves together and nothing comes loose. */}
      <g className="dj-alien-dancer">
        <Leg side="left" toon={toon} />
        <Leg side="right" toon={toon} />
        <Arm side="left" toon={toon} />
        <Arm side="right" toon={toon} />
        <ToonEllipse cx={30} cy={52} rx={10.5} ry={11.5} toon={toon}>
          <ellipse cx="30" cy="54.5" rx="5.6" ry="6.6" fill={toon.light} />
        </ToonEllipse>
        <g className="dj-alien-antennae">
          <LimbStroke d="M23 15 Q19 8 15 5" color={toon.base} width={2.2} />
          <LimbStroke d="M37 15 Q41 8 45 5" color={toon.base} width={2.2} />
          <circle cx="15" cy="5" r="3.2" fill={toon.light} stroke={OUTLINE} strokeWidth="1.4" className="dj-alien-tip" />
          <circle cx="45" cy="5" r="3.2" fill={toon.light} stroke={OUTLINE} strokeWidth="1.4" className="dj-alien-tip" />
        </g>
        <ToonEllipse cx={30} cy={26} rx={18} ry={15} toon={toon}>
          {/* Freckles: texture in the shade color. */}
          <circle cx="40" cy="15" r="2.1" fill={toon.shade} fillOpacity="0.6" />
          <circle cx="44.5" cy="20" r="1.2" fill={toon.shade} fillOpacity="0.6" />
          <circle cx="19" cy="14.5" r="1.4" fill={toon.shade} fillOpacity="0.6" />
        </ToonEllipse>
        <g className="dj-alien-eyes">
          <Eye cx={23} />
          <Eye cx={37} />
        </g>
        <ellipse cx="16.8" cy="31.5" rx="2.8" ry="1.7" fill="#ff5f96" fillOpacity="0.5" />
        <ellipse cx="43.2" cy="31.5" rx="2.8" ry="1.7" fill="#ff5f96" fillOpacity="0.5" />
        <path d="M25 32.4 Q30 39.5 35 32.4 Z" fill="#4a1830" stroke={OUTLINE} strokeWidth="1.3" strokeLinejoin="round" />
        <ellipse cx="30" cy="35.3" rx="2.3" ry="1.2" fill="#ff7aa2" />
      </g>
    </svg>
  )
}

/** Four aliens dancing along the DJ stand's top edge. */
export function StandAliens() {
  return (
    <div className="dj-aliens" aria-hidden="true">
      {CREW.map((alien, i) => (
        <Alien key={i} toon={alien.toon} firstMove={alien.firstMove} index={i} />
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
        <g
          key={x}
          className="party-alien-tentacle"
          style={{ animationDelay: `${-i * 0.3}s`, transformOrigin: `${x}px 88px` }}
        >
          <LimbStroke d={`M${x} 88 q-8 12 0 22 q8 10 0 22`} color={t.base} width={6} />
        </g>
      ))}
      <g className="party-alien-arm party-alien-arm-up">
        <LimbStroke d="M36 66 L18 52 L12 32" color={t.base} width={6} />
        <circle cx="12" cy="32" r="4.6" fill={t.light} stroke={OUTLINE} strokeWidth="1.8" />
      </g>
      <g className="party-alien-arm party-alien-arm-down">
        <LimbStroke d="M84 66 L100 74 L108 88" color={t.base} width={6} />
        <circle cx="108" cy="88" r="4.6" fill={t.light} stroke={OUTLINE} strokeWidth="1.8" />
      </g>
      <ToonEllipse cx={60} cy={66} rx={26} ry={24} toon={t} stroke={2.4}>
        <circle cx="76" cy="54" r="3" fill={t.shade} fillOpacity="0.6" />
        <circle cx="81" cy="62" r="1.8" fill={t.shade} fillOpacity="0.6" />
        <circle cx="42" cy="74" r="2.2" fill={t.shade} fillOpacity="0.6" />
      </ToonEllipse>
      <g className="party-alien-lid">
        <ellipse cx="60" cy="59" rx="12.5" ry="13" fill="#fff" stroke={OUTLINE} strokeWidth="2" />
        <g className="party-alien-eye">
          <circle cx="61" cy="61" r="6.8" fill="#3ddcff" stroke={OUTLINE} strokeWidth="1.4" />
          <circle cx="61" cy="61" r="3.4" fill={OUTLINE} />
          <circle cx="63.5" cy="58" r="1.8" fill="#fff" />
        </g>
      </g>
      <path d="M51 76 Q60 86 69 76 Z" fill="#4a1830" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="60" cy="80.2" rx="3.4" ry="1.7" fill="#ff7aa2" />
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
