import { useId, type ReactNode } from 'react'
import {
  INK,
  INK_WOBBLE,
  InkFlat,
  InkLine,
  InkShape,
  PALETTE,
  ellipsePath,
  starPath,
  svgUrl,
  type Paint,
} from '@/components/illustration/ink'
import { WINTER_SHIRT_OUTLINE, type WinterShirtStyle } from '@/lib/winterHatModel'

/*
 * Winter Disco bio shirts: Santa suit, elf tunic, winter sweater, reindeer
 * sweater, tuxedo, Hawaiian shirt, hockey jersey, lumberjack flannel, pirate
 * coat, wizard robe and a striped scarf. Shared silhouette from
 * WINTER_SHIRT_OUTLINE (shoulder line + a neckline); each shirt fills that
 * path. Most leave his own collar showing in an open V; a `closed` neckline
 * (the scarf) runs under the chin instead, so the shirt can wrap the neck.
 * All ink stays inside the silhouette — nothing crosses the neckline.
 * Spec: docs/specs/disco-seasons.md.
 */

/** How a shirt meets the neck: his own collar in an open V, or closed under the chin. */
type Neckline = 'v' | 'closed'

/** Build the closed shirt outline path from the shared template + nudges. */
function winterShirtOutlinePath(
  outline: typeof WINTER_SHIRT_OUTLINE = WINTER_SHIRT_OUTLINE,
  cardHeightPx = 384,
  neckline: Neckline = 'v',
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
    ...(neckline === 'closed'
      ? [`Q ${outline.closed.x} ${y(outline.closed.y)} ${rs.neck.x} ${y(rs.neck.y)}`]
      : [
          `L ${vn.left.x} ${y(vn.left.y, vPct * 0.35)}`,
          `L ${vn.apex.x} ${y(vn.apex.y, vPct)}`,
          `L ${vn.right.x} ${y(vn.right.y, vPct * 0.35)}`,
          `L ${rs.neck.x} ${y(rs.neck.y)}`,
        ]),
    `Q 88 ${y((rs.neck.y + rs.edge.y) / 2)} ${rs.edge.x} ${y(rs.edge.y)}`,
    `L 100 ${bottomY}`,
    `Z`,
  ].join(' ')
}

/** Geometry helpers from the locked outline (for trim + motifs). */
function outlineGeom(cardHeightPx: number, neckline: Neckline) {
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
    /** Control point of the closed neckline's curve under the chin. */
    closed: { x: o.closed.x, y: y(o.closed.y) },
    neckline,
  }
}

type ShirtGeom = ReturnType<typeof outlineGeom>

/** The middle of the neckline: where a centered motif, tie or button line starts. */
function neckFront(g: ShirtGeom) {
  if (g.neckline === 'v') return g.apex
  const { leftNeck: l, closed: c, rightNeck: r } = g
  return { x: (l.x + r.x) / 4 + c.x / 2, y: (l.y + r.y) / 4 + c.y / 2 }
}

/** The closed neckline's curve, from the left neck join to the right. */
const closedNeckPath = (g: ShirtGeom) =>
  `M ${g.leftNeck.x} ${g.leftNeck.y} Q ${g.closed.x} ${g.closed.y} ${g.rightNeck.x} ${g.rightNeck.y}`

/** A ribbed crew collar hugging the closed neckline. */
function crewCollarTrim(g: ShirtGeom, paint: Paint, depth = 1) {
  const { leftNeck, rightNeck, closed } = g
  const d = `${closedNeckPath(g)} L ${rightNeck.x + depth} ${rightNeck.y + 3 * depth} Q ${closed.x} ${closed.y + 6 * depth} ${leftNeck.x - depth} ${leftNeck.y + 3 * depth} Z`
  const front = neckFront(g)
  const ribs = [-12, -6, 0, 6, 12].map((dx) => `M ${front.x + dx} ${front.y - 1} v ${3 * depth + 1}`).join(' ')
  return (
    <InkShape d={d} paint={paint} light={[-1, -0.6]} weight={INK.medium}>
      <path d={ribs} stroke={INK.color} strokeWidth={INK.detail} fill="none" />
    </InkShape>
  )
}

