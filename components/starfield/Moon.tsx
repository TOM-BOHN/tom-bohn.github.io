'use client'

import { useId } from 'react'
import { INK, INK_IDS, INK_STICKER, InkLine, InkStillShade, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { SlidingFacets } from './MirrorBall'

const MOON = 120
const C = MOON / 2
const R = C - 6
const MOON_PAINT = PALETTE.bone
/** The dark side is a mirror ball: its tiles in moonlit silvers and a cold blue. */
const MOON_FACETS = [PALETTE.white.base, PALETTE.steel.base, PALETTE.sky.base, PALETTE.white.shade, INK.glint, PALETTE.steel.shade]
/** Where the lit face ends: the facets fill the moon less this circle, a crescent on the right. */
const LIT_SHIFT = 36
const CRESCENT = `${ellipsePath(C, C, R, R)} ${ellipsePath(C - LIT_SHIFT, C, R, R)}`
/** The hatched shadow along the lit face's edge (the moon less its lit part, offset up and left). */
const SHADOW = `${ellipsePath(C, C, R, R)} ${ellipsePath(C - 8, C - 8, R, R)}`
/** Craters on the lit face: [cx, cy, r], clear of the face. */
const CRATERS = [
  [30, 30, 7],
  [52, 22, 4],
  [24, 84, 5],
  [50, 96, 6],
] as const
/** Craters are a little flatter than tall, so they read as dents in a sphere rather than flat circles. */
const CRATER_SQUASH = 0.85
/** Sparkles on the mirror side: [x, y, size, delay in s], out of step so they swell in turn. */
const GLINTS = [
  [92, 38, 7, 0],
  [100, 78, 5, -1.3],
] as const
/** The rosy cheeks' centers (x), level with each other. */
const CHEEKS = [26, 62]

/** A four-point sparkle, centered on (x, y). */
const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`

/**
 * The Winter season's centerpiece: a big full moon in the site's ink style
 * (components/illustration/ink.tsx) that came to the party. Its lit face
 * has craters and a sleepy, happy face; its dark side (a crescent on the
 * right) is mirror tiles that turn like the mirror ball's (SlidingFacets),
 * with two sparkles. Built like the mirror ball: the moving tiles and the
 * fills are clipped to the moon and unfiltered, and only the still ink (the
 * face, the crater rims, the outline) carries the wobble. Sits on
 * DiscoBall's stage, whose beams turn silver and ice in winter. Look: app/disco.css
 * ([data-season='winter']).
 */
export function MoonArt() {
  const id = useId()
  const moonClip = `${id}-moon`
  const crescentClip = `${id}-crescent`
  return (
    <svg viewBox={`0 0 ${MOON} ${MOON}`} className="disco-ball-art disco-moon-art" aria-hidden="true">
      <defs>
        <clipPath id={moonClip}>
          <circle cx={C} cy={C} r={R} />
        </clipPath>
        <clipPath id={crescentClip}>
          <path d={CRESCENT} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g clipPath={svgUrl(moonClip)}>
        <circle cx={C} cy={C} r={R} fill={MOON_PAINT.base} />
        {CRATERS.map(([cx, cy, r]) => (
          <path key={`${cx}-${cy}`} d={ellipsePath(cx, cy, r, r * CRATER_SQUASH)} fill={MOON_PAINT.shade} />
        ))}
        {/* Rosy cheeks. */}
        {CHEEKS.map((cx) => (
          <ellipse key={cx} cx={cx} cy="64" rx="6" ry="4" fill={PALETTE.pink.base} fillOpacity="0.7" />
        ))}
        <g clipPath={svgUrl(crescentClip)}>
          <SlidingFacets size={MOON} facet={10} shades={MOON_FACETS} />
        </g>
        <InkStillShade d={SHADOW} color={MOON_PAINT.shade} opacity={0.5} />
        <circle cx={C} cy={C} r={R} fill={svgUrl(INK_IDS.paper)} />
      </g>
      {GLINTS.map(([x, y, s, delay]) => (
        <path key={`${x}-${y}`} className="disco-moon-glint" d={sparkle(x, y, s)} fill={INK.glint} style={{ animationDelay: `${delay}s` }} />
      ))}
      <g filter={INK_STICKER}>
        {CRATERS.map(([cx, cy, r]) => (
          <InkLine key={`${cx}-${cy}`} d={`M${cx - r} ${cy} a${r} ${r * CRATER_SQUASH} 0 0 1 ${2 * r} 0`} />
        ))}
        {/* Closed, contented eyes and a smile. */}
        <InkLine d="M30 52 q5 -5 10 0 M48 52 q5 -5 10 0" width={INK.medium} />
        <InkLine d="M36 68 q8 7 16 0" width={INK.medium} />
        {/* Where the face meets the mirror side. */}
        <path d={ellipsePath(C - LIT_SHIFT, C, R, R)} fill="none" stroke={INK.color} strokeWidth={INK.detail} clipPath={svgUrl(moonClip)} />
        <circle cx={C} cy={C} r={R} fill="none" stroke={INK.color} strokeWidth={INK.outline + 1} />
      </g>
    </svg>
  )
}
