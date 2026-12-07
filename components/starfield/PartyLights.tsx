'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ComponentType, CSSProperties, Ref } from 'react'
import { INK, INK_IDS, INK_STICKER, INK_WOBBLE, InkFlat, InkLine, InkShape, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { ExitPresence, useExitPresence } from '@/lib/usePresence'
import { SpaceAlien } from './Aliens'
import { ChristmasTrees } from './ChristmasTrees'
import { Santa } from './Santa'
import type { PartyLightId } from '@/lib/discoSeasonModel'
import { flockStyle, type FlyerProps } from './party'
import { between, pick, type Range } from './random'
import { useCrowdSize } from './useCrowdSize'

/** Shared CSS exit name (app/party-lights.css); trees retract with it. */
const LIGHT_FADE_OUT = 'party-light-fade-out'

/** Club-light colors on the ship's rim, chasing around it. */
const SHIP_LIGHTS = ['#ff4fa3', '#ffd23f', '#3ddcff', '#7cff6b', '#b06bff', '#ff8a3d', '#3ddcff', '#ff4fa3', '#ffd23f']

/**
 * A flying saucer in the site's ink style (components/illustration/ink.tsx):
 * a steel hull and a glass dome with a little pilot, a ring of club lights
 * that glow in turn and a colored beam. The lights and the beam sit outside
 * the drawing's wobble, so their glow doesn't re-filter the hull every frame.
 * Saucers in a flock share the flight path, spread evenly around it; under
 * reduced motion each parks in its own spot.
 */
function Spaceship(flyer: FlyerProps) {
  const beam = `${useId()}-beam`
  const pilot = PALETTE.lime
  return (
    <div className="party-ship" style={flockStyle(flyer)}>
      <svg viewBox="0 0 200 150" className="party-ship-art">
        <defs>
          <linearGradient id={beam} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8f3ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#b06bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="82,72 118,72 168,150 32,150" fill={svgUrl(beam)} className="party-ship-beam" />
        <g filter={INK_STICKER}>
          <InkLine d="M100 24 V12" width={INK.medium} />
          <InkShape d="M66 52 A34 30 0 0 1 134 52 Z" paint={PALETTE.sky} light={[-3, -2]}>
            {/* The pilot, peeking out over the rim. */}
            <InkFlat d={ellipsePath(100, 47, 11, 10)} paint={pilot} />
            <circle cx="96" cy="45" r="2" fill={INK.color} />
            <circle cx="104" cy="45" r="2" fill={INK.color} />
          </InkShape>
          <InkLine d="M76 40 Q84 30 96 28" width={2.4} />
          <InkShape d={ellipsePath(100, 58, 84, 16)} paint={PALETTE.steel} light={[-3, -4]}>
            <path d={ellipsePath(100, 54, 84, 9)} fill="none" stroke={INK.color} strokeWidth={INK.detail} />
          </InkShape>
          <InkShape d={ellipsePath(100, 68, 40, 7)} paint={{ base: '#3a4252', shade: '#232833' }} light={[-2, -1.5]} weight={INK.medium} />
        </g>
        <InkFlat d={ellipsePath(100, 9, 3.4, 3.4)} paint={{ base: '#ff4fa3' }} className="party-ship-tip" />
        {SHIP_LIGHTS.map((color, i) => {
          const angle = Math.PI * (0.08 + (0.84 * i) / (SHIP_LIGHTS.length - 1))
          return (
            <InkFlat
              key={i}
              d={ellipsePath(100 - 72 * Math.cos(angle), 60 + 9 * Math.sin(angle), 4, 4)}
              paint={{ base: color }}
              className="party-ship-light"
              style={{ animationDelay: `${-i * 0.18}s`, color }}
            />
          )
        })}
      </svg>
    </div>
  )
}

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

/**
 * Snow: three layers of flakes, small and slow at the back to big and quick
 * at the front. Each layer is one tile of flakes repeated across the sky,
 * falling exactly one tile per loop (so it never jumps) and swaying on its
 * own; only transforms move, so it costs next to nothing. `tile` and `size`
 * in px, `fall` in s.
 */
const SNOW_LAYERS = [
  { size: 2, tile: 170, flakes: 9, fall: 16, sway: 7, opacity: 0.55 },
  { size: 3, tile: 250, flakes: 8, fall: 11, sway: 5, opacity: 0.75 },
  { size: 5, tile: 360, flakes: 6, fall: 7.5, sway: 4, opacity: 0.9 },
]
/** Spreads a tile's flakes evenly but irregularly (the golden ratio), the same on every visit. */
const GOLDEN = 0.618034

/** A layer's tile of flakes, as soft white dots (background images). */
const snowTile = ({ size, tile, flakes }: (typeof SNOW_LAYERS)[number]) =>
  Array.from({ length: flakes }, (_, i) => {
    const x = Math.round(((i * GOLDEN + 0.13) % 1) * tile)
    const y = Math.round(((i + 0.5) / flakes) * tile)
    return `radial-gradient(circle ${size}px at ${x}px ${y}px, #fff 45%, transparent)`
  }).join(', ')

/**
 * When a presence host gets `data-leaving`, freeze `prop` at its live animated
 * value and transition to `hidden`. Cancelling a long rise animation and
 * starting a sink from keyframes restarts at the resting "full" style — this
 * keeps the leave continuous from wherever the bank had gotten (app/snow.css).
 */
function useLeaveFromCurrent<T extends HTMLElement>(
  hostSelector: string,
  prop: 'translate' | 'scale',
  hidden: string,
  durationVar: string,
) {
  const ref = useRef<T | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const host = el.closest(hostSelector)
    if (!host) return

    let left = false
    const leave = () => {
      if (left || !host.hasAttribute('data-leaving')) return
      left = true
      // commitStyles writes the live animated value into the style attribute
      // so cancelling the rise does not snap to the resting "full" cascade.
      for (const anim of el.getAnimations()) {
        try {
          anim.commitStyles()
        } catch {
          /* not every animation type supports commitStyles */
        }
        anim.cancel()
      }
      const live = getComputedStyle(el)[prop]
      el.style.transition = 'none'
      if (!el.style[prop] || el.style[prop] === 'none') {
        el.style[prop] = live === 'none' ? (prop === 'translate' ? '0px' : '1') : live
      }
      void el.offsetWidth
      requestAnimationFrame(() => {
        el.style.transition = `${prop} var(${durationVar}) ease-in`
        el.style[prop] = hidden
      })
    }

    const observer = new MutationObserver(leave)
    observer.observe(host, { attributes: true, attributeFilter: ['data-leaving'] })
    if (host.hasAttribute('data-leaving')) leave()
    return () => observer.disconnect()
  }, [hostSelector, prop, hidden, durationVar])
  return ref
}

