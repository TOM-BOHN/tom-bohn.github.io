import type { ReactNode } from 'react'
import { INK, InkStroke, PALETTE } from '@/components/illustration/ink'
import type { DressMoveProps } from '@/components/illustration/DressMove'

/** A drawing traced on the face: glass under the wobble filter, ink inside it. No viewBox: card space (CARD_VIEWBOX). */
export interface FaceDrawing {
  viewBox?: string
  /** A picker tile's crop, for drawings much larger than what they show (card space). */
  tileViewBox?: string
  Glass: () => ReactNode
  Ink: () => ReactNode
  /** Parts that move (components/illustration/DressMove.tsx), drawn over the ink and outside the wobble. */
  Moving?: () => ReactNode
  /** A move for the whole drawing (InkLayers `move`), when the drawing is the part that moves. */
  move?: DressMoveProps
}

/** Flat pale lens tint plus a white glint (upper left, where the light is). */
export function Lens({ d, glint }: { d: string; glint: string }) {
  return (
    <>
      <path d={d} fill={PALETTE.sky.base} fillOpacity={0.28} />
      <path d={glint} fill="none" stroke={INK.glint} strokeWidth={INK.medium} strokeLinecap="round" strokeOpacity={0.85} />
    </>
  )
}

/** Six spokes with a branch near each tip: a snowflake at (cx, cy). */
export const snowflakePath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3
    const [dx, dy] = [Math.cos(a), Math.sin(a)]
    const [bx, by] = [cx + dx * r * 0.6, cy + dy * r * 0.6]
    const branch = (turn: number) => `M${bx} ${by} L${bx + Math.cos(a + turn) * r * 0.35} ${by + Math.sin(a + turn) * r * 0.35}`
    return `M${cx} ${cy} L${cx + dx * r} ${cy + dy * r} ${branch(0.7)} ${branch(-0.7)}`
  }).join(' ')


/** Two lenses, one over each eye (x 25 and 75 in a 100-wide box). */
export const lensPair = (shape: (cx: number) => string) => ({ left: shape(25), right: shape(75) })

type LensShapes = ReturnType<typeof lensPair>

/** Both lenses' glass, each with its glint (`glint(dx)`, dx 0 for the left lens, 50 for the right). */
export function LensPair({ lens, glint }: { lens: LensShapes; glint: (dx: number) => string }) {
  return (
    <>
      <Lens d={lens.left} glint={glint(0)} />
      <Lens d={lens.right} glint={glint(50)} />
    </>
  )
}

/** Both lenses' frames. */
export function FramePair({ lens, color, width }: { lens: LensShapes; color: string; width: number }) {
  return (
    <>
      <InkStroke d={lens.left} color={color} width={width} />
      <InkStroke d={lens.right} color={color} width={width} />
    </>
  )
}
