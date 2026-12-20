import type { CSSProperties, ReactNode } from 'react'

/**
 * The idle moves of the bio-picture dress-up (Winter Disco): a Santa pom-pom
 * that swings, an elf bell that jingles, lights that twinkle. Keyframes and
 * timing live in app/winter-hat.css (`.dress-move-*`); they run on the photo
 * only (not the picker tiles) and only under `prefers-reduced-motion:
 * no-preference`. Every move starts and ends at rest.
 *
 * A moving part is drawn in its drawing's `moving` slot, outside the wobble
 * filter, so its motion never re-filters the rest of the drawing (the ink
 * skill, "Animation and performance"). Plan: docs/plans/dress-up-winter-additions.md.
 */
export const DRESS_MOVES = ['swing', 'jingle', 'twinkle', 'glint', 'drip'] as const
export type DressMoveKind = (typeof DRESS_MOVES)[number]

export function DressMove({
  move,
  pivot,
  delay = 0,
  period,
  children,
}: {
  move: DressMoveKind
  /** Where a swing or jingle turns, in the drawing's own units. */
  pivot?: readonly [number, number]
  /** Seconds into the loop this part starts (staggers parts that share a move). */
  delay?: number
  /** Seconds per loop; each move has its own default in the CSS. */
  period?: number
  children: ReactNode
}) {
  const style = {
    transformOrigin: pivot ? `${pivot[0]}px ${pivot[1]}px` : undefined,
    '--dress-delay': `${-delay}s`,
    '--dress-period': period ? `${period}s` : undefined,
  } as CSSProperties
  return (
    <g className={`dress-move dress-move-${move}`} style={style}>
      {children}
    </g>
  )
}

/** A four-point sparkle at (cx, cy): the glint on glass, ice or an ornament. */
export const sparklePath = (cx: number, cy: number, r: number) => {
  const k = r * 0.22
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`
}
