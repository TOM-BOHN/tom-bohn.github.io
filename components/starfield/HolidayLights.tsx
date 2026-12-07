'use client'

import { useId, type CSSProperties } from 'react'
import { INK, InkShape, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { useExitPresence } from '@/lib/usePresence'
import { twinkleStyle } from './party'

/** One swag of wire between two hooks, in px (the drawing's units). */
const SWAG = 150
/** Enough swags to span a wide screen; the strip clips the rest. */
const SWAGS = 26
/** Soft bloom radius around each bulb; the strip must clear bulb center + this (with a little scale headroom). */
const GLOW_R = 16
/** Specular shimmer on the glass face (upper-left). */
const GLINT_RX = 1.5
const GLINT_RY = 2.1
const GLINT_DX = -1.3
const GLINT_DY = -2.2
/** The strip's height; matches --holiday-lights-h (app/winter.css). Clears GLOW_R at peak sparkle. */
const HEIGHT = 48
/** The wire's ends and how low it dips, per swag: shallow, so the strip's overhang (the page steps down by it) stays small. */
const WIRE_TOP = 5
const WIRE_SAG = 14
/** Where the bulbs hang along each swag (0 to 1). */
const BULB_STOPS = [0.14, 0.38, 0.62, 0.86]
/** Holiday bulb colors, in the order they repeat (shared with the Trees' lights). */
export const HOLIDAY_BULBS = [PALETTE.red, PALETTE.green, PALETTE.gold, PALETTE.blue]
/** How far a bulb's glass center hangs below its socket. */
const BULB_DROP = 11

/** A point on a swag's curve (quadratic, from (x0, WIRE_TOP) through the sag to (x0 + SWAG, WIRE_TOP)). */
const onSwag = (x0: number, t: number) => ({
  x: x0 + SWAG * t,
  y: WIRE_TOP + 4 * t * (1 - t) * (WIRE_SAG - WIRE_TOP),
})

const WIRE = Array.from({ length: SWAGS }, (_, i) => `M${i * SWAG} ${WIRE_TOP} Q${i * SWAG + SWAG / 2} ${2 * WIRE_SAG - WIRE_TOP} ${(i + 1) * SWAG} ${WIRE_TOP}`).join(' ')

const BULBS = Array.from({ length: SWAGS * BULB_STOPS.length }, (_, i) => {
  const { x, y } = onSwag(Math.floor(i / BULB_STOPS.length) * SWAG, BULB_STOPS[i % BULB_STOPS.length])
  return {
    i,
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

/** Soft bloom + specular shimmer, hung on the same socket as the ink bulb. */
function BulbGlow({ x, y, tilt, paintIndex, style, glowId }: BulbSpec & { glowId: string }) {
  const glassX = x
  const glassY = y + BULB_DROP
  return (
    <g
      className="holiday-bulb-light"
      transform={hang({ x, y, tilt })}
      style={
        {
          ...style,
          transformBox: 'view-box',
          transformOrigin: `${glassX}px ${glassY}px`,
        } as CSSProperties
      }
    >
      <circle cx={glassX} cy={glassY} r={GLOW_R} fill={svgUrl(`${glowId}-${paintIndex}`)} />
      <ellipse cx={glassX + GLINT_DX} cy={glassY + GLINT_DY} rx={GLINT_RX} ry={GLINT_RY} fill={INK.glint} />
    </g>
  )
}

/**
 * The Winter season's header decor: a string of holiday lights swagged along
 * the bottom edge of the header, in the site's ink style
 * (components/illustration/ink.tsx). It drops in when Disco starts and goes
 * back up under the header when it ends. Ink and glow share one SVG with the
 * same user-space displacement so shimmers stay on the glass while the strip
 * wobbles; each bulb's bloom twinkles on its own clock. Decorative: no
 * pointer events, hidden from assistive tech. Look: app/winter.css.
 */
export function HolidayLights({ show }: { show: boolean }) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'header-decor-rise')
  const uid = useId()
  if (!rendered) return null
  const width = SWAG * SWAGS
  // Same user-space noise for ink + glow so displacement can't drift them apart.
  const filterBox = { filterUnits: 'userSpaceOnUse' as const, x: -24, y: -24, width: width + 48, height: HEIGHT + 48 }
  return (
    <div className="holiday-lights" aria-hidden="true" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
      <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} className="holiday-lights-art">
        <defs>
          <filter id={`${uid}-displace`} {...filterBox}>
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id={`${uid}-sticker`} {...filterBox}>
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="1" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="drawn" />
            <feMorphology in="drawn" operator="dilate" radius="1.2" result="grown" />
            <feFlood floodColor={PALETTE.white.base} floodOpacity="0.85" />
            <feComposite in2="grown" operator="in" result="rim" />
            <feMerge>
              <feMergeNode in="rim" />
              <feMergeNode in="drawn" />
            </feMerge>
          </filter>
          {HOLIDAY_BULBS.map((paint, i) => (
            <radialGradient key={paint.base} id={`${uid}-${i}`}>
              <stop offset="0" stopColor={paint.base} stopOpacity="0.9" />
              <stop offset="1" stopColor={paint.base} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        <g className="holiday-lights-ink" filter={svgUrl(`${uid}-sticker`)}>
          <path d={WIRE} fill="none" stroke={INK.color} strokeWidth={INK.medium} />
          {BULBS.map((bulb) => (
            <Bulb key={bulb.i} {...bulb} />
          ))}
        </g>
        <g className="holiday-lights-glow" filter={svgUrl(`${uid}-displace`)}>
          {BULBS.map((bulb) => (
            <BulbGlow key={bulb.i} {...bulb} glowId={uid} />
          ))}
        </g>
      </svg>
    </div>
  )
}
