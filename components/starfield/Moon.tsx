'use client'

import { INK_STICKER, InkLine, InkShape, PALETTE, ellipsePath } from '@/components/illustration/ink'

const MOON = 120
const C = MOON / 2
const R = C - 6
const MOON_PAINT = PALETTE.bone
/** Craters: [cx, cy, r], in the moon's own units. */
const CRATERS = [
  [42, 44, 9],
  [74, 36, 5],
  [78, 70, 11],
  [48, 82, 6],
  [62, 58, 4],
] as const
/** Craters are a little flatter than tall, so they read as dents in a sphere rather than flat circles. */
const CRATER_SQUASH = 0.85

/**
 * The Winter season's centerpiece: a big full moon in the site's ink style
 * (components/illustration/ink.tsx), taking the mirror ball's place in the
 * sky on DiscoBall's stage. Each crater is a shaded dent with an ink rim
 * along its top. Look: app/disco.css ([data-season='winter']).
 */
export function MoonArt() {
  return (
    <svg viewBox={`0 0 ${MOON} ${MOON}`} className="disco-ball-art disco-moon-art" aria-hidden="true">
      <g filter={INK_STICKER}>
        <InkShape d={ellipsePath(C, C, R, R)} paint={MOON_PAINT} light={[-7, -7]}>
          {CRATERS.map(([cx, cy, r]) => {
            const ry = r * CRATER_SQUASH
            return (
              <g key={`${cx}-${cy}`}>
                <path d={ellipsePath(cx, cy, r, ry)} fill={MOON_PAINT.shade} fillOpacity="0.6" />
                <InkLine d={`M${cx - r} ${cy} a${r} ${ry} 0 0 1 ${2 * r} 0`} />
              </g>
            )
          })}
        </InkShape>
      </g>
    </svg>
  )
}
