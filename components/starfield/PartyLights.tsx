'use client'

import { useId, useState } from 'react'
import type { ComponentType, CSSProperties } from 'react'
import { SpaceAlien } from './Aliens'
import type { PartyLightId } from './party'
import { between, pick, type Range } from './random'
import { useCrowdSize } from './useCrowdSize'

/** One of several flyers of a kind: its place in the flock, and the flock's size. */
export interface FlyerProps {
  index: number
  count: number
}

/** Seconds for one loop of the saucers' flight path (party-ship-fly). */
const SHIP_LOOP_S = 56

/** Club-light colors on the ship's rim, chasing around it. */
const SHIP_LIGHTS = ['#ff4fa3', '#ffd23f', '#3ddcff', '#7cff6b', '#b06bff', '#ff8a3d', '#3ddcff', '#ff4fa3', '#ffd23f']

/**
 * A flying saucer with a glass dome, a ring of club lights and a colored
 * beam. Saucers in a flock share the flight path, spread evenly around it;
 * under reduced motion each parks in its own spot.
 */
function Spaceship({ index, count }: FlyerProps) {
  const id = useId()
  const hull = `${id}-hull`
  const dome = `${id}-dome`
  const beam = `${id}-beam`
  const style = {
    animationDelay: `${(-index * SHIP_LOOP_S) / count}s`,
    '--park-x': `${70 - index * 24}vw`,
  } as CSSProperties
  return (
    <div className="party-ship" style={style}>
      <svg viewBox="0 0 200 150" className="party-ship-art">
        <defs>
          <linearGradient id={hull} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9eef5" />
            <stop offset="0.45" stopColor="#8d9aac" />
            <stop offset="0.55" stopColor="#5b6778" />
            <stop offset="1" stopColor="#262e3a" />
          </linearGradient>
          <radialGradient id={dome} cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#e6fbff" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#7fd6ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#1b4f8a" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8f3ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#b06bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="82,72 118,72 168,150 32,150" fill={`url(#${beam})`} className="party-ship-beam" />
        <line x1="100" y1="10" x2="100" y2="24" stroke="#9aa7b8" strokeWidth="1.5" />
        <circle cx="100" cy="9" r="3" fill="#ff4fa3" className="party-ship-tip" />
        <path d="M66 52 A34 30 0 0 1 134 52 Z" fill={`url(#${dome})`} stroke="#cfe9ff" strokeOpacity="0.5" />
        <path d="M78 36 Q88 28 100 27" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="100" cy="58" rx="84" ry="16" fill={`url(#${hull})`} />
        <ellipse cx="100" cy="54" rx="84" ry="9" fill="none" stroke="#fff" strokeOpacity="0.35" />
        <ellipse cx="100" cy="66" rx="40" ry="7" fill="#1a2029" />
        {SHIP_LIGHTS.map((color, i) => {
          const angle = Math.PI * (0.08 + (0.84 * i) / (SHIP_LIGHTS.length - 1))
          return (
            <circle
              key={i}
              cx={100 - 72 * Math.cos(angle)}
              cy={60 + 9 * Math.sin(angle)}
              r="4"
              fill={color}
              className="party-ship-light"
              style={{ animationDelay: `${-i * 0.18}s`, color }}
            />
          )
        })}
      </svg>
    </div>
  )
}

/** Fans of thin laser beams from the bottom corners, sweeping slowly. */
function Lasers() {
  return (
    <div className="party-lasers">
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={`party-laser-fan party-laser-${side}`}>
          {/* Each beam's angle in the fan, as a share of --tilt (party-lights.css). */}
          {[-0.41, -0.21, 0, 0.21, 0.41].map((fan) => (
            <span key={fan} style={{ '--fan': fan } as CSSProperties} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Two soft searchlight cones from the top, crossing back and forth. */
function Spotlights() {
  return (
    <div className="party-spots">
      <span className="party-spot party-spot-left" />
      <span className="party-spot party-spot-right" />
    </div>
  )
}

/** Dance-floor pools of light: how many at once, their colors (hues) and how long each one lasts. */
const POOLS = 5
const POOL_HUES = [330, 190, 50, 280, 140, 20]
const POOL_SECONDS = [6, 7.5, 9, 6.5, 8]
/** Where a pool lands: anywhere across (% of the width), in the lower half of the screen above the DJ stand (% of the height). */
const POOL_X: Range = [5, 95]
const POOL_Y: Range = [38, 78]
/** A pool's size, in vmax. */
const POOL_SIZE: Range = [18, 32]

/** A pool somewhere on the floor, in one of the pool colors. */
const randomPool = () => ({
  x: between(POOL_X),
  y: between(POOL_Y),
  size: between(POOL_SIZE),
  hue: pick(POOL_HUES),
})

/**
 * Big round pools of colored light fading up and away at random spots, as if
 * club lights were shining on a dance floor. Each pool moves to a new random
 * spot and color while it's dark, between fades (animationiteration).
 */
function DanceFloor() {
  const [pools, setPools] = useState(() => Array.from({ length: POOLS }, randomPool))
  const move = (index: number) => setPools((all) => all.map((pool, i) => (i === index ? randomPool() : pool)))
  return (
    <div className="party-floor">
      {pools.map((pool, i) => (
        <span
          key={i}
          className="party-pool"
          onAnimationIteration={() => move(i)}
          style={
            {
              left: `${pool.x}%`,
              top: `${pool.y}%`,
              '--pool-size': `${pool.size}vmax`,
              '--pool-hue': pool.hue,
              animationDuration: `${POOL_SECONDS[i % POOL_SECONDS.length]}s`,
              animationDelay: `${-i * 1.7}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** One to three flyers of a kind, more on bigger screens (useCrowdSize). */
function Flock({ Flyer }: { Flyer: ComponentType<FlyerProps> }) {
  const count = useCrowdSize()
  return Array.from({ length: count }, (_, index) => <Flyer key={index} index={index} count={count} />)
}

const EFFECTS: Record<PartyLightId, () => React.ReactNode> = {
  spots: Spotlights,
  lasers: Lasers,
  floor: DanceFloor,
  ship: () => <Flock Flyer={Spaceship} />,
  aliens: () => <Flock Flyer={SpaceAlien} />,
}

/**
 * The party lights switched on from the DJ stand. Decorative: behind the
 * page content, no pointer events, hidden from assistive tech. Slow motion
 * only (nothing flashes), and still under reduced motion. Look:
 * app/party-lights.css.
 */
export function PartyLights({ on }: { on: readonly PartyLightId[] }) {
  if (on.length === 0) return null
  return (
    <div className="party-lights" aria-hidden="true">
      {on.map((id) => {
        const Effect = EFFECTS[id]
        return <Effect key={id} />
      })}
    </div>
  )
}