/** The collar trim for the shirt's neckline: along the V, or a crew rib. */
function collarTrim(g: ShirtGeom, paint: Paint, depth = 1) {
  return g.neckline === 'v' ? vCollarTrim(g, paint, depth) : crewCollarTrim(g, paint, depth)
}

/**
 * Fur / gold / rib trim hugging the V from the fabric side (inside the body).
 * `depth` scales how far it reaches in: 1 is a collar, 2 a scarf.
 */
function vCollarTrim(g: ShirtGeom, paint: Paint, depth = 1) {
  const { leftNeck, vLeft, apex, vRight, rightNeck } = g
  // Band inset into the shirt body along the V — never into the open neck.
  const d = [
    `M ${leftNeck.x} ${leftNeck.y}`,
    `L ${vLeft.x} ${vLeft.y}`,
    `L ${apex.x} ${apex.y}`,
    `L ${vRight.x} ${vRight.y}`,
    `L ${rightNeck.x} ${rightNeck.y}`,
    `L ${rightNeck.x + 1.5 * depth} ${rightNeck.y + 3 * depth}`,
    `L ${vRight.x + depth} ${vRight.y + 3.5 * depth}`,
    `L ${apex.x} ${apex.y + 4 * depth}`,
    `L ${vLeft.x - depth} ${vLeft.y + 3.5 * depth}`,
    `L ${leftNeck.x - 1.5 * depth} ${leftNeck.y + 3 * depth}`,
    `Z`,
  ].join(' ')
  return <InkShape d={d} paint={paint} light={[-1, -0.6]} weight={INK.medium} />
}

/** Every fill's props: the body path, its geometry and the clip that keeps ink off the open V. */
interface FillProps {
  body: string
  g: ShirtGeom
  clipId: string
}

/** A knit rib along the hem, in `paint`. */
function hemRib(g: ShirtGeom, paint: Paint) {
  const top = g.bottomY - 5
  return (
    <>
      <InkShape d={`M 0 ${top} L 100 ${top} L 100 ${g.bottomY} L 0 ${g.bottomY} Z`} paint={paint} light={[-1, -0.4]} weight={INK.medium} />
      <InkLine d={[10, 30, 50, 70, 90].map((x) => `M ${x} ${top} V ${g.bottomY}`).join(' ')} width={INK.detail} />
    </>
  )
}

/** Clip children to the shirt body so no stroke can cross the open V. */
function InsideShirt({ clipId, children }: { clipId: string; children: ReactNode }) {
  return <g clipPath={svgUrl(clipId)}>{children}</g>
}

/** A chest band: left / right halves that stop at an open V, one band under a closed neck. */
function chestBand(
  g: ShirtGeom,
  y0: number,
  y1: number,
  paint: Paint,
) {
  const left = `M 1 ${y0} L ${g.vLeft.x - 2} ${y0} L ${g.apex.x - 3} ${y1} L 1 ${y1} Z`
  const right = `M ${g.vRight.x + 2} ${y0} L 99 ${y0} L 99 ${y1} L ${g.apex.x + 3} ${y1} Z`
  // Below the apex, or under a closed neck, one band (the body clips it).
  if (g.neckline === 'closed' || y0 >= g.apex.y + 1) {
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
function SantaSuitFill({ body, g, clipId }: FillProps) {
  const beltY = Math.min(Math.max(g.apex.y + 5, g.apex.y + 1), g.bottomY - 7)
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.white)}
        <InkShape
          d={`M ${g.apex.x - 2.5} ${g.apex.y + 0.8} L ${g.apex.x + 2.5} ${g.apex.y + 0.8} L ${g.apex.x + 3} ${g.bottomY} L ${g.apex.x - 3} ${g.bottomY} Z`}
          paint={PALETTE.white}
          light={[-0.8, -0.5]}
          weight={INK.medium}
        />
        {chestBand(g, beltY, beltY + 4.5, PALETTE.coal)}
        <InkFlat d={`M ${g.apex.x - 5} ${beltY - 0.5} H ${g.apex.x + 5} V ${beltY + 5} H ${g.apex.x - 5} Z`} paint={PALETTE.gold} />
        <InkLine d={`M ${g.apex.x} ${beltY} V ${beltY + 4.5}`} width={INK.detail} />
      </InsideShirt>
    </>
  )
}