/** Ink snow paint — same paper white as the DJ-stand bank (DjStand StandSnow). */
const SKY_SNOW = PALETTE.white
/** Ground-bank drawing width in SVG units (stretched to the viewport). */
const DRIFT_W = 1400
const DRIFT_H = 56
/** Header ledge drawing width / height in SVG units. */
const LEDGE_W = 1400
const LEDGE_H = 28

/** Scalloped pack + mound dots, same silhouette language as StandSnow's rim. */
function inkSnowBank(width: number, height: number, step = 20) {
  const top = height * 0.55
  const mounds: { cx: number; cy: number; rx: number; ry: number }[] = []
  let pack = `M0 ${height} L0 ${top}`
  let x = 0
  let i = 0
  while (x < width) {
    const rx = 8 + ((i * 5) % 8)
    const ry = 6 + ((i * 3) % 6)
    const cy = top - 4 - ((i * 3) % 7)
    mounds.push({ cx: x + rx, cy, rx, ry })
    if (i % 2 === 0) mounds.push({ cx: x + rx + 10, cy: cy + 4, rx: 5 + (i % 3), ry: 4 + (i % 2) })
    const next = Math.min(width, x + step + ((i * 7) % 10))
    const peak = top - 16 - ((i * 5) % 9)
    pack += ` Q${(x + next) / 2} ${peak} ${next} ${top - 2 - (i % 4)}`
    x = next
    i += 1
  }
  pack += ` L${width} ${height} Z`
  return { pack, mounds }
}

