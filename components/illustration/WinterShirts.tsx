import { useId, type ReactNode } from 'react'
import {
  INK,
  INK_WOBBLE,
  InkFlat,
  InkLine,
  InkShape,
  PALETTE,
  ellipsePath,
  svgUrl,
  type Paint,
} from '@/components/illustration/ink'
import { WINTER_SHIRT_OUTLINE, type WinterShirtStyle } from '@/lib/winterHatModel'

/*
 * Winter Disco bio shirts. Shared silhouette from WINTER_SHIRT_OUTLINE
 * (shoulder line + open-collar V); each hat fills that path with its outfit.
 * All ink stays inside the silhouette — nothing crosses the open V.
 * Spec: docs/specs/disco-seasons.md.
 */

/** Build the closed shirt outline path from the shared template + nudges. */
function winterShirtOutlinePath(
  outline: typeof WINTER_SHIRT_OUTLINE = WINTER_SHIRT_OUTLINE,
  cardHeightPx = 384,
): string {
  const nudgePct = (outline.nudgeYPx / cardHeightPx) * 100
  const vPct = (outline.vDepthPx / cardHeightPx) * 100
  // Hem at the frame bottom (viewBox y=100); shoulder/V shift with nudgeYPx.
  const bottomY = 100
  const ls = outline.leftShoulder
  const rs = outline.rightShoulder
  const vn = outline.v
  const y = (base: number, extra = 0) => base + nudgePct + extra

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
  const nudgePct = (o.nudgeYPx / cardHeightPx) * 100
  const vPct = (o.vDepthPx / cardHeightPx) * 100
  const y = (base: number, extra = 0) => base + nudgePct + extra
  return {
    bottomY: 100,
    leftNeck: { x: o.leftShoulder.neck.x, y: y(o.leftShoulder.neck.y) },
    rightNeck: { x: o.rightShoulder.neck.x, y: y(o.rightShoulder.neck.y) },
    vLeft: { x: o.v.left.x, y: y(o.v.left.y, vPct * 0.35) },
    apex: { x: o.v.apex.x, y: y(o.v.apex.y, vPct) },
    vRight: { x: o.v.right.x, y: y(o.v.right.y, vPct * 0.35) },
  }
}

/** Fur / gold / rib trim hugging the V from the fabric side (inside the body). */
function vCollarTrim(g: ReturnType<typeof outlineGeom>, paint: Paint) {
  const { leftNeck, vLeft, apex, vRight, rightNeck } = g
  // Band inset into the shirt body along the V — never into the open neck.
  const d = [
    `M ${leftNeck.x} ${leftNeck.y}`,
    `L ${vLeft.x} ${vLeft.y}`,
    `L ${apex.x} ${apex.y}`,
    `L ${vRight.x} ${vRight.y}`,
    `L ${rightNeck.x} ${rightNeck.y}`,
    `L ${rightNeck.x + 1.5} ${rightNeck.y + 3}`,
    `L ${vRight.x + 1} ${vRight.y + 3.5}`,
    `L ${apex.x} ${apex.y + 4}`,
    `L ${vLeft.x - 1} ${vLeft.y + 3.5}`,
    `L ${leftNeck.x - 1.5} ${leftNeck.y + 3}`,
    `Z`,
  ].join(' ')
  return <InkShape d={d} paint={paint} light={[-1, -0.6]} weight={INK.medium} />
}

/** Clip children to the shirt body so no stroke can cross the open V. */
function InsideShirt({ clipId, children }: { clipId: string; children: ReactNode }) {
  return <g clipPath={svgUrl(clipId)}>{children}</g>
}

/** Left / right chest bands that stop at the V (never bridge the neck opening). */
function splitChestBand(
  g: ReturnType<typeof outlineGeom>,
  y0: number,
  y1: number,
  paint: Paint,
) {
  const left = `M 1 ${y0} L ${g.vLeft.x - 2} ${y0} L ${g.apex.x - 3} ${y1} L 1 ${y1} Z`
  const right = `M ${g.vRight.x + 2} ${y0} L 99 ${y0} L 99 ${y1} L ${g.apex.x + 3} ${y1} Z`
  // When the band sits fully below the apex, use a single clipped rect instead.
  if (y0 >= g.apex.y + 1) {
    return (
      <InkShape d={`M 1 ${y0} L 99 ${y0} L 99 ${y1} L 1 ${y1} Z`} paint={paint} light={[-1, -0.5]} weight={INK.medium} />
    )
  }
  return (
    <>
      <InkShape d={left} paint={paint} light={[-1, -0.5]} weight={INK.medium} />
      <InkShape d={right} paint={paint} light={[-1, -0.5]} weight={INK.medium} />
    </>
  )
}

/** Santa suit: red body, white fur on the V + placket, belt near the hem. */
function SantaSuitFill({
  body,
  g,
  clipId,
}: {
  body: string
  g: ReturnType<typeof outlineGeom>
  clipId: string
}) {
  const beltY = Math.min(Math.max(g.apex.y + 5, g.apex.y + 1), g.bottomY - 7)
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {vCollarTrim(g, PALETTE.white)}
        <InkShape
          d={`M ${g.apex.x - 2.5} ${g.apex.y + 0.8} L ${g.apex.x + 2.5} ${g.apex.y + 0.8} L ${g.apex.x + 3} ${g.bottomY} L ${g.apex.x - 3} ${g.bottomY} Z`}
          paint={PALETTE.white}
          light={[-0.8, -0.5]}
          weight={INK.medium}
        />
        {splitChestBand(g, beltY, beltY + 4.5, PALETTE.coal)}
        <InkFlat d={`M ${g.apex.x - 5} ${beltY - 0.5} H ${g.apex.x + 5} V ${beltY + 5} H ${g.apex.x - 5} Z`} paint={PALETTE.gold} />
        <InkLine d={`M ${g.apex.x} ${beltY} V ${beltY + 4.5}`} width={INK.detail} />
      </InsideShirt>
    </>
  )
}