/** Elf tunic: green body, gold V trim, red sash — all inside the body. */
function ElfTunicFill({ body, g, clipId }: FillProps) {
  const sashY = Math.min(Math.max(g.apex.y + 5, g.apex.y + 1), g.bottomY - 7)
  return (
    <>
      <InkShape d={body} paint={PALETTE.green} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.gold)}
        {chestBand(g, sashY, sashY + 4, PALETTE.red)}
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
function UglySweaterFill({ body, g, clipId }: FillProps) {
  const yokeTop = Math.max(g.leftNeck.y, g.rightNeck.y) + 4
  const motifY = yokeTop + 7
  const front = neckFront(g)
  const treeY = front.y + 5
  return (
    <>
      <InkShape d={body} paint={PALETTE.blue} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {chestBand(g, yokeTop, yokeTop + 5, PALETTE.white)}
        {/* Snowflakes on the shoulder panels only. */}
        <InkLine
          d={`M 18 ${motifY} L 18 ${motifY + 6} M 15 ${motifY + 3} H 21 M 16 ${motifY + 1} L 20 ${motifY + 5} M 16 ${motifY + 5} L 20 ${motifY + 1}`}
          width={INK.detail}
        />
        <InkLine
          d={`M 82 ${motifY} L 82 ${motifY + 6} M 79 ${motifY + 3} H 85 M 80 ${motifY + 1} L 84 ${motifY + 5} M 80 ${motifY + 5} L 84 ${motifY + 1}`}
          width={INK.detail}
        />
        {/* Tree under the neckline, inside the body. */}
        <InkShape
          d={`M ${front.x} ${treeY} L ${front.x + 5} ${treeY + 6} L ${front.x + 2} ${treeY + 6} L ${front.x + 6} ${treeY + 11} L ${front.x - 6} ${treeY + 11} L ${front.x - 2} ${treeY + 6} L ${front.x - 5} ${treeY + 6} Z`}
          paint={PALETTE.white}
          light={[-1, -0.5]}
          weight={INK.medium}
        />
        <InkFlat d={ellipsePath(front.x, treeY - 1.2, 2.2, 2.2)} paint={PALETTE.gold} />
        {hemRib(g, PALETTE.white)}
        {/* Last, so the collar sits over the yoke. */}
        {collarTrim(g, PALETTE.white)}
      </InsideShirt>
    </>
  )
}