/**
 * Wire frost: overlapping mounds along the cord (no full-width slab). Top
 * sits under the header; bottom scallops + sparse drips read as snow, not a
 * white bar when the gather animation runs.
 */
function inkSnowLedge(width: number, height: number) {
  const mounds: { cx: number; cy: number; rx: number; ry: number }[] = []
  let x = 4
  let i = 0
  while (x < width - 4) {
    const rx = 7 + ((i * 4) % 6)
    const ry = 4 + ((i * 3) % 4)
    /* Sit low in the ledge box so the bulk hangs below the header edge
       (y≈0 is tucked under the bar and reads as a flat white strip). */
    const cy = 6 + (i % 4) + ry * 0.15
    mounds.push({ cx: x, cy, rx, ry })
    if (i % 3 !== 1) mounds.push({ cx: x + rx * 0.65, cy: cy + 1.5, rx: 4 + (i % 3), ry: 2.8 + (i % 2) })
    x += 14 + ((i * 5) % 9)
    i += 1
  }
  const drips = [36, 110, 195, 310, 455, 600, 760, 920, 1085, 1260]
    .filter((dx) => dx < width - 8)
    .map((dx, n) => {
      const h = 8 + (n % 4) * 2.4
      return `M${dx} 10 Q${dx - 1.4} ${10 + h * 0.55} ${dx} ${10 + h} Q${dx + 1.4} ${10 + h * 0.55} ${dx} 10 Z`
    })
  return { mounds, drips }
}

/**
 * Ground snow bank: ink mounds + paper grain like the DJ-stand snow
 * (app/snow.css positions/animates the wrapper).
 */
