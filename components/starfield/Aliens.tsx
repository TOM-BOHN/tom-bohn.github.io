'use client'

import { useEffect, useId, useState, type AnimationEvent, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { between, type Range } from './random'

/* The Aliens party light: four little aliens dancing on the DJ stand's top
   edge (StandAliens, inside the stand), and now and then a bigger alien in a
   bubble helmet floating and dancing across the sky (SpaceAlien, in the
   party-lights layer). Decorative and hidden from assistive tech. Look:
   app/aliens.css. */

/**
 * The stand crew: each does a real (family-friendly) dance move, with its
 * own starting arm pose; app/aliens.css animates the move. In the alien's
 * 60 × 84 box the shoulders sit at (21, 46) and (39, 46), the hips at
 * (26, 62) and (34, 62), and the feet on the floor at y 80.
 */
const CREW = [
  {
    // The Floss: straight arms swing together side to side while the hips swing the other way.
    move: 'floss',
    color: '#7cff6b',
    arms: ['M21 46 L17 56 L15 65', 'M39 46 L43 56 L45 65'],
  },
  {
    // The Robot: elbows bent square, popping smoothly from pose to pose.
    move: 'robot',
    color: '#b06bff',
    arms: ['M21 46 L12 47 L12 38', 'M39 46 L48 47 L48 56'],
  },
  {
    // The Sprinkler: one hand behind the head, the other arm out, stepping across and sweeping back.
    move: 'sprinkler',
    color: '#3ddcff',
    arms: ['M21 46 L14 37 L21 25', 'M39 46 L50 44 L57 42'],
  },
  {
    // The Running Man: knees lift in turn, fists pumping.
    move: 'running-man',
    color: '#ff4fa3',
    arms: ['M21 46 L15 52 L18 58', 'M39 46 L45 52 L42 58'],
  },
] as const

const OUTLINE = '#0b0f16'

/** The last point of a limb path ("M21 46 L17 56 L15 65" → [15, 65]), where the hand goes. */
const endOf = (path: string) => path.trim().split(/[\sML]+/).filter(Boolean).slice(-2).map(Number) as [number, number]

/** A limb's stroke: a dark outline under the colored line. */
function LimbStroke({ d, color }: { d: string; color: string }) {
  return (
    <>
      <path d={d} stroke={OUTLINE} strokeOpacity="0.45" strokeWidth="5.6" />
      <path d={d} stroke={color} strokeWidth="3.6" />
    </>
  )
}

/** An arm: the limb, ending in a hand. */
function Limb({ d, color, className }: { d: string; color: string; className: string }) {
  const [x, y] = endOf(d)
  return (
    <g className={className}>
      <LimbStroke d={d} color={color} />
      <circle cx={x} cy={y} r="2.9" fill={color} stroke={OUTLINE} strokeOpacity="0.45" strokeWidth="1" />
    </g>
  )
}

/** A leg from the hip, with a rounded foot. */
function Leg({ side, color, skin }: { side: 'left' | 'right'; color: string; skin: string }) {
  const hip = side === 'left' ? 26 : 34
  const ankle = side === 'left' ? 25 : 35
  const toe = side === 'left' ? -2.5 : 2.5
  const d = `M${hip} 60 L${ankle} 75`
  return (
    <g className={`dj-alien-leg dj-alien-leg-${side}`}>
      <LimbStroke d={d} color={color} />
      <ellipse cx={ankle + toe} cy="77.5" rx="4.8" ry="2.6" fill={skin} stroke={OUTLINE} strokeOpacity="0.45" strokeWidth="1" />
    </g>
  )
}

/** A little alien: big head, antennae, shiny eyes, rosy cheeks, hands and feet. */
function Alien({ color, move, arms, index }: { color: string; move: string; arms: readonly [string, string]; index: number }) {
  const id = useId()
  const skin = `${id}-skin`
  const fill = `url(#${skin})`
  return (
    <svg
      viewBox="0 0 60 84"
      className="dj-alien"
      data-move={move}
      style={{ '--alien': color, animationDelay: `${-index * 0.13}s` } as CSSProperties}
    >
      <defs>
        <radialGradient id={skin} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.75" />
        </radialGradient>
      </defs>
      {/* One group, so every part moves together and nothing comes loose. */}
      <g className="dj-alien-dancer">
        <Leg side="left" color={color} skin={fill} />
        <Leg side="right" color={color} skin={fill} />
        <Limb d={arms[0]} color={color} className="dj-alien-arm dj-alien-arm-left" />
        <Limb d={arms[1]} color={color} className="dj-alien-arm dj-alien-arm-right" />
        <ellipse cx="30" cy="52" rx="10.5" ry="12" fill={fill} stroke={OUTLINE} strokeOpacity="0.45" />
        <ellipse cx="30" cy="54" rx="5.5" ry="7" fill="#fff" fillOpacity="0.25" />
        <g className="dj-alien-antennae">
          <path d="M23 16 Q19 8 15 4.5" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M37 16 Q41 8 45 4.5" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="15" cy="4.5" r="3" fill="#fff" stroke={color} className="dj-alien-tip" />
          <circle cx="45" cy="4.5" r="3" fill="#fff" stroke={color} className="dj-alien-tip" />
        </g>
        <ellipse cx="30" cy="26" rx="18" ry="15" fill={fill} stroke={OUTLINE} strokeOpacity="0.45" />
        <ellipse cx="23" cy="25" rx="5" ry="6" fill="#fff" stroke={OUTLINE} strokeOpacity="0.3" strokeWidth="0.8" />
        <ellipse cx="37" cy="25" rx="5" ry="6" fill="#fff" stroke={OUTLINE} strokeOpacity="0.3" strokeWidth="0.8" />
        <circle cx="24" cy="26" r="2.8" fill="#10141b" />
        <circle cx="36" cy="26" r="2.8" fill="#10141b" />
        <circle cx="25" cy="24.8" r="1" fill="#fff" />
        <circle cx="37" cy="24.8" r="1" fill="#fff" />
        <ellipse cx="17.5" cy="31" rx="2.6" ry="1.6" fill="#ff6fa8" fillOpacity="0.45" />
        <ellipse cx="42.5" cy="31" rx="2.6" ry="1.6" fill="#ff6fa8" fillOpacity="0.45" />
        <path d="M25 33 Q30 37.5 35 33" stroke="#10141b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** Four aliens dancing along the DJ stand's top edge. */
export function StandAliens() {
  return (
    <div className="dj-aliens" aria-hidden="true">
      {CREW.map((alien, i) => (
        <Alien key={alien.move} color={alien.color} move={alien.move} arms={alien.arms} index={i} />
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

/** The space alien: one big eye, a bubble helmet, tentacles, doing the Disco Point. */
function SpaceAlienArt() {
  const id = useId()
  const glass = `${id}-glass`
  const skin = `${id}-skin`
  return (
    <svg viewBox="0 0 120 150" className="party-alien-art">
      <defs>
        <radialGradient id={glass} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#e6fbff" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#7fd6ff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#3ddcff" stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id={skin} cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#ffd1f0" />
          <stop offset="0.4" stopColor="#ff6fc0" />
          <stop offset="1" stopColor="#8f2f9f" />
        </radialGradient>
      </defs>
      {[44, 60, 76].map((x, i) => (
        <path
          key={x}
          d={`M${x} 88 q-8 12 0 22 q8 10 0 22`}
          className="party-alien-tentacle"
          stroke="#ff6fc0"
          style={{ animationDelay: `${-i * 0.3}s`, transformOrigin: `${x}px 88px` }}
        />
      ))}
      <path d="M36 66 L18 52 L12 32" className="party-alien-arm party-alien-arm-up" stroke="#ff6fc0" />
      <path d="M84 66 L100 74 L108 88" className="party-alien-arm party-alien-arm-down" stroke="#ff6fc0" />
      <ellipse cx="60" cy="66" rx="26" ry="24" fill={`url(#${skin})`} />
      <ellipse cx="60" cy="60" rx="12" ry="12" fill="#fff" />
      <circle cx="61" cy="61" r="6.5" fill="#3ddcff" className="party-alien-eye" />
      <circle cx="61" cy="61" r="3" fill="#0b0f16" className="party-alien-eye" />
      <circle cx="57" cy="57" r="2" fill="#fff" />
      <path d="M52 76 Q60 82 68 76" stroke="#3a0d3f" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="90" rx="30" ry="6" fill="#8d9aac" stroke="#e9eef5" strokeOpacity="0.6" />
      <circle cx="60" cy="56" r="44" fill={`url(#${glass})`} stroke="#cfe9ff" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M30 40 Q38 22 58 18" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Now and then (first after 6–14s, then every 25–55s) a space alien floats
 * across the sky, dancing as it goes; each alien in a flock keeps its own
 * random schedule. Under reduced motion each stays parked, down a diagonal
 * from the upper left.
 */
export function SpaceAlien({ index }: { index: number }) {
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
  const park = { '--park-x': `${6 + index * 28}vw`, '--park-y': `${18 + index * 14}vh` } as CSSProperties
  return (
    <div className="party-alien" style={{ ...park, ...flight }} onAnimationEnd={onAnimationEnd}>
      <SpaceAlienArt />
    </div>
  )
}