/** Reindeer sweater: red knit, a green yoke with a white zigzag, a reindeer on each shoulder. */
function ReindeerSweaterFill({ body, g, clipId }: FillProps) {
  const yokeTop = Math.max(g.leftNeck.y, g.rightNeck.y) + 4
  const headY = yokeTop + 10
  const zigzag = Array.from({ length: 17 }, (_, i) => `${i === 0 ? 'M' : 'L'} ${i * 6.25} ${yokeTop + (i % 2 ? 1 : 3)}`).join(' ')
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {chestBand(g, yokeTop - 0.5, yokeTop + 4.5, PALETTE.green)}
        <InkLine d={zigzag} width={INK.detail} />
        {[18, 82].map((x) => (
          <g key={x}>
            <InkLine d={`M ${x - 2} ${headY - 2} L ${x - 4} ${headY - 5} M ${x - 3} ${headY - 3.5} L ${x - 5} ${headY - 3} M ${x + 2} ${headY - 2} L ${x + 4} ${headY - 5} M ${x + 3} ${headY - 3.5} L ${x + 5} ${headY - 3}`} width={INK.detail} />
            <InkShape d={ellipsePath(x, headY, 3, 2.6)} paint={PALETTE.wood} light={[-0.6, -0.5]} weight={INK.detail} />
            <InkFlat d={ellipsePath(x, headY + 2, 1.1, 1)} paint={PALETTE.red} />
          </g>
        ))}
        {hemRib(g, PALETTE.green)}
        {/* Last, so the collar sits over the yoke. */}
        {collarTrim(g, PALETTE.white)}
      </InsideShirt>
    </>
  )
}

/**
 * Tuxedo: black jacket with satin lapels over a white collared shirt, closed
 * at the neck with a bow tie; studs down the front and a pocket square.
 */
function TuxedoFill({ body, g, clipId }: FillProps) {
  const { leftNeck, vLeft, apex, vRight, rightNeck } = g
  const front = neckFront(g)
  const tieY = front.y + 2.6
  // The shirt shows between the neckline and the jacket's V.
  const shirt = `${closedNeckPath(g)} L ${vRight.x} ${vRight.y} L ${apex.x} ${apex.y} L ${vLeft.x} ${vLeft.y} Z`
  // Collar points either side of the tie.
  const collar = `M ${front.x - 1} ${front.y + 0.6} L ${front.x - 9} ${front.y - 1.4} L ${front.x - 6} ${front.y + 4.6} Z M ${front.x + 1} ${front.y + 0.6} L ${front.x + 9} ${front.y - 1.4} L ${front.x + 6} ${front.y + 4.6} Z`
  return (
    <>
      <InkShape d={body} paint={PALETTE.coal} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        <InkShape d={shirt} paint={PALETTE.white} light={[-0.6, -0.4]} weight={INK.medium} />
        <InkLine d={`M ${leftNeck.x} ${leftNeck.y + 0.5} L ${front.x - 9} ${front.y - 1.4} M ${rightNeck.x} ${rightNeck.y + 0.5} L ${front.x + 9} ${front.y - 1.4}`} width={INK.detail} />
        {[tieY + 4.5, tieY + 8.5].map((y) => (
          <InkFlat key={y} d={ellipsePath(front.x, y, 0.8, 0.8)} paint={PALETTE.coal} />
        ))}
        {vCollarTrim(g, PALETTE.steel, 1.3)}
        <InkShape d={collar} paint={PALETTE.white} light={[-0.3, -0.3]} weight={INK.detail} />
        <InkShape
          d={`M ${front.x} ${tieY} L ${front.x - 5} ${tieY - 2} L ${front.x - 5} ${tieY + 2} Z M ${front.x} ${tieY} L ${front.x + 5} ${tieY - 2} L ${front.x + 5} ${tieY + 2} Z`}
          paint={PALETTE.coal}
          light={[-0.4, -0.4]}
          weight={INK.medium}
        />
        <InkFlat d={ellipsePath(front.x, tieY, 1.2, 1.2)} paint={PALETTE.coal} />
        <InkShape d="M 14 90 L 24 90 L 21 86 L 18.5 88 L 16 86 Z" paint={PALETTE.white} light={[-0.4, -0.3]} weight={INK.detail} />
        <InkLine d="M 12 90 H 26" width={INK.medium} />
      </InsideShirt>
    </>
  )
}

