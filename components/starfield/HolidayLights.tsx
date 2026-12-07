'use client'

import { useId } from 'react'
import { INK, INK_STICKER, InkShape, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { useExitPresence } from '@/lib/usePresence'
import { twinkleStyle } from './party'

/** One swag of wire between two hooks, in px (the drawing's units). */
const SWAG = 150
/** Enough swags to span a wide screen; the strip clips the rest. */
const SWAGS = 26
/** Soft bloom radius around each bulb; the strip must clear bulb center + this (with a little scale headroom). */
const GLOW_R = 16
/** Hot core of the glow (ellipse radii). */
const CORE_RX = 2
const CORE_RY = 3.6
/** The strip's height; matches --holiday-lights-h (app/winter.css). Clears GLOW_R at peak sparkle. */
const HEIGHT = 48
/** The wire's ends and how low it dips, per swag: shallow, so the strip's overhang (the page steps down by it) stays small. */
const WIRE_TOP = 5
const WIRE_SAG = 14
/** Where the bulbs hang along each swag (0 to 1). */
const BULB_STOPS = [0.14, 0.38, 0.62, 0.86]
/** Holiday bulb colors, in the order they repeat (shared with the Trees' lights). */
export const HOLIDAY_BULBS = [PALETTE.red, PALETTE.green, PALETTE.gold, PALETTE.blue]
/** How far a bulb's glass hangs below its socket (its center), and its hot core a little above that. */
const BULB_DROP = 11
const CORE_DROP = BULB_DROP - 2

/** A point on a swag's curve (quadratic, from (x0, WIRE_TOP) through the sag to (x0 + SWAG, WIRE_TOP)). */
const onSwag = (x0: number, t: number) => ({
  x: x0 + SWAG * t,
  y: WIRE_TOP + 4 * t * (1 - t) * (WIRE_SAG - WIRE_TOP),
})

const WIRE = Array.from({ length: SWAGS }, (_, i) => `M${i * SWAG} ${WIRE_TOP} Q${i * SWAG + SWAG / 2} ${2 * WIRE_SAG - WIRE_TOP} ${(i + 1) * SWAG} ${WIRE_TOP}`).join(' ')

const BULBS = Array.from({ length: SWAGS * BULB_STOPS.length }, (_, i) => {
  const { x, y } = onSwag(Math.floor(i / BULB_STOPS.length) * SWAG, BULB_STOPS[i % BULB_STOPS.length])
  return {
    x,
    y,
    paintIndex: i % HOLIDAY_BULBS.length,
    paint: HOLIDAY_BULBS[i % HOLIDAY_BULBS.length],
    /** A small, uneven tilt (-8, 0 or 8 degrees), so the string looks hung by hand. */
    tilt: ((i * 5) % 3) * 8 - 8,
    style: twinkleStyle(i),
  }
})

/** Turns a bulb's parts about its socket. */
const hang = ({ x, y, tilt }: { x: number; y: number; tilt: number }) => `rotate(${tilt} ${x} ${y})`

/** A bulb hanging under the wire at (x, y): a dark socket and a glass drop, tilted a little. */
type BulbSpec = (typeof BULBS)[number]

function Bulb({ x, y, paint, tilt }: BulbSpec) {
  return (
    <g transform={hang({ x, y, tilt })}>
      <rect x={x - 2.5} y={y} width="5" height="5" rx="1" fill={PALETTE.steel.shade} stroke={INK.color} strokeWidth={INK.detail} />
      <InkShape d={ellipsePath(x, y + BULB_DROP, 4.2, 6.5)} paint={paint} light={[-1.2, -1.2]} weight={INK.medium} />
    </g>
  )
}

/**
 * The Winter season's header decor: a string of holiday lights swagged along
 * the bottom edge of the header, in the site's ink style
 * (components/illustration/ink.tsx). It drops in when Disco starts and goes
 * back up under the header when it ends. Two layers: the wire and bulbs,
 * drawn once with one wobble on a layer of their own (rasterized once), and
 * over them the light: each bulb's soft glow and hot core, swelling and
 * fading on its own slow clock. Decorative: no pointer events, hidden from
 * assistive tech, under the header and its popovers. Look: app/winter.css.
 */
export function HolidayLights({ show }: { show: boolean }) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'header-decor-rise')
  const glowId = useId()
  if (!rendered) return null
  const box = { width: SWAG * SWAGS, height: HEIGHT, viewBox: `0 0 ${SWAG * SWAGS} ${HEIGHT}` }
  return (
    <div className="holiday-lights" aria-hidden="true" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
      <svg {...box} className="holiday-lights-ink">
        <g filter={INK_STICKER}>
          <path d={WIRE} fill="none" stroke={INK.color} strokeWidth={INK.medium} />
          {BULBS.map((bulb) => (
            <Bulb key={bulb.x} {...bulb} />
          ))}
        </g>
      </svg>
      <svg {...box} className="holiday-lights-glow">
        <defs>
          {HOLIDAY_BULBS.map((paint, i) => (
            <radialGradient key={paint.base} id={`${glowId}-${i}`}>
              <stop offset="0" stopColor={paint.base} stopOpacity="0.9" />
              <stop offset="1" stopColor={paint.base} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {BULBS.map((bulb) => (
          <g key={bulb.x} className="holiday-bulb-light" transform={hang(bulb)} style={bulb.style}>
            <circle cx={bulb.x} cy={bulb.y + BULB_DROP} r={GLOW_R} fill={svgUrl(`${glowId}-${bulb.paintIndex}`)} />
            <ellipse cx={bulb.x - 1} cy={bulb.y + CORE_DROP} rx={CORE_RX} ry={CORE_RY} fill={INK.glint} />
          </g>
        ))}
      </svg>
    </div>
  )
}
