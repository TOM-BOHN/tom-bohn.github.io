'use client'

import { useId, type CSSProperties } from 'react'
import { INK, INK_IDS, INK_STICKER, InkStillShade, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'

/* Mirror-ball art, in the site's ink style (components/illustration/ink.tsx).
   A strip of square facets (SlidingFacets) slides behind a round mask, so
   the ball looks like it turns. Over it,
   still: a hatched shadow crescent, the paper grain, a glint, and the ink
   outline on a paper-white rim. Only the outline carries the wobble, so the
   turning facets never re-filter the drawing. */
const BALL = 120
const C = BALL / 2
const R = C - 4
const FACET = 12
const FACET_SHADES = [PALETTE.white.base, PALETTE.steel.base, PALETTE.steel.shade, PALETTE.white.shade, INK.glint, PALETTE.steel.base]

/**
 * A strip of square mirror facets that slides sideways forever (CSS
 * .disco-ball-facets, by --facet-loop), so whatever round mask it sits behind
 * looks like it turns. The shading repeats every `shades.length` columns,
 * which is exactly one loop. Shared by the mirror ball and the winter moon.
 */
export function SlidingFacets({ size, facet = FACET, shades = FACET_SHADES }: { size: number; facet?: number; shades?: readonly string[] }) {
  const period = shades.length
  const rows = Math.ceil(size / facet)
  const cols = Math.ceil(size / facet) + period
  return (
    <g className="disco-ball-facets" style={{ '--facet-loop': `${period * facet}px` } as CSSProperties}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const row = Math.floor(i / cols)
        const col = i % cols
        return (
          <rect
            key={i}
            x={(col - period) * facet}
            y={row * facet}
            width={facet}
            height={facet}
            fill={shades[(row * 2 + col) % period]}
            stroke={INK.color}
            strokeWidth="1"
          />
        )
      })}
    </g>
  )
}

/** The shadow crescent: the ball less the lit part, offset toward the light (up and left). */
const SHADOW = `${ellipsePath(C, C, R, R)} ${ellipsePath(C - 14, C - 14, R, R)}`

/** The Space season's centerpiece (its beams come from DiscoBall's stage). */
export function MirrorBall() {
  const mask = `${useId()}-mask`
  return (
    <svg viewBox={`0 0 ${BALL} ${BALL}`} className="disco-ball-art" aria-hidden="true">
      <defs>
        <clipPath id={mask}>
          <circle cx={C} cy={C} r={R} />
        </clipPath>
      </defs>
      <g clipPath={svgUrl(mask)}>
        <SlidingFacets size={BALL} />
        <InkStillShade d={SHADOW} color={PALETTE.steel.shade} opacity={0.55} />
        <circle cx={C} cy={C} r={R} fill={svgUrl(INK_IDS.paper)} />
        <path d="M30 42 Q38 28 54 24" fill="none" stroke={INK.glint} strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx={C} cy={C} r={R} fill="none" stroke={INK.color} strokeWidth={INK.outline + 1} filter={INK_STICKER} />
    </svg>
  )
}