/** Hawaiian shirt: sky blue with pink hibiscus and green leaves, a white camp collar. */
function HawaiianFill({ body, g, clipId }: FillProps) {
  const flowers: [number, number][] = [[9, 93], [24, 85], [35, 97], [65, 97], [77, 85], [91, 94]]
  return (
    <>
      <InkShape d={body} paint={PALETTE.sky} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.white)}
        {flowers.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <InkFlat d={ellipsePath(x + 3.5, y + 2, 2.6, 1.3)} paint={PALETTE.green} />
            <InkFlat d={starPath(x, y, 3.6, 2, 5)} paint={PALETTE.pink} />
            <InkFlat d={ellipsePath(x, y, 0.9, 0.9)} paint={PALETTE.gold} />
          </g>
        ))}
      </InsideShirt>
    </>
  )
}

/** Hockey jersey: red with white and blue hem stripes, a white collar and a star crest. */
function HockeyJerseyFill({ body, g, clipId }: FillProps) {
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.white)}
        {chestBand(g, 90, 93.5, PALETTE.white)}
        {chestBand(g, 93.5, 96, PALETTE.blue)}
        <InkFlat d={ellipsePath(18, 85, 3.6, 3.2)} paint={PALETTE.white} />
        <InkFlat d={starPath(18, 85.3, 2.6, 1.1)} paint={PALETTE.blue} />
      </InsideShirt>
    </>
  )
}

/** Lumberjack flannel: red buffalo check (dark stripes both ways, darker where they cross). */
function FlannelFill({ body, g, clipId }: FillProps) {
  const columns = Array.from({ length: 13 }, (_, i) => `M ${i * 8} 70 h 4 V ${g.bottomY} h -4 Z`).join(' ')
  const rows = Array.from({ length: 6 }, (_, i) => `M 0 ${72 + i * 5} H 100 v 2.5 H 0 Z`).join(' ')
  return (
    <>
      <InkShape d={body} paint={PALETTE.red} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        <path d={columns} fill={PALETTE.coal.base} fillOpacity={0.45} />
        <path d={rows} fill={PALETTE.coal.base} fillOpacity={0.45} />
        {collarTrim(g, PALETTE.red)}
      </InsideShirt>
    </>
  )
}

/** Pirate coat: brown with gold trim and two rows of gold buttons, a white ruffled cravat. */
function PirateCoatFill({ body, g, clipId }: FillProps) {
  const ruffle = `M ${g.apex.x - 5} ${g.apex.y + 0.5} q 1.25 2 2.5 0 q 1.25 2 2.5 0 q 1.25 2 2.5 0 q 1.25 2 2.5 0 L ${g.apex.x + 4} ${g.bottomY} L ${g.apex.x - 4} ${g.bottomY} Z`
  return (
    <>
      <InkShape d={body} paint={PALETTE.wood} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.gold)}
        <InkShape d={ruffle} paint={PALETTE.white} light={[-0.5, -0.4]} weight={INK.medium} />
        {[
          [35, 91],
          [34, 97],
          [65, 91],
          [66, 97],
        ].map(([x, y]) => (
          <InkFlat key={`${x}-${y}`} d={ellipsePath(x, y, 1.4, 1.3)} paint={PALETTE.gold} />
        ))}
      </InsideShirt>
    </>
  )
}

/** Wizard robe: purple with a gold collar, gold stars and a crescent moon. */
function WizardRobeFill({ body, g, clipId }: FillProps) {
  const stars: [number, number][] = [[10, 92], [22, 86], [30, 96], [70, 96], [88, 97]]
  return (
    <>
      <InkShape d={body} paint={PALETTE.magenta} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        {collarTrim(g, PALETTE.gold)}
        {stars.map(([x, y]) => (
          <InkFlat key={`${x}-${y}`} d={starPath(x, y, 2.3, 1)} paint={PALETTE.gold} />
        ))}
        <InkFlat d={`${ellipsePath(80, 88, 3.4, 3)} ${ellipsePath(81.6, 87, 2.8, 2.6)}`} fillRule="evenodd" paint={PALETTE.gold} />
      </InsideShirt>
    </>
  )
}