function GroundSnowDrift({ driftRef }: { driftRef: Ref<HTMLSpanElement | null> }) {
  const { pack, mounds } = useMemo(() => inkSnowBank(DRIFT_W, DRIFT_H), [])
  return (
    <span ref={driftRef} className="party-snow-drift">
      {/* xMidYMax slice: keep ink grain unstretched, pin the bank to the ground. */}
      <svg className="party-snow-drift-art" viewBox={`0 0 ${DRIFT_W} ${DRIFT_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <InkShape d={pack} paint={SKY_SNOW} light={[-1.4, -1.2]} weight={INK.detail} />
        <path d={pack} fill={svgUrl(INK_IDS.paper)} pointerEvents="none" />
        <g filter={INK_WOBBLE}>
          {mounds.map(({ cx, cy, rx, ry }) => (
            <InkShape key={`${cx.toFixed(0)}-${ry}`} d={ellipsePath(cx, cy, rx, ry)} paint={SKY_SNOW} light={[-1.2, -1]} weight={INK.detail} />
          ))}
        </g>
      </svg>
    </span>
  )
}

/** Header-wire frost in the same ink language (no flat white box on gather). */
function SnowLedgeArt() {
  const { mounds, drips } = useMemo(() => inkSnowLedge(LEDGE_W, LEDGE_H), [])
  return (
    <svg className="snow-ledge-art" viewBox={`0 0 ${LEDGE_W} ${LEDGE_H}`} preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <g filter={INK_WOBBLE}>
        {mounds.map(({ cx, cy, rx, ry }) => (
          <InkShape key={`l-${cx.toFixed(0)}-${rx}`} d={ellipsePath(cx, cy, rx, ry)} paint={SKY_SNOW} light={[-1, -0.8]} weight={INK.detail} />
        ))}
        {drips.map((d) => (
          <InkShape key={d.slice(0, 18)} d={d} paint={SKY_SNOW} light={[-0.6, -0.4]} weight={INK.detail} />
        ))}
      </g>
      {/* Paper grain over the mounds only (clip to their union via stacked fills). */}
      {mounds.map(({ cx, cy, rx, ry }) => (
        <path key={`p-${cx.toFixed(0)}`} d={ellipsePath(cx, cy, rx, ry)} fill={svgUrl(INK_IDS.paper)} pointerEvents="none" />
      ))}
    </svg>
  )
}

/** Winter's snowfall and the snow that settles (app/snow.css); still under reduced motion. */
function Snow() {
  const driftRef = useLeaveFromCurrent<HTMLSpanElement>('.party-light-snow', 'translate', '0 100%', '--party-light-leave-s')
  return (
    <div className="party-sky party-snow">
      <GroundSnowDrift driftRef={driftRef} />
      {SNOW_LAYERS.map((layer) => (
        <span
          key={layer.tile}
          className="party-snow-layer"
          style={{ '--snow-sway': `${layer.sway}s`, opacity: layer.opacity } as CSSProperties}
        >
          <i style={{ '--tile': `${layer.tile}px`, '--snow-fall': `${layer.fall}s`, backgroundImage: snowTile(layer) } as CSSProperties} />
        </span>
      ))}
    </div>
  )
}

/** Snow's ledge gathering under the header (HEADER_EFFECTS). */
function SnowLedge() {
  const ledgeRef = useLeaveFromCurrent<HTMLDivElement>('.party-lights-header', 'translate', '0 -110%', '--header-decor-rise-s')
  return (
    <div ref={ledgeRef} className="snow-ledge">
      <SnowLedgeArt />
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
}

/** A light's piece that hangs from the header, above the page (the party lights' header layer). */
const HEADER_EFFECTS: Partial<Record<PartyLightId, ComponentType>> = {
  snow: SnowLedge,
}

/** The art for the lights that are on, from one of the maps above. */
const artFor = (on: readonly PartyLightId[], art: Partial<Record<PartyLightId, ComponentType | null>>) =>
  on.flatMap((id) => {
    const Effect = art[id]
    return Effect ? [<Effect key={id} />] : []
  })

/** Sky lights that have art (stand-only lights like Holiday friends stay out). */
const SKY_LIGHT_IDS = (Object.keys(EFFECTS) as PartyLightId[]).filter((id) => EFFECTS[id])

/**
 * The party lights switched on from the DJ stand. Decorative: behind the
 * page content (a piece that hangs from the header sits above it, in its
 * own layer), no pointer events, hidden from assistive tech. Each light
 * fades or retracts in and out (ExitPresence); still under reduced motion.
 * Look: app/party-lights.css (and app/trees.css, app/snow.css, app/santa.css,
 * app/winter.css for season-specific enter/exit).
 */
export function PartyLights({ on }: { on: readonly PartyLightId[] }) {
  return (
    <>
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
      <HeaderLayer on={on} />
    </>
  )
}

/**
 * The header pieces of the lights that are on (HEADER_EFFECTS). When the
 * last one goes off, or Disco ends, the layer keeps the pieces it showed
 * while they rise back under the header with the holiday lights
 * (header-decor-rise, app/party-lights.css).
 */
function HeaderLayer({ on }: { on: readonly PartyLightId[] }) {
  const ids = on.filter((id) => HEADER_EFFECTS[id])
  const { rendered, leaving, onAnimationEnd } = useExitPresence(ids.length > 0, 'header-decor-rise')
  const [shown, setShown] = useState(ids)
  if (ids.length > 0 && ids.join() !== shown.join()) setShown(ids)
  if (!rendered) return null
  return (
    <div className="party-lights-header" aria-hidden="true" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
      {artFor(leaving ? shown : ids, HEADER_EFFECTS)}
    </div>
  )
}
