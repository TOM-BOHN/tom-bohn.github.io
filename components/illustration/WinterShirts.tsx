import type { ReactNode } from 'react'
import {
  INK,
  INK_WOBBLE,
  InkFlat,
  InkLine,
  InkShape,
  PALETTE,
  ellipsePath,
  type Paint,
} from '@/components/illustration/ink'
import { WINTER_SHIRT_OUTLINE, type WornWinterHatId } from '@/lib/winterHatModel'

/*
 * Winter Disco bio shirts. Shared silhouette from WINTER_SHIRT_OUTLINE
 * (shoulder line + open-collar V); each hat fills that path with its outfit.
 * Spec: docs/specs/star-controls.md §6e.
 *
 * viewBox 0–100 maps to the photo card. nudgeYPx / vDepthPx tune placement.
 */

/** Build the closed shirt outline path from the shared template + V depth. */
export function winterShirtOutlinePath(
  outline: typeof WINTER_SHIRT_OUTLINE = WINTER_SHIRT_OUTLINE,
  cardHeightPx = 384,
): string {
  const vPct = (outline.vDepthPx / cardHeightPx) * 100
  // When the overlay is translated up, push the path bottom down by the same
  // amount so the hem still meets the frame edge (and clips there).
  const bottomY = 100 - (outline.nudgeYPx / cardHeightPx) * 100
  const ls = outline.leftShoulder
  const rs = outline.rightShoulder
  const vn = outline.v

  const y = (base: number, extra = 0) => base + extra

  return [
    `M 0 ${bottomY}`,
    `L ${ls.edge.x} ${y(ls.edge.y)}`,
    `Q 12 ${y((ls.edge.y + ls.neck.y) / 2)} ${ls.neck.x} ${y(ls.neck.y)}`,
    `L ${vn.left.x} ${y(vn.left.y, vPct * 0.35)}`,
    `L ${vn.apex.x} ${y(vn.apex.y, vPct)}`,
    `L ${vn.right.x} ${y(vn.right.y, vPct * 0.35)}`,
    `L ${rs.neck.x} ${y(rs.neck.y)}`,
    `Q 88 ${y((rs.neck.y + rs.edge.y) / 2)} ${rs.edge.x} ${y(rs.edge.y)}`,
    `L 100 ${bottomY}`,
    `Z`,
  ].join(' ')
}

/** Geometry helpers from the locked outline (for trim + motifs). */
function outlineGeom(cardHeightPx: number) {
  const o = WINTER_SHIRT_OUTLINE
  const vPct = (o.vDepthPx / cardHeightPx) * 100
  const bottomY = 100 - (o.nudgeYPx / cardHeightPx) * 100
  const y = (base: number, extra = 0) => base + extra
  return {
    bottomY,
    leftNeck: { x: o.leftShoulder.neck.x, y: y(o.leftShoulder.neck.y) },
    rightNeck: { x: o.rightShoulder.neck.x, y: y(o.rightShoulder.neck.y) },
    vLeft: { x: o.v.left.x, y: y(o.v.left.y, vPct * 0.35) },
    apex: { x: o.v.apex.x, y: y(o.v.apex.y, vPct) },
    vRight: { x: o.v.right.x, y: y(o.v.right.y, vPct * 0.35) },
  }
}

/** Fur / gold / rib trim hugging the open V. */
function vCollarTrim(g: ReturnType<typeof outlineGeom>, paint: Paint) {
  const { leftNeck, vLeft, apex, vRight, rightNeck } = g
  // Thin band along the V: outer edge is the neckline, inner edge inset toward the body.
  const d = [
    `M ${leftNeck.x} ${leftNeck.y}`,
    `L ${vLeft.x} ${vLeft.y}`,
    `L ${apex.x} ${apex.y}`,
    `L ${vRight.x} ${vRight.y}`,
    `L ${rightNeck.x} ${rightNeck.y}`,
    `L ${rightNeck.x - 2} ${rightNeck.y + 2.5}`,
    `L ${vRight.x} ${vRight.y + 2.8}`,
    `L ${apex.x} ${apex.y + 3.2}`,
    `L ${vLeft.x} ${vLeft.y + 2.8}`,
    `L ${leftNeck.x + 2} ${leftNeck.y + 2.5}`,
    `Z`,
  ].join(' ')
  return <InkShape d={d} paint={paint} light={[-1, -0.6]} weight={INK.medium} />
}

/** Santa suit: red body, white fur on the V + placket, belt near the hem. */
function SantaSuitFill({ body, g }: { body: string; g: ReturnType<typeof outlineGeom> }) {
  const midY = (g.apex.y + g.bottomY) / 2
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      {vCollarTrim(g, PALETTE.white)}
      <InkShape
        d={`M ${g.apex.x - 3} ${g.apex.y} L ${g.apex.x + 3} ${g.apex.y} L ${g.apex.x + 3.5} ${g.bottomY} L ${g.apex.x - 3.5} ${g.bottomY} Z`}
        paint={PALETTE.white}
        light={[-0.8, -0.5]}
        weight={INK.medium}
      />
      <InkShape
        d={`M 2 ${midY} L 98 ${midY} L 98 ${midY + 4.5} L 2 ${midY + 4.5} Z`}
        paint={PALETTE.coal}
        light={[-1, -0.5]}
        weight={INK.medium}
      />
      <InkFlat d={`M ${g.apex.x - 5} ${midY - 1} H ${g.apex.x + 5} V ${midY + 5.5} H ${g.apex.x - 5} Z`} paint={PALETTE.gold} />
      <InkLine d={`M ${g.apex.x} ${midY} V ${midY + 4.5}`} width={INK.detail} />
    </>
  )
}