/** Striped scarf: wrapped round the neck over his own shirt, one end hanging down the front. */
function ScarfFill({ body, g, clipId }: FillProps) {
  const { leftNeck, rightNeck, closed } = g
  // The wrap: the closed neckline on top, a deeper curve beneath.
  const wrap = [
    `M ${leftNeck.x} ${leftNeck.y}`,
    `Q ${closed.x} ${closed.y} ${rightNeck.x} ${rightNeck.y}`,
    `L ${rightNeck.x + 4} ${rightNeck.y + 8}`,
    `Q ${closed.x} ${closed.y + 18} ${leftNeck.x - 4} ${leftNeck.y + 8}`,
    'Z',
  ].join(' ')
  const bands = (xs: number[], y0: number, y1: number) =>
    xs.map((x) => `M ${x} ${y0} L ${x + 2.4} ${y0} L ${x + 2.4} ${y1} L ${x} ${y1} Z`).join(' ')
  const rows = (ys: number[]) => ys.map((y) => `M 20 ${y} L 60 ${y} L 60 ${y + 2.4} L 20 ${y + 2.4} Z`).join(' ')
  const stripe = PALETTE.white.base
  return (
    <>
      <InkShape d={body} paint={PALETTE.blue} light={[-2.5, -2]} />
      <InsideShirt clipId={clipId}>
        <InkLine d={`M ${closed.x + 4} ${g.bottomY - 8} V ${g.bottomY}`} width={INK.medium} />
        {/* Back tail, then the front one: both hang from the knot, striped across. */}
        <InkShape d="M 44 91 L 53 92 L 55 101 L 45 101 Z" paint={PALETTE.red} light={[-0.6, -0.5]} weight={INK.medium}>
          <path d={rows([94, 98])} fill={stripe} />
        </InkShape>
        <InkShape d="M 34 90 L 43 91.5 L 40 101 L 28 101 Z" paint={PALETTE.red} light={[-0.6, -0.5]} weight={INK.medium}>
          <path d={rows([93, 97.5])} fill={stripe} />
        </InkShape>
        <InkShape d={wrap} paint={PALETTE.red} light={[-0.8, -0.6]} weight={INK.medium}>
          <path d={bands([26, 31, 60, 65, 70], 60, 100)} fill={stripe} />
        </InkShape>
        {/* The knot: a soft bundle with two folds. */}
        <InkShape
          d="M 34.5 85.5 Q 41 82.5 47.5 85.5 Q 49.5 90 46 93.5 Q 40.5 95 35 92.5 Q 33 89 34.5 85.5 Z"
          paint={PALETTE.red}
          light={[-0.5, -0.4]}
          weight={INK.medium}
        />
        <InkLine d="M 37.2 86 Q 39 89.5 37.6 92.6 M 44.8 85.8 Q 43.5 89.5 45.4 93" width={INK.detail} />
      </InsideShirt>
    </>
  )
}

/** Shirts that close under the chin; the rest leave his own collar open. */
const CLOSED_NECK: ReadonlySet<WinterShirtStyle> = new Set(['winter', 'reindeer', 'tuxedo', 'hockey', 'scarf'])

const SHIRT_FILL: Record<
  WinterShirtStyle,
  (props: FillProps) => ReactNode
> = {
  santa: SantaSuitFill,
  elf: ElfTunicFill,
  winter: UglySweaterFill,
  reindeer: ReindeerSweaterFill,
  tuxedo: TuxedoFill,
  hawaiian: HawaiianFill,
  hockey: HockeyJerseyFill,
  flannel: FlannelFill,
  pirate: PirateCoatFill,
  wizard: WizardRobeFill,
  scarf: ScarfFill,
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
  const neckline: Neckline = CLOSED_NECK.has(id) ? 'closed' : 'v'
  const body = winterShirtOutlinePath(WINTER_SHIRT_OUTLINE, cardHeightPx, neckline)
  const g = outlineGeom(cardHeightPx, neckline)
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
