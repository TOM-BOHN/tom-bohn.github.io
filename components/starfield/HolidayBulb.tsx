import type { CSSProperties } from 'react'
import { INK, InkShape, PALETTE, ellipsePath, svgUrl, type Paint } from '@/components/illustration/ink'

/**
 * Shared holiday bulb art (header string + Trees party light): a steel
 * socket, ink glass drop, soft bloom and glint. Header geometry is the
 * canonical size; Trees pass `scale` to shrink it. Twinkle CSS:
 * `.holiday-bulb-light` in app/winter.css (opacity-only; reduced-motion
 * rests at `--holiday-twinkle-rest`).
 */

/** Holiday bulb colors, in the order they repeat along a string. */
export const HOLIDAY_BULBS: Paint[] = [PALETTE.red, PALETTE.green, PALETTE.gold, PALETTE.blue]

/** Canonical bulb sizes in SVG user units (header strip). */
export const HOLIDAY_BULB = {
  /** Glass center below the socket. */
  drop: 11,
  glassRx: 4.2,
  glassRy: 6.5,
  socket: { half: 2.5, size: 5, rx: 1 },
  glowR: 16,
  glint: { rx: 1.5, ry: 2.1, dx: -1.3, dy: -2.2 },
} as const

/** Socket position and hang; shared by ink bulb and bloom. */
export type HolidayBulbPose = {
  x: number
  y: number
  /** Uneven hang tilt in degrees (typically -8, 0, or 8). */
  tilt: number
  /** 1 = header size; Trees use ~0.62 so drops fit the foliage. */
  scale?: number
}

export type HolidayBulbProps = HolidayBulbPose & { paint: Paint }

export type HolidayBulbGlowProps = HolidayBulbPose & {
  paintIndex: number
  style: CSSProperties
  /** Prefix for radialGradient ids from HolidayBulbDefs. */
  glowId: string
  /**
   * Bloom radius scale. Defaults to `scale`. Trees keep a small glass
   * (`scale`) but pass a near-1 `glowScale` so the halo still reads on foliage.
   */
  glowScale?: number
}

/** Turns a bulb's parts about its socket. */
export const hangBulb = ({ x, y, tilt }: { x: number; y: number; tilt: number }) =>
  `rotate(${tilt} ${x} ${y})`

/** A small, uneven tilt (-8, 0 or 8°), so a string looks hung by hand. */
export const bulbTilt = (i: number) => ((i * 5) % 3) * 8 - 8

/**
 * Soft bloom gradients for each holiday paint. Mount inside the same SVG
 * as the bulbs; `glowId` must match HolidayBulbGlow's glowId.
 */
export function HolidayBulbDefs({ glowId }: { glowId: string }) {
  return (
    <>
      {HOLIDAY_BULBS.map((paint, i) => (
        <radialGradient key={paint.base} id={`${glowId}-${i}`}>
          <stop offset="0" stopColor={paint.base} stopOpacity="0.9" />
          <stop offset="1" stopColor={paint.base} stopOpacity="0" />
        </radialGradient>
      ))}
    </>
  )
}

/** Ink bulb: dark socket + glass drop at (x, y). */
export function HolidayBulb({ x, y, paint, tilt, scale = 1 }: HolidayBulbProps) {
  const { drop, glassRx, glassRy, socket } = HOLIDAY_BULB
  const s = scale
  return (
    <g transform={hangBulb({ x, y, tilt })}>
      <rect
        x={x - socket.half * s}
        y={y}
        width={socket.size * s}
        height={socket.size * s}
        rx={socket.rx * s}
        fill={PALETTE.steel.shade}
        stroke={INK.color}
        strokeWidth={INK.detail}
      />
      <InkShape
        d={ellipsePath(x, y + drop * s, glassRx * s, glassRy * s)}
        paint={paint}
        light={[-1.2, -1.2]}
        weight={INK.medium}
      />
    </g>
  )
}

/** Soft bloom + specular glint on the same socket as HolidayBulb. */
export function HolidayBulbGlow({
  x,
  y,
  tilt,
  paintIndex,
  style,
  glowId,
  scale = 1,
  glowScale,
}: HolidayBulbGlowProps) {
  const { drop, glowR, glint } = HOLIDAY_BULB
  const s = scale
  const g = glowScale ?? scale
  const glassX = x
  const glassY = y + drop * s
  return (
    <g transform={hangBulb({ x, y, tilt })}>
      <g className="holiday-bulb-light" style={style}>
        <circle cx={glassX} cy={glassY} r={glowR * g} fill={svgUrl(`${glowId}-${paintIndex}`)} />
        <ellipse
          cx={glassX + glint.dx * s}
          cy={glassY + glint.dy * s}
          rx={glint.rx * s}
          ry={glint.ry * s}
          fill={INK.glint}
        />
      </g>
    </g>
  )
}
