'use client'

import { useId } from 'react'
import { INK, PALETTE, svgUrl } from '@/components/illustration/ink'
import { useExitPresence } from '@/lib/usePresence'
import {
  HOLIDAY_BULB,
  HOLIDAY_BULBS,
  HolidayBulb,
  HolidayBulbDefs,
  HolidayBulbGlow,
  bulbTilt,
} from './HolidayBulb'
import { twinkleStyle } from './party'

/** Re-export for callers that imported the palette from this file. */
export { HOLIDAY_BULBS } from './HolidayBulb'

/** One swag of wire between two hooks, in px (the drawing's units). */
const SWAG = 150
/** Enough swags to span a wide screen; the strip clips the rest. */
const SWAGS = 26
/** The strip's height; matches --holiday-lights-h (app/winter.css). Clears glow at peak sparkle. */
const HEIGHT = 48
/** The wire's ends and how low it dips, per swag: shallow, so the strip's overhang (the page steps down by it) stays small. */
const WIRE_TOP = 5
const WIRE_SAG = 14
/** Where the bulbs hang along each swag (0 to 1). */
const BULB_STOPS = [0.14, 0.38, 0.62, 0.86]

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
    tilt: bulbTilt(i),
    style: twinkleStyle(i),
  }
})

/**
 * The Winter season's header decor: a string of holiday lights swagged along
 * the bottom edge of the header, in the site's ink style
 * (components/illustration/ink.tsx). Bulb art is shared with Trees
 * (HolidayBulb.tsx). It drops in when Disco starts and goes back up under
 * the header when it ends. Ink wobbles with the sticker filter; blooms stay
 * on the glass so soft halos don't drift. Each bulb's bloom twinkles on its
 * own clock. Decorative: no pointer events, hidden from assistive tech.
 * Look: app/winter.css.
 */
export function HolidayLights({ show }: { show: boolean }) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'header-decor-rise')
  const uid = useId()
  if (!rendered) return null
  const width = SWAG * SWAGS
  // Clear the soft bloom around every bulb (glowR + a little headroom).
  const pad = HOLIDAY_BULB.glowR + 8
  const filterBox = { filterUnits: 'userSpaceOnUse' as const, x: -pad, y: -pad, width: width + pad * 2, height: HEIGHT + pad * 2 }
  return (
    <div className="holiday-lights" aria-hidden="true" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
      <svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} className="holiday-lights-art">
        <defs>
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
          <HolidayBulbDefs glowId={uid} />
        </defs>
        {/* Glow under ink so the bulb face stays sharp. Displacement stays on the
            wire only — filtering bulbs or blooms shifted soft halos off the glass. */}
        <g className="holiday-lights-glow">
          {BULBS.map((bulb) => (
            <HolidayBulbGlow
              key={bulb.i}
              x={bulb.x}
              y={bulb.y}
              tilt={bulb.tilt}
              paintIndex={bulb.paintIndex}
              style={bulb.style}
              glowId={uid}
            />
          ))}
        </g>
        <g className="holiday-lights-ink">
          <path d={WIRE} fill="none" stroke={INK.color} strokeWidth={INK.medium} filter={svgUrl(`${uid}-sticker`)} />
          {BULBS.map((bulb) => (
            <HolidayBulb key={bulb.i} x={bulb.x} y={bulb.y} paint={bulb.paint} tilt={bulb.tilt} />
          ))}
        </g>
      </svg>
    </div>
  )
}