/** Elf tunic: green body, gold V trim, red sash — all inside the body. */
function ElfTunicFill({
  body,
  g,
  clipId,
}: {
  body: string
  g: ReturnType<typeof outlineGeom>
  clipId: string
}) {
  const sashY = Math.min(Math.max(g.apex.y + 5, g.apex.y + 1), g.bottomY - 7)
  return (
    <>
      <InkShape d={body} paint={PALETTE.green} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {vCollarTrim(g, PALETTE.gold)}
        {splitChestBand(g, sashY, sashY + 4, PALETTE.red)}
        <InkFlat d={ellipsePath(g.apex.x, sashY + 2, 4.5, 3.5)} paint={PALETTE.gold} />
        <InkLine d={`M 14 ${g.leftNeck.y + 8} Q 28 ${g.leftNeck.y + 11} 36 ${g.vLeft.y + 6}`} width={INK.detail} />
        <InkLine d={`M 86 ${g.rightNeck.y + 8} Q 72 ${g.rightNeck.y + 11} 64 ${g.vRight.y + 6}`} width={INK.detail} />
      </InsideShirt>
    </>
  )
}

/**
 * Ugly sweater matched to the blue winter hat: blue knit body, white ribs,
 * motifs on the shoulder panels only (nothing across the open V).
 */
function UglySweaterFill({
  body,
  g,
  clipId,
}: {
  body: string
  g: ReturnType<typeof outlineGeom>
  clipId: string
}) {
  const yokeTop = Math.max(g.leftNeck.y, g.rightNeck.y) + 4
  const motifY = yokeTop + 7
  return (
    <>
      <InkShape d={body} paint={PALETTE.blue} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {vCollarTrim(g, PALETTE.white)}
        {splitChestBand(g, yokeTop, yokeTop + 5, PALETTE.white)}
        {/* Snowflakes on the shoulder panels only. */}
        <InkLine
          d={`M 18 ${motifY} L 18 ${motifY + 6} M 15 ${motifY + 3} H 21 M 16 ${motifY + 1} L 20 ${motifY + 5} M 16 ${motifY + 5} L 20 ${motifY + 1}`}
          width={INK.detail}
        />
        <InkLine
          d={`M 82 ${motifY} L 82 ${motifY + 6} M 79 ${motifY + 3} H 85 M 80 ${motifY + 1} L 84 ${motifY + 5} M 80 ${motifY + 5} L 84 ${motifY + 1}`}
          width={INK.detail}
        />
        {/* Tree below the V apex, inside the body. */}
        <InkShape
          d={`M ${g.apex.x} ${g.apex.y + 3} L ${g.apex.x + 5} ${g.apex.y + 9} L ${g.apex.x + 2} ${g.apex.y + 9} L ${g.apex.x + 6} ${g.apex.y + 14} L ${g.apex.x - 6} ${g.apex.y + 14} L ${g.apex.x - 2} ${g.apex.y + 9} L ${g.apex.x - 5} ${g.apex.y + 9} Z`}
          paint={PALETTE.white}
          light={[-1, -0.5]}
          weight={INK.medium}
        />
        <InkFlat d={ellipsePath(g.apex.x, g.apex.y + 2.2, 2.2, 2.2)} paint={PALETTE.gold} />
        {/* Hem rib. */}
        <InkShape
          d={`M 0 ${g.bottomY - 5} L 100 ${g.bottomY - 5} L 100 ${g.bottomY} L 0 ${g.bottomY} Z`}
          paint={PALETTE.white}
          light={[-1, -0.4]}
          weight={INK.medium}
        />
        <InkLine
          d={`M 10 ${g.bottomY - 5} V ${g.bottomY} M 30 ${g.bottomY - 5} V ${g.bottomY} M 50 ${g.bottomY - 5} V ${g.bottomY} M 70 ${g.bottomY - 5} V ${g.bottomY} M 90 ${g.bottomY - 5} V ${g.bottomY}`}
          width={INK.detail}
        />
      </InsideShirt>
    </>
  )
}

const SHIRT_FILL: Record<
  WinterShirtStyle,
  (props: { body: string; g: ReturnType<typeof outlineGeom>; clipId: string }) => ReactNode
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
  tile = false,
}: {
  id: WinterShirtStyle
  className?: string
  cardHeightPx?: number
  /** A picker tile: crop to the collar and chest, keep proportions. */
  tile?: boolean
}) {
  const body = winterShirtOutlinePath(WINTER_SHIRT_OUTLINE, cardHeightPx)
  const g = outlineGeom(cardHeightPx)
  const Fill = SHIRT_FILL[id]
  // Unique per drawing: a tile and the photo can show the same shirt at once.
  const clipId = `winter-shirt-clip-${useId()}`
  return (
    <svg
      viewBox={tile ? '22 60 56 40' : '0 0 100 100'}
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio={tile ? 'xMidYMid slice' : 'none'}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={body} />
        </clipPath>
      </defs>
      {/* Clip outside the wobble filter — clip inside a filtered group is ignored. */}
      <g clipPath={svgUrl(clipId)}>
        <g filter={INK_WOBBLE}>
          <Fill body={body} g={g} clipId={clipId} />
        </g>
      </g>
    </svg>
  )
}
