'use client'

import { useEffect, useId, useState, type AnimationEvent, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'

/* The Aliens party light: four little aliens dancing on the DJ stand's top
   edge (StandAliens, inside the stand), and now and then a bigger alien in a
   bubble helmet floating and dancing across the sky (SpaceAlien, in the
   party-lights layer). Decorative and hidden from assistive tech. Look:
   app/aliens.css. */

/**
 * The stand crew: each does a real (family-friendly) dance move, with its
 * own starting arm pose; app/aliens.css animates the move. Shoulders sit at
 * (21, 46) and (39, 46) in the alien's 60 × 84 box.
 */
const CREW = [
  {
    // The Floss: straight arms swing together side to side while the hips swing the other way.
    move: 'floss',
    color: '#7cff6b',
    arms: ['M21 46 L16 57 L14 67', 'M39 46 L44 57 L46 67'],
  },
  {
    // The Robot: elbows bent square, moving in stiff ticks.
    move: 'robot',
    color: '#b06bff',
    arms: ['M21 46 L11 46 L11 36', 'M39 46 L49 46 L49 56'],
  },
  {
    // The Sprinkler: one hand behind the head, the other arm out, ticking across and sweeping back.
    move: 'sprinkler',
    color: '#3ddcff',
    arms: ['M21 46 L13 36 L22 22', 'M39 46 L51 44 L59 42'],
  },
  {
    // The Running Man: knees lift in turn as the feet slide back, fists pumping.
    move: 'running-man',
    color: '#ff4fa3',
    arms: ['M21 46 L15 53 L19 59', 'M39 46 L45 53 L41 59'],
  },
] as const

/** A little alien: big head, two antennae, round eyes, waving arms. */
function Alien({ color, move, arms, index }: { color: string; move: string; arms: readonly [string, string]; index: number }) {
  const id = useId()
  const skin = `${id}-skin`
  return (
    <svg
      viewBox="0 0 60 84"
      className="dj-alien"
      data-move={move}
      style={{ '--alien': color, animationDelay: `${-index * 0.13}s` } as CSSProperties}
    >
      <defs>
        <radialGradient id={skin} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.7" />
        </radialGradient>
      </defs>
      <g className="dj-alien-body">
        <g className="dj-alien-antennae">
          <path d="M23 16 Q19 8 15 4" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M37 16 Q41 8 45 4" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="15" cy="4" r="3" fill="#fff" className="dj-alien-tip" />
          <circle cx="45" cy="4" r="3" fill="#fff" className="dj-alien-tip" />
        </g>
        <path d={arms[0]} className="dj-alien-arm dj-alien-arm-left" stroke={color} />
        <path d={arms[1]} className="dj-alien-arm dj-alien-arm-right" stroke={color} />
        <ellipse cx="30" cy="53" rx="10" ry="12" fill={`url(#${skin})`} />
        <ellipse cx="30" cy="55" rx="5.5" ry="7" fill="#fff" fillOpacity="0.22" />
        <ellipse cx="30" cy="26" rx="18" ry="15" fill={`url(#${skin})`} />
        <ellipse cx="23" cy="25" rx="5" ry="6" fill="#fff" />
        <ellipse cx="37" cy="25" rx="5" ry="6" fill="#fff" />
        <circle cx="24" cy="26" r="2.7" fill="#10141b" className="dj-alien-pupil" />
        <circle cx="36" cy="26" r="2.7" fill="#10141b" className="dj-alien-pupil" />
        <path d="M25 33 Q30 37.5 35 33" stroke="#10141b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <path d="M26 64 L24 77 L19 79" className="dj-alien-leg dj-alien-leg-left" stroke={color} />
      <path d="M34 64 L36 77 L41 79" className="dj-alien-leg dj-alien-leg-right" stroke={color} />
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
const FIRST_VISIT_S = [6, 14] as const
const NEXT_VISIT_S = [25, 55] as const

const between = ([min, max]: readonly [number, number]) => min + Math.random() * (max - min)

/** One fly-by: in from one side, out the other, drifting up or down a little. */
const randomFlight = () => {
  const fromLeft = Math.random() < 0.5
  const y = 12 + Math.random() * 40
  return {
    '--alien-from-x': fromLeft ? '-20vw' : '110vw',
    '--alien-to-x': fromLeft ? '110vw' : '-20vw',
    '--alien-from-y': `${y}vh`,
    '--alien-to-y': `${y + (Math.random() * 20 - 10)}vh`,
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
 * across the sky, dancing as it goes. Under reduced motion it stays parked
 * in the upper left instead.
 */
export function SpaceAlien() {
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
    <div className="party-alien" style={flight ?? undefined} onAnimationEnd={onAnimationEnd}>
      <SpaceAlienArt />
    </div>
  )
}