/** Elf tunic: green body, gold V trim, red sash. */
function ElfTunicFill({ body, g }: { body: string; g: ReturnType<typeof outlineGeom> }) {
  const sashY = g.apex.y - 4
  return (
    <>
      <InkShape d={body} paint={PALETTE.green} light={[-2.5, -2]} />
      {vCollarTrim(g, PALETTE.gold)}
      <InkShape
        d={`M 2 ${sashY} L 98 ${sashY} L 98 ${sashY + 4} L 2 ${sashY + 4} Z`}
        paint={PALETTE.red}
        light={[-1, -0.6]}
        weight={INK.medium}
      />
      <InkFlat d={ellipsePath(g.apex.x, sashY + 2, 4.5, 3.5)} paint={PALETTE.gold} />
      <InkLine d={`M 18 ${g.leftNeck.y + 6} Q 50 ${g.leftNeck.y + 10} 82 ${g.rightNeck.y + 6}`} width={INK.detail} />
    </>
  )
}

/**
 * Ugly sweater matched to the blue winter hat: blue knit body, white rib
 * accents, snowflake + tree motifs (same palette as the beanie).
 */
function UglySweaterFill({ body, g }: { body: string; g: ReturnType<typeof outlineGeom> }) {
  const yokeY = (g.leftNeck.y + g.vLeft.y) / 2 + 1
  const motifY = g.apex.y - 2
  return (
    <>
      <InkShape d={body} paint={PALETTE.blue} light={[-2.5, -2]} />
      {/* White yoke band across the chest. */}
      <InkShape
        d={`M 1 ${yokeY} L 99 ${yokeY} L 99 ${yokeY + 5} L 1 ${yokeY + 5} Z`}
        paint={PALETTE.white}
        light={[-1, -0.5]}
        weight={INK.medium}
      />
      {vCollarTrim(g, PALETTE.white)}
      <InkLine
        d={`M ${g.vLeft.x - 2} ${g.vLeft.y - 1} L ${g.vLeft.x + 1} ${g.vLeft.y + 2} M ${g.apex.x - 4} ${g.apex.y - 2} L ${g.apex.x - 1} ${g.apex.y + 1} M ${g.apex.x + 1} ${g.apex.y + 1} L ${g.apex.x + 4} ${g.apex.y - 2} M ${g.vRight.x - 1} ${g.vRight.y + 2} L ${g.vRight.x + 2} ${g.vRight.y - 1}`}
        width={INK.detail}
      />
      {/* Knit texture lines. */}
      <InkLine d={`M 12 ${yokeY + 7} Q 50 ${yokeY + 9} 88 ${yokeY + 7}`} width={INK.detail} />
      {/* Snowflakes. */}
      <InkLine
        d={`M 22 ${motifY} L 22 ${motifY + 6} M 19 ${motifY + 3} H 25 M 20 ${motifY + 1} L 24 ${motifY + 5} M 20 ${motifY + 5} L 24 ${motifY + 1}`}
        width={INK.detail}
      />
      <InkLine
        d={`M 78 ${motifY} L 78 ${motifY + 6} M 75 ${motifY + 3} H 81 M 76 ${motifY + 1} L 80 ${motifY + 5} M 76 ${motifY + 5} L 80 ${motifY + 1}`}
        width={INK.detail}
      />
      {/* Small tree under the V. */}
      <InkShape
        d={`M ${g.apex.x} ${motifY - 1} L ${g.apex.x + 5} ${motifY + 5} L ${g.apex.x + 2} ${motifY + 5} L ${g.apex.x + 6} ${motifY + 10} L ${g.apex.x - 6} ${motifY + 10} L ${g.apex.x - 2} ${motifY + 5} L ${g.apex.x - 5} ${motifY + 5} Z`}
        paint={PALETTE.white}
        light={[-1, -0.5]}
        weight={INK.medium}
      />
      <InkFlat d={ellipsePath(g.apex.x, motifY - 2, 2.2, 2.2)} paint={PALETTE.gold} />
      {/* Hem rib. */}
      <InkShape
        d={`M 0 ${g.bottomY - 4} L 100 ${g.bottomY - 4} L 100 ${g.bottomY} L 0 ${g.bottomY} Z`}
        paint={PALETTE.white}
        light={[-1, -0.4]}
        weight={INK.medium}
      />
      <InkLine
        d={`M 10 ${g.bottomY - 4} V ${g.bottomY} M 30 ${g.bottomY - 4} V ${g.bottomY} M 50 ${g.bottomY - 4} V ${g.bottomY} M 70 ${g.bottomY - 4} V ${g.bottomY} M 90 ${g.bottomY - 4} V ${g.bottomY}`}
        width={INK.detail}
      />
    </>
  )
}

const SHIRT_FILL: Record<
  WornWinterHatId,
  (props: { body: string; g: ReturnType<typeof outlineGeom> }) => ReactNode
> = {
  santa: SantaSuitFill,
  elf: ElfTunicFill,
  winter: UglySweaterFill,
}

/** Ink shirt fill inside the locked outline (card clips the overflow). */
export function WinterShirtArt({
  id,
  className = '',
  cardHeightPx = 384,
}: {
  id: WornWinterHatId
  className?: string
  cardHeightPx?: number
}) {
  const body = winterShirtOutlinePath(WINTER_SHIRT_OUTLINE, cardHeightPx)
  const g = outlineGeom(cardHeightPx)
  const Fill = SHIRT_FILL[id]
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <g filter={INK_WOBBLE}>
        <Fill body={body} g={g} />
      </g>
    </svg>
  )
}
