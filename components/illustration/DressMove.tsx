import type { CSSProperties, ReactNode } from 'react'

/*
 * The idle moves of the bio-picture dress-up (Winter Disco): a Santa pom-pom
 * that swings, an elf bell that jingles, lights that twinkle. Keyframes and
 * timing live in app/winter-hat.css (`.dress-move-*`); they run on the photo
 * only (not the picker tiles) and only under `prefers-reduced-motion:
 * no-preference`. Every move starts and ends at rest.
 *
 * A moving part is drawn in its drawing's `moving` slot, outside the wobble
 * filter (InkLayers in components/illustration/ink.tsx), so its motion never
 * re-filters the rest of the drawing (the ink skill, "Animation and
 * performance"). Plan: docs/plans/dress-up-winter-additions.md.
 */
export type DressMoveKind = 'swing' | 'jingle' | 'twinkle' | 'glint' | 'drip' | 'puff' | 'spin' | 'bob' | 'beat' | 'twirl'

export type DressMoveProps = {
  move: DressMoveKind
  /** Where a swing, jingle, spin or beat turns or grows from, in the drawing's own units; a small part's center. */
  pivot?: readonly [number, number]
  /** Seconds into the loop this part starts (staggers parts that share a move). */
  delay?: number
  /** Seconds per loop; each move has its own default in the CSS. */
  period?: number
  /**
   * A detail only a few pixels across on a phone (a glint, a nose): it grows
   * round `pivot` on phone-width photos so its move still shows (`.dress-small`).
   */
  small?: boolean
}

export function DressMove({ move, pivot, delay = 0, period, small = false, children }: DressMoveProps & { children: ReactNode }) {
  const transformOrigin = pivot ? `${pivot[0]}px ${pivot[1]}px` : undefined
  const style = {
    transformOrigin,
    '--dress-delay': `${-delay}s`,
    '--dress-period': period ? `${period}s` : undefined,
  } as CSSProperties
  const part = (
    <g className={`dress-move dress-move-${move}`} style={style}>
      {children}
    </g>
  )
  return small ? (
    <g className="dress-small" style={{ transformOrigin }}>
      {part}
    </g>
  ) : (
    part
  )
}
