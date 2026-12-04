'use client'

import type { AnimationEvent, CSSProperties } from 'react'
import { usePresence } from '@/lib/usePresence'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { useDiscoPlacement } from './useDiscoPlacement'

/* Mirror-ball art. A strip of square facets slides behind a round mask, so the
   ball looks like it turns; the strip's shading repeats every FACET_PERIOD
   columns, and the CSS slides it by exactly that much per loop (--facet-loop). */
const BALL = 120
const FACET = 12
const FACET_SHADES = ['#eef3f8', '#9fb3c8', '#56677a', '#d3dde8', '#ffffff', '#7b8ea3']
const FACET_PERIOD = FACET_SHADES.length
const FACET_ROWS = BALL / FACET
const FACET_COLS = BALL / FACET + FACET_PERIOD
const facets = Array.from({ length: FACET_ROWS * FACET_COLS }, (_, i) => {
  const row = Math.floor(i / FACET_COLS)
  const col = i % FACET_COLS
  return { x: (col - FACET_PERIOD) * FACET, y: row * FACET, fill: FACET_SHADES[(row * 2 + col) % FACET_PERIOD] }
})

function MirrorBall() {
  return (
    <svg viewBox={`0 0 ${BALL} ${BALL}`} className="disco-ball-art" aria-hidden="true">
      <defs>
        <clipPath id="disco-ball-mask">
          <circle cx={BALL / 2} cy={BALL / 2} r={BALL / 2 - 2} />
        </clipPath>
        <radialGradient id="disco-ball-shade" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <g clipPath="url(#disco-ball-mask)">
        <g className="disco-ball-facets" style={{ '--facet-loop': `${FACET_PERIOD * FACET}px` } as CSSProperties}>
          {facets.map((f, i) => (
            <rect key={i} x={f.x} y={f.y} width={FACET} height={FACET} fill={f.fill} stroke="#1d2733" strokeWidth="0.8" />
          ))}
        </g>
        <circle cx={BALL / 2} cy={BALL / 2} r={BALL / 2} fill="url(#disco-ball-shade)" />
      </g>
      <circle cx={BALL / 2} cy={BALL / 2} r={BALL / 2 - 2} fill="none" stroke="#1d2733" strokeWidth="2" />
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
  const reducedMotion = usePrefersReducedMotion()
  const { rendered, leaving, done } = usePresence(show, reducedMotion)
  const stageRef = useDiscoPlacement()
  if (!rendered) return null

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName === 'disco-rise') done()
  }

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
