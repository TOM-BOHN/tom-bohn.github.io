'use client'

import { useId } from 'react'
import { INK, INK_STICKER, InkFlat, InkLine, InkShape, PALETTE, ellipsePath, svgUrl } from '@/components/illustration/ink'
import { flockStyle, type FlyerProps } from './party'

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
export function Spaceship(flyer: FlyerProps) {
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
