'use client'

import { useId } from 'react'
import { INK, INK_IDS, INK_STICKER, InkFlat, InkShape, InkStillShade, InkStroke, PALETTE, ellipsePath, svgUrl, type Paint } from '@/components/illustration/ink'

/** Groove radii on the record: fine rings, with wider gaps between "tracks". */
const GROOVES = Array.from({ length: 22 }, (_, i) => 23 + i * 1.45)
const TRACK_GAPS = [33.2, 42.1, 50.8]
/** Strobe dots around the platter edge (they ride round with it). */
const STROBE_DOTS = Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2)

/** Record label colors per deck. */
const LABEL_COLORS = { blue: PALETTE.sky, orange: PALETTE.orange } as const
/** The record's vinyl and the stand's dark plate (tonearm base, headshell). */
const VINYL = '#141218'
const PLATE: Paint = { base: '#3a4252', shade: '#232833' }
/** The platter's shadow crescent: the platter less its lit part, offset up and left. */
const PLATTER_SHADOW = `${ellipsePath(70, 75, 64, 64)} ${ellipsePath(62, 67, 64, 64)}`

/**
 * A turntable in the site's ink style (components/illustration/ink.tsx): a
 * steel platter with strobe dots, a vinyl record (grooves, track gaps, a
 * printed label), a white glint, a tonearm resting on the record and a pitch
 * fader. The record and platter spin while the music plays (CSS); the glint
 * and arm stay put, which is what makes the spin read as real. Only the
 * still parts (the platter's rim, the arm, the fader) carry the wobble, so
 * the spin never re-filters the drawing.
 */
export function Turntable({ tone }: { tone: keyof typeof LABEL_COLORS }) {
  const arc = `${useId()}-arc`
  const label = LABEL_COLORS[tone]
  const steel = PALETTE.steel
  return (
    <svg viewBox="0 0 170 150" className="dj-deck" aria-hidden="true">
      <defs>
        <path id={arc} d="M 70 75 m -12.5 0 a 12.5 12.5 0 1 1 25 0 a 12.5 12.5 0 1 1 -25 0" />
      </defs>

      {/* Platter and record: everything in this group spins. */}
      <g className="dj-spin">
        <circle cx="70" cy="75" r="64" fill={steel.shade} />
        {STROBE_DOTS.map((a, i) => (
          <circle key={i} cx={70 + 61.5 * Math.cos(a)} cy={75 + 61.5 * Math.sin(a)} r="0.9" fill={steel.base} />
        ))}
        <circle cx="70" cy="75" r="57" fill={VINYL} stroke={INK.color} strokeWidth={INK.detail} />
        {GROOVES.map((r, i) => (
          <circle key={r} cx="70" cy="75" r={r} fill="none" stroke="#fff" strokeOpacity={i % 3 === 0 ? 0.08 : 0.04} strokeWidth="0.6" />
        ))}
        {TRACK_GAPS.map((r) => (
          <circle key={r} cx="70" cy="75" r={r} fill="none" stroke={INK.color} strokeWidth={INK.detail} />
        ))}
        <InkFlat d={ellipsePath(70, 75, 19, 19)} paint={label} />
        <text fontSize="4.6" fontWeight="700" letterSpacing="0.6" fill={INK.color} fillOpacity="0.85">
          <textPath href={`#${arc}`}>THOMASLBOHN.COM · DISCO MIX ·</textPath>
        </text>
        <text x="70" y="88" textAnchor="middle" fontSize="4" fill={INK.color} fillOpacity="0.75">
          33⅓
        </text>
        <circle cx="70" cy="75" r="2.2" fill={steel.base} stroke={INK.color} strokeWidth="0.8" />
      </g>

      {/* Still texture over the spinning parts, lit from the upper left like
          every ink drawing: a hatched shadow crescent and a pale grain. */}
      <InkStillShade d={PLATTER_SHADOW} color={INK.color} opacity={0.3} />
      <circle cx="70" cy="75" r="64" fill={svgUrl(INK_IDS.paperLight)} opacity="0.6" />

      {/* Fixed glint: stays still while the record turns under it. */}
      <path d="M30 52 Q40 32 62 26" fill="none" stroke={PALETTE.white.base} strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />

      {/* The still parts, wobbled once: the platter's rim, the tonearm and the pitch fader. */}
      <g filter={INK_STICKER}>
        <circle cx="70" cy="75" r="64" fill="none" stroke={INK.color} strokeWidth={INK.outline} />
        <InkShape d={ellipsePath(148, 26, 11, 11)} paint={PLATE} light={[-2, -2]} />
        <InkShape d={ellipsePath(148, 26, 6.5, 6.5)} paint={steel} light={[-1.5, -1.5]} weight={INK.medium} />
        <rect x="152" y="8" width="8" height="10" rx="2" fill={PLATE.base} stroke={INK.color} strokeWidth={INK.medium} transform="rotate(28 156 13)" />
        <InkStroke d="M148 26 L146 70 Q145 86 124 100" color={steel.base} width={2.6} />
        <rect x="114" y="96" width="14" height="8" rx="1.5" fill={PLATE.base} stroke={INK.color} strokeWidth={INK.medium} transform="rotate(-34 121 100)" />
        <rect x="152" y="62" width="4" height="70" rx="2" fill={INK.color} />
        <rect x="147" y="90" width="14" height="8" rx="2" fill={steel.base} stroke={INK.color} strokeWidth={INK.medium} />
      </g>
    </svg>
  )
}
