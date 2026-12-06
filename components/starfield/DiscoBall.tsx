'use client'

import { useId, type CSSProperties } from 'react'
import { INK, INK_IDS, INK_STICKER, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { useExitPresence } from '@/lib/usePresence'
import { useDiscoPlacement } from './useDiscoPlacement'

/* Mirror-ball art, in the site's ink style (components/illustration/ink.tsx).
   A strip of square facets slides behind a round mask, so the ball looks
   like it turns; the strip's shading repeats every FACET_PERIOD columns, and
   the CSS slides it by exactly that much per loop (--facet-loop). Over it,
   still: a hatched shadow crescent, the paper grain, a glint, and the ink
   outline on a paper-white rim. Only the outline carries the wobble, so the
   turning facets never re-filter the drawing. */
const BALL = 120
const C = BALL / 2
const R = C - 4
const FACET = 12
const FACET_SHADES = [PALETTE.white.base, PALETTE.steel.base, PALETTE.steel.shade, PALETTE.white.shade, '#ffffff', PALETTE.steel.base]
const FACET_PERIOD = FACET_SHADES.length
const FACET_ROWS = BALL / FACET
const FACET_COLS = BALL / FACET + FACET_PERIOD
const facets = Array.from({ length: FACET_ROWS * FACET_COLS }, (_, i) => {
  const row = Math.floor(i / FACET_COLS)
  const col = i % FACET_COLS
  return { x: (col - FACET_PERIOD) * FACET, y: row * FACET, fill: FACET_SHADES[(row * 2 + col) % FACET_PERIOD] }
})
/** The shadow crescent: the ball less the lit part, offset toward the light (up and left). */
const SHADOW = `${ellipsePath(C, C, R, R)} ${ellipsePath(C - 14, C - 14, R, R)}`

function MirrorBall() {
  const mask = `${useId()}-mask`
  return (
    <svg viewBox={`0 0 ${BALL} ${BALL}`} className="disco-ball-art" aria-hidden="true">
      <defs>
        <clipPath id={mask}>
          <circle cx={C} cy={C} r={R} />
        </clipPath>
      </defs>
      <g clipPath={svgUrl(mask)}>
        <g className="disco-ball-facets" style={{ '--facet-loop': `${FACET_PERIOD * FACET}px` } as CSSProperties}>
          {facets.map((f, i) => (
            <rect key={i} x={f.x} y={f.y} width={FACET} height={FACET} fill={f.fill} stroke={INK.color} strokeWidth="1" />
          ))}
        </g>
        <path d={SHADOW} fillRule="evenodd" fill={PALETTE.steel.shade} fillOpacity="0.55" />
        <path d={SHADOW} fillRule="evenodd" fill={svgUrl(INK_IDS.hatch)} />
        <circle cx={C} cy={C} r={R} fill={svgUrl(INK_IDS.paper)} />
        <path d="M30 42 Q38 28 54 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx={C} cy={C} r={R} fill="none" stroke={INK.color} strokeWidth={INK.outline + 1} filter={INK_STICKER} />
    </svg>
  )
}

/**
 * Disco mode's mirror ball, with a few soft beams of light turning around it.
 * Drops from under the header when `show` turns on and rises away when it
 * turns off (instantly under reduced motion). Hangs beside the page title,
 * clear of the text around it, when there's room, else in the top-right
 * corner, and scrolls away with the page. Decorative only:
 * hidden from assistive tech, no pointer events, below the page content.
 * Look: app/disco.css.
 */
export function DiscoBall({ show }: { show: boolean }) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'disco-rise')
  const stageRef = useDiscoPlacement()
  if (!rendered) return null

  return (
    <div ref={stageRef} className="disco" aria-hidden="true">
      <div className="disco-ball" data-leaving={leaving || undefined} onAnimationEnd={onAnimationEnd}>
        <div className="disco-ball-string" />
        <div className="disco-ball-body">
          <div className="disco-ball-beams" />
          <MirrorBall />
        </div>
      </div>
    </div>
  )
}
