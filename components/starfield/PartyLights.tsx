'use client'

import { useState, type ComponentType, type CSSProperties } from 'react'
import { ExitPresence } from '@/lib/usePresence'
import { SpaceAlien } from './Aliens'
import { ChristmasTrees } from './ChristmasTrees'
import { Elves } from './Elves'
import { Santa } from './Santa'
import { Snow } from './Snow'
import { Spaceship } from './Spaceship'
import type { PartyLightId } from '@/lib/discoSeasonModel'
import type { FlyerProps } from './party'
import { between, pick, type Range } from './random'
import { useCrowdSize } from './useCrowdSize'

/** Shared CSS exit name (app/party-lights.css); trees retract with it. */
const LIGHT_FADE_OUT = 'party-light-fade-out'

/** Each beam's angle in a laser fan, as a share of --tilt (party-lights.css). */
const LASER_FAN = [-0.41, -0.21, 0, 0.21, 0.41]

/** Fans of thin laser beams from the bottom corners, sweeping slowly. */
function Lasers() {
  return (
    <div className="party-sky party-lasers">
      {(['left', 'right'] as const).map((side) => (
        <div key={side} className={`party-laser-fan party-laser-${side}`}>
          {LASER_FAN.map((fan) => (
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
    <div className="party-sky party-spots">
      <span className="party-spot party-spot-left" />
      <span className="party-spot party-spot-right" />
    </div>
  )
}

/** Aurora ribbons: their color pairs (hues) as CSS variables. */
const AURORA_RIBBONS = [
  { a: 140, b: 175 },
  { a: 165, b: 280 },
  { a: 120, b: 200 },
]

/**
 * Winter's northern lights: three soft ribbons of green, teal and violet
 * across the top of the sky, slowly rippling and drifting (app/winter.css).
 */
function Aurora() {
  return (
    <div className="party-sky party-aurora">
      {AURORA_RIBBONS.map(({ a, b }, i) => (
        <span key={i} style={{ '--aurora-a': a, '--aurora-b': b, '--aurora-i': i } as CSSProperties} />
      ))}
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
    <div className="party-sky party-floor">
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

/** Sky art per light; `null` for a light that only dances on the stand (DjStand's STAND_DANCERS). */
const EFFECTS: Record<PartyLightId, ComponentType | null> = {
  spots: Spotlights,
  lasers: Lasers,
  floor: DanceFloor,
  ship: () => <Flock Flyer={Spaceship} />,
  aliens: () => <Flock Flyer={SpaceAlien} />,
  aurora: Aurora,
  snow: Snow,
  santa: Santa,
  trees: ChristmasTrees,
  friends: null,
  elves: Elves,
}

/** Sky lights that have art (stand-only lights like Holiday friends stay out). */
const SKY_LIGHT_IDS = (Object.keys(EFFECTS) as PartyLightId[]).filter((id) => EFFECTS[id])

/**
 * The party lights switched on from the DJ stand. Decorative: behind the
 * page content, no pointer events, hidden from assistive tech. Each light
 * fades or retracts in and out (ExitPresence); still under reduced motion.
 * Look: app/party-lights.css (and app/trees.css, app/snow.css, app/santa.css,
 * app/elves.css, app/winter.css for season-specific enter/exit). No header
 * frost / snow ledge — Snow is falling flakes + ground drift only.
 */
export function PartyLights({ on }: { on: readonly PartyLightId[] }) {
  return (
    <div className="party-lights" aria-hidden="true">
      {SKY_LIGHT_IDS.map((id) => {
        const Effect = EFFECTS[id]
        return Effect ? (
          <ExitPresence key={id} show={on.includes(id)} exitAnimation={LIGHT_FADE_OUT} className={`party-light party-light-${id}`}>
            <Effect />
          </ExitPresence>
        ) : null
      })}
    </div>
  )
}
