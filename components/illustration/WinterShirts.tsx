import { useId, type ReactNode } from 'react'
import {
  Glow,
  INK,
  InkFlat,
  InkLayers,
  InkLine,
  InkShape,
  InkStroke,
  PALETTE,
  Sparkle,
  ellipsePath,
  starPath,
  svgUrl,
  type Paint,
} from '@/components/illustration/ink'
import { DressMove } from '@/components/illustration/DressMove'
import { necklineOf, type ShirtAccessoryId } from '@/lib/photoAccessoryModel'
import {
  neckFront,
  shirtBodyPath,
  shirtGeom,
  shoulderY,
  type ShirtGeom,
} from '@/lib/shirtModel'

/*
 * Winter Disco bio shirts: Santa suit, elf tunic, winter sweater, reindeer
 * sweater, tuxedo, Hawaiian shirt, hockey jersey, lumberjack flannel, pirate
 * coat, wizard robe, a striped scarf, a light-up holiday sweater, a
 * Nutcracker coat and a puffer ski jacket. Shared silhouette from
 * WINTER_SHIRT_OUTLINE (lib/shirtModel.ts: shoulder line + a neckline); each
 * shirt fills that path. Its `neckline` (lib/photoAccessoryModel.ts) picks its template: an open V that
 * leaves his own collar showing, or `closed`, under the chin. `collarTrim`,
 * `chestBand` and `yokeBand` follow either, so one drawing works with both.
 * All ink stays inside the silhouette — nothing crosses the neckline.
 * Spec: docs/specs/disco-seasons.md.
 */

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
    <Band d={d} paint={paint}>
      <path d={ribs} stroke={INK.color} strokeWidth={INK.detail} fill="none" />
    </Band>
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
  return <Band d={d} paint={paint} />
}

/** A shirt's details, drawn over its body: the outline's geometry. */
interface FillProps {
  g: ShirtGeom
}

/** A belt's or sash's line: a little under the V, clear of the hem. */
const waistY = (g: ShirtGeom) => Math.min(g.apex.y + 5, g.bottomY - 7)

/** A knit rib along the hem, in `paint`. */
function hemRib(g: ShirtGeom, paint: Paint) {
  const top = g.bottomY - 5
  return (
    <>
      <Band d={`M 0 ${top} L 100 ${top} L 100 ${g.bottomY} L 0 ${g.bottomY} Z`} paint={paint} />
      <InkLine d={[10, 30, 50, 70, 90].map((x) => `M ${x} ${top} V ${g.bottomY}`).join(' ')} width={INK.detail} />
    </>
  )
}

/** A trim, band or collar on a shirt: one light and line weight for all of them. */
function Band({ d, paint, children }: { d: string; paint: Paint; children?: ReactNode }) {
  return (
    <InkShape d={d} paint={paint} light={[-1, -0.5]} weight={INK.medium}>
      {children}
    </InkShape>
  )
}

/** Points along the shoulder line, `offset` below it, left to right. */
const SHOULDER_XS = Array.from({ length: 21 }, (_, i) => i * 5)
const alongShoulders = (g: ShirtGeom, offset: number) => SHOULDER_XS.map((x) => `${x} ${shoulderY(g, x) + offset}`)

/** A yoke: a band that follows the shoulders `offset` below them (the body clips it at the neckline). */
function yokeBand(g: ShirtGeom, offset: number, thickness: number, paint: Paint) {
  const d = `M ${alongShoulders(g, offset).join(' L ')} L ${alongShoulders(g, offset + thickness).reverse().join(' L ')} Z`
  return <Band d={d} paint={paint} />
}

/** A chest band: left / right halves that stop at an open V, one band under a closed neck. */
function chestBand(g: ShirtGeom, y0: number, y1: number, paint: Paint) {
  const left = `M 1 ${y0} L ${g.vLeft.x - 2} ${y0} L ${g.apex.x - 3} ${y1} L 1 ${y1} Z`
  const right = `M ${g.vRight.x + 2} ${y0} L 99 ${y0} L 99 ${y1} L ${g.apex.x + 3} ${y1} Z`
  // Below the apex, or under a closed neck, one band (the body clips it).
  if (g.neckline === 'closed' || y0 >= g.apex.y + 1) {
    return (
      <Band d={`M 1 ${y0} L 99 ${y0} L 99 ${y1} L 1 ${y1} Z`} paint={paint} />
    )
  }
  return (
    <>
      <Band d={left} paint={paint} />
      <Band d={right} paint={paint} />
    </>
  )
}

/** Santa suit: red body, white fur on the V + placket, belt near the hem. */
function SantaSuitFill({ g }: FillProps) {
  const beltY = waistY(g)
  return (
    <>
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
    </>
  )
}

/** A glint on the Santa suit's belt buckle. */
function SantaBuckleGlint({ g }: FillProps) {
  const x = g.apex.x - 2.6
  const y = waistY(g) + 1.2
  return (
    <DressMove move="glint" pivot={[x, y]} period={4.1} small>
      <Sparkle cx={x} cy={y} r={1.8} />
    </DressMove>
  )
}

/** Elf tunic: green body, gold V trim, red sash — all inside the body. */
function ElfTunicFill({ g }: FillProps) {
  const sashY = waistY(g)
  return (
    <>
      {collarTrim(g, PALETTE.gold)}
      {chestBand(g, sashY, sashY + 4, PALETTE.red)}
      <InkFlat d={ellipsePath(g.apex.x, sashY + 2, 4.5, 3.5)} paint={PALETTE.gold} />
      <InkLine d={`M 14 ${g.leftNeck.y + 8} Q 28 ${g.leftNeck.y + 11} 36 ${g.vLeft.y + 6}`} width={INK.detail} />
      <InkLine d={`M 86 ${g.rightNeck.y + 8} Q 72 ${g.rightNeck.y + 11} 64 ${g.vRight.y + 6}`} width={INK.detail} />
    </>
  )
}

/** Two little bells hanging from the elf tunic's gold V trim, a third of the way down, each jingling now and then. */
function ElfTunicBells({ g }: FillProps) {
  const { leftNeck, rightNeck, apex } = g
  return (
    <>
      {[leftNeck, rightNeck].map((top, side) => {
        const x = top.x + (apex.x - top.x) / 3 + (side ? 2.4 : -2.4)
        const y = top.y + (apex.y - top.y) / 3 + 1
        return (
          <DressMove key={side} move="jingle" pivot={[x, y]} delay={side * 1.8} small>
            <InkFlat d={ellipsePath(x, y + 2.6, 2.4, 2.4)} paint={PALETTE.gold} strokeWidth={0.7} />
            <path d={`M ${x - 1.4} ${y + 3.4} H ${x + 1.4}`} stroke={INK.color} strokeWidth={0.6} strokeLinecap="round" />
          </DressMove>
        )
      })}
    </>
  )
}

/**
 * Ugly sweater matched to the blue winter hat: blue knit body, white ribs,
 * motifs on the shoulder panels only (nothing across the open V).
 */
function UglySweaterFill({ g }: FillProps) {
  const front = neckFront(g)
  const treeY = front.y + 5
  return (
    <>
      {yokeBand(g, 3.5, 5, PALETTE.white)}
      {/* Snowflakes on the shoulder panels only. */}
      {[18, 82].map((x) => {
        const y = shoulderY(g, x) + 10
        return (
          <InkLine
            key={x}
            d={`M ${x} ${y} L ${x} ${y + 6} M ${x - 3} ${y + 3} H ${x + 3} M ${x - 2} ${y + 1} L ${x + 2} ${y + 5} M ${x - 2} ${y + 5} L ${x + 2} ${y + 1}`}
            width={INK.detail}
          />
        )
      })}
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
    </>
  )
}

/** The two knitted reindeer on the sweater's shoulders, at x; their heads sit below the shoulder line, their noses under that. */
const SWEATER_REINDEER_X = [18, 82]
const reindeerHeadY = (g: ShirtGeom, x: number) => shoulderY(g, x) + 13
const reindeerNoseY = (g: ShirtGeom, x: number) => reindeerHeadY(g, x) + 2

/** Reindeer sweater: red knit, a green yoke with a white zigzag, a reindeer on each shoulder. */
function ReindeerSweaterFill({ g }: FillProps) {
  const zigzag = Array.from({ length: 17 }, (_, i) => `${i === 0 ? 'M' : 'L'} ${i * 6.25} ${shoulderY(g, i * 6.25) + (i % 2 ? 4.5 : 6.5)}`).join(' ')
  return (
    <>
      {yokeBand(g, 3, 5, PALETTE.green)}
      <InkLine d={zigzag} width={INK.detail} />
      {SWEATER_REINDEER_X.map((x) => {
        const headY = reindeerHeadY(g, x)
        return (
          <g key={x}>
            <InkLine d={`M ${x - 2} ${headY - 2} L ${x - 4} ${headY - 5} M ${x - 3} ${headY - 3.5} L ${x - 5} ${headY - 3} M ${x + 2} ${headY - 2} L ${x + 4} ${headY - 5} M ${x + 3} ${headY - 3.5} L ${x + 5} ${headY - 3}`} width={INK.detail} />
            <InkShape d={ellipsePath(x, headY, 3, 2.6)} paint={PALETTE.wood} light={[-0.6, -0.5]} weight={INK.detail} />
            <InkFlat d={ellipsePath(x, reindeerNoseY(g, x), 1.1, 1)} paint={PALETTE.red} />
          </g>
        )
      })}
      {hemRib(g, PALETTE.green)}
      {/* Last, so the collar sits over the yoke. */}
      {collarTrim(g, PALETTE.white)}
    </>
  )
}

/** Where the tuxedo's bow tie knots: just under the collar's front. */
const tuxedoKnot = (g: ShirtGeom) => {
  const front = neckFront(g)
  return { x: front.x, y: front.y + 2.6 }
}

/** The tuxedo's bow tie, turning a full circle now and then (the classic gag). */
function TuxedoBowTie({ g }: FillProps) {
  const { x, y } = tuxedoKnot(g)
  return (
    <DressMove move="twirl" pivot={[x, y]}>
      <InkShape
        d={`M ${x} ${y} L ${x - 5} ${y - 2} L ${x - 5} ${y + 2} Z M ${x} ${y} L ${x + 5} ${y - 2} L ${x + 5} ${y + 2} Z`}
        paint={PALETTE.coal}
        light={[-0.4, -0.4]}
        weight={INK.medium}
      />
      <InkFlat d={ellipsePath(x, y, 1.2, 1.2)} paint={PALETTE.coal} />
    </DressMove>
  )
}

/**
 * Tuxedo: black jacket with satin lapels over a white collared shirt, closed
 * at the neck with a bow tie (TuxedoBowTie); studs down the front and a pocket square.
 */
function TuxedoFill({ g }: FillProps) {
  const { leftNeck, vLeft, apex, vRight, rightNeck } = g
  const front = neckFront(g)
  const tieY = tuxedoKnot(g).y
  // The shirt shows between the neckline and the jacket's V.
  const shirt = `${closedNeckPath(g)} L ${vRight.x} ${vRight.y} L ${apex.x} ${apex.y} L ${vLeft.x} ${vLeft.y} Z`
  // Collar points either side of the tie.
  const collar = `M ${front.x - 1} ${front.y + 0.6} L ${front.x - 9} ${front.y - 1.4} L ${front.x - 6} ${front.y + 4.6} Z M ${front.x + 1} ${front.y + 0.6} L ${front.x + 9} ${front.y - 1.4} L ${front.x + 6} ${front.y + 4.6} Z`
  return (
    <>
      <InkShape d={shirt} paint={PALETTE.white} light={[-0.6, -0.4]} weight={INK.medium} />
      <InkLine d={`M ${leftNeck.x} ${leftNeck.y + 0.5} L ${front.x - 9} ${front.y - 1.4} M ${rightNeck.x} ${rightNeck.y + 0.5} L ${front.x + 9} ${front.y - 1.4}`} width={INK.detail} />
      {[tieY + 4.5, tieY + 8.5].map((y) => (
        <InkFlat key={y} d={ellipsePath(front.x, y, 0.8, 0.8)} paint={PALETTE.coal} />
      ))}
      {vCollarTrim(g, PALETTE.steel, 1.3)}
      <InkShape d={collar} paint={PALETTE.white} light={[-0.3, -0.3]} weight={INK.detail} />
      <InkShape d="M 14 90 L 24 90 L 21 86 L 18.5 88 L 16 86 Z" paint={PALETTE.white} light={[-0.4, -0.3]} weight={INK.detail} />
      <InkLine d="M 12 90 H 26" width={INK.medium} />
    </>
  )
}

/** Hawaiian shirt: sky blue with pink hibiscus and green leaves, a white camp collar. */
function HawaiianFill({ g }: FillProps) {
  const flowers: [number, number][] = [[9, 93], [24, 85], [35, 97], [65, 97], [77, 85], [91, 94]]
  return (
    <>
      {collarTrim(g, PALETTE.white)}
      {flowers.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <InkFlat d={ellipsePath(x + 3.5, y + 2, 2.6, 1.3)} paint={PALETTE.green} />
          <InkFlat d={starPath(x, y, 3.6, 2, 5)} paint={PALETTE.pink} />
          <InkFlat d={ellipsePath(x, y, 0.9, 0.9)} paint={PALETTE.gold} />
        </g>
      ))}
    </>
  )
}

/** Hockey jersey: red with white and blue hem stripes, a white collar and a star crest. */
function HockeyJerseyFill({ g }: FillProps) {
  return (
    <>
      {collarTrim(g, PALETTE.white)}
      {chestBand(g, 90, 93.5, PALETTE.white)}
      {chestBand(g, 93.5, 96, PALETTE.blue)}
      <InkFlat d={ellipsePath(18, 85, 3.6, 3.2)} paint={PALETTE.white} />
      <InkFlat d={starPath(18, 85.3, 2.6, 1.1)} paint={PALETTE.blue} />
    </>
  )
}

/** Lumberjack flannel: red buffalo check (dark stripes both ways, darker where they cross). */
function FlannelFill({ g }: FillProps) {
  const columns = Array.from({ length: 13 }, (_, i) => `M ${i * 8} 70 h 4 V ${g.bottomY} h -4 Z`).join(' ')
  const rows = Array.from({ length: 6 }, (_, i) => `M 0 ${72 + i * 5} H 100 v 2.5 H 0 Z`).join(' ')
  return (
    <>
      <path d={columns} fill={PALETTE.coal.base} fillOpacity={0.45} />
      <path d={rows} fill={PALETTE.coal.base} fillOpacity={0.45} />
      {collarTrim(g, PALETTE.red)}
    </>
  )
}

/** Pirate coat: brown with gold trim and two rows of gold buttons, a white ruffled cravat. */
function PirateCoatFill({ g }: FillProps) {
  const ruffle = `M ${g.apex.x - 5} ${g.apex.y + 0.5} q 1.25 2 2.5 0 q 1.25 2 2.5 0 q 1.25 2 2.5 0 q 1.25 2 2.5 0 L ${g.apex.x + 4} ${g.bottomY} L ${g.apex.x - 4} ${g.bottomY} Z`
  return (
    <>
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
    </>
  )
}

/** Wizard robe: purple with a gold collar, gold stars and a crescent moon. */
function WizardRobeFill({ g }: FillProps) {
  const stars: [number, number][] = [[10, 92], [22, 86], [30, 96], [70, 96], [88, 97]]
  return (
    <>
      {collarTrim(g, PALETTE.gold)}
      {stars.map(([x, y]) => (
        <InkFlat key={`${x}-${y}`} d={starPath(x, y, 2.3, 1)} paint={PALETTE.gold} />
      ))}
      <InkFlat d={`${ellipsePath(80, 88, 3.4, 3)} ${ellipsePath(81.6, 87, 2.8, 2.6)}`} fillRule="evenodd" paint={PALETTE.gold} />
    </>
  )
}

/** Striped scarf: wrapped round the neck over his own shirt, one end hanging down the front. */
function ScarfFill({ g }: FillProps) {
  const { leftNeck, rightNeck, closed } = g
  // The wrap: the closed neckline on top, a deeper curve beneath.
  const wrap = [
    closedNeckPath(g),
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
    </>
  )
}

/** Rudolph's nose on each knitted reindeer: a red glow that blinks, one reindeer after the other. */
function ReindeerNoseGlow({ g }: FillProps) {
  return (
    <>
      {SWEATER_REINDEER_X.map((x, i) => (
        <DressMove key={x} move="twinkle" pivot={[x, reindeerNoseY(g, x)]} delay={i * 1.3} small>
          <Glow cx={x} cy={reindeerNoseY(g, x)} rx={2.6} ry={2.3} color={PALETTE.red.base} opacity={0.45} />
        </DressMove>
      ))}
    </>
  )
}

/** The light-up sweater's garland: a gold rope sagging across the chest, under the collar and over the hem rib. */
const GARLAND = { from: { x: 2, y: 88 }, sag: { x: 50, y: 96 }, to: { x: 98, y: 88 } }
const garlandAt = (t: number) => {
  const { from: a, sag: c, to: b } = GARLAND
  const u = 1 - t
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }
}
/** Bulb colors along the garland (no green: they'd vanish on the green knit). */
const GARLAND_PAINTS = [PALETTE.red, PALETTE.gold, PALETTE.blue, PALETTE.magenta]
/** Bulbs hanging from the garland, left to right. */
const GARLAND_BULBS = [0.1, 0.23, 0.37, 0.5, 0.63, 0.77, 0.9].map((t, i) => ({ ...garlandAt(t), paint: GARLAND_PAINTS[i % GARLAND_PAINTS.length] }))
const SWEATER_CHASE_S = 2.1
/** How far a bulb's glass hangs below its socket on the garland. */
const BULB_DROP = 2.9

/** Light-up holiday sweater: green knit, red ribs, a gold garland strung with bulbs (they light in turn). */
function LightUpSweaterFill({ g }: FillProps) {
  const { from: a, sag: c, to: b } = GARLAND
  return (
    <>
      {hemRib(g, PALETTE.red)}
      <InkStroke d={`M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`} color={PALETTE.gold.base} width={1.6} />
      {GARLAND_BULBS.map(({ x, y, paint }) => (
        <g key={x}>
          <InkFlat d={`M ${x - 0.9} ${y} H ${x + 0.9} V ${y + 1.2} H ${x - 0.9} Z`} paint={PALETTE.coal} />
          <InkShape d={ellipsePath(x, y + BULB_DROP, 1.5, 2)} paint={paint} light={[-0.4, -0.4]} weight={INK.detail} />
        </g>
      ))}
      {collarTrim(g, PALETTE.red)}
    </>
  )
}

/** The light-up sweater's bulbs lighting in turn, left to right. */
function LightUpSweaterGlow() {
  return (
    <>
      {GARLAND_BULBS.map(({ x, y, paint }, i) => (
        <DressMove key={x} move="twinkle" delay={(i / GARLAND_BULBS.length) * SWEATER_CHASE_S} period={SWEATER_CHASE_S}>
          <Glow cx={x} cy={y + BULB_DROP} rx={3} ry={3.4} color={paint.base} opacity={0.4} />
        </DressMove>
      ))}
    </>
  )
}

/** The Nutcracker coat's two rows of gold buttons, at [x, y]. */
const COAT_BUTTONS = [44, 56].flatMap((x) => [87, 91].map((y) => [x, y]))

/** Nutcracker coat: a red soldier's coat, gold collar, fringed epaulettes, gold frogging and buttons, a black belt. */
function NutcrackerCoatFill({ g }: FillProps) {
  return (
    <>
      {[10, 90].map((x) => {
        const y = shoulderY(g, x) + 1.5
        return (
          <g key={x}>
            <InkLine d={[-5, -2.5, 0, 2.5, 5].map((dx) => `M ${x + dx} ${y + 1.5} v 3.5`).join(' ')} width={INK.detail} />
            <InkShape d={ellipsePath(x, y, 7, 2.8)} paint={PALETTE.gold} light={[-0.6, -0.5]} weight={INK.medium} />
          </g>
        )
      })}
      <InkStroke d="M 44 87 H 56 M 44 91 H 56" color={PALETTE.gold.base} width={1.3} />
      <InkFlat d={COAT_BUTTONS.map(([x, y]) => ellipsePath(x, y, 1.4, 1.4)).join(' ')} paint={PALETTE.gold} />
      {chestBand(g, 94.5, 98, PALETTE.coal)}
      <InkFlat d="M 47 94 H 53 V 98.5 H 47 Z" paint={PALETTE.gold} />
      {collarTrim(g, PALETTE.gold)}
    </>
  )
}

/** A glint on the Nutcracker coat's top-left button. */
function NutcrackerCoatGlint() {
  const [x, y] = COAT_BUTTONS[0]
  return (
    <DressMove move="glint" pivot={[x, y]} small>
      <Sparkle cx={x - 0.3} cy={y - 0.3} r={2} />
    </DressMove>
  )
}

/** The puffer's zipper pull: under the collar, at the zip's top. */
const pufferPull = (g: ShirtGeom) => {
  const front = neckFront(g)
  return { x: front.x, y: front.y + 4.5 }
}

/** Puffer ski jacket: orange, quilted in bands that follow the shoulders, a stand-up collar, zipped to the chin. */
function PufferJacketFill({ g }: FillProps) {
  const front = neckFront(g)
  const pull = pufferPull(g)
  const quilting = [7, 13, 19].map((offset) => `M ${alongShoulders(g, offset).join(' L ')}`).join(' ')
  return (
    <>
      <InkLine d={quilting} width={INK.detail} />
      <InkLine d={`M ${front.x} ${front.y} V ${g.bottomY}`} width={INK.medium} />
      <path
        d={Array.from({ length: 9 }, (_, i) => `M ${front.x - 0.9} ${front.y + 3 + i * 2} H ${front.x + 0.9}`).join(' ')}
        stroke={PALETTE.steel.shade}
        strokeWidth={0.6}
        fill="none"
      />
      <InkFlat d={`M ${pull.x - 1} ${pull.y - 2.5} H ${pull.x + 1} V ${pull.y} H ${pull.x - 1} Z`} paint={PALETTE.steel} />
      {collarTrim(g, PALETTE.coal, 1.6)}
    </>
  )
}

/** The lift ticket clipped to the puffer's zipper pull, swinging on its loop. */
function PufferLiftTicket({ g }: FillProps) {
  const { x, y } = pufferPull(g)
  return (
    <DressMove move="swing" pivot={[x, y]}>
      <InkLine d={`M ${x} ${y} L ${x + 1} ${y + 2.5}`} width={INK.detail} />
      <InkFlat d={`M ${x - 1.5} ${y + 2.5} H ${x + 4.5} V ${y + 7} H ${x - 1.5} Z`} paint={PALETTE.white} />
      <path d={`M ${x - 0.4} ${y + 3.6} v 2.4 M ${x + 0.6} ${y + 3.6} v 2.4 M ${x + 1.4} ${y + 3.6} v 2.4 M ${x + 2.6} ${y + 3.6} v 2.4`} stroke={INK.color} strokeWidth={0.5} />
    </DressMove>
  )
}

/** Each shirt: its body's paint, the details drawn over it, and any parts that move (outside the wobble). */
const SHIRT_FILL: Record<ShirtAccessoryId, { paint: Paint; Details: (props: FillProps) => ReactNode; Moving?: (props: FillProps) => ReactNode }> = {
  'santa-suit': { paint: PALETTE.red, Details: SantaSuitFill, Moving: SantaBuckleGlint },
  'elf-tunic': { paint: PALETTE.green, Details: ElfTunicFill, Moving: ElfTunicBells },
  'winter-sweater': { paint: PALETTE.blue, Details: UglySweaterFill },
  'reindeer-sweater': { paint: PALETTE.red, Details: ReindeerSweaterFill, Moving: ReindeerNoseGlow },
  tuxedo: { paint: PALETTE.coal, Details: TuxedoFill, Moving: TuxedoBowTie },
  hawaiian: { paint: PALETTE.sky, Details: HawaiianFill },
  'hockey-jersey': { paint: PALETTE.red, Details: HockeyJerseyFill },
  flannel: { paint: PALETTE.red, Details: FlannelFill },
  'pirate-coat': { paint: PALETTE.wood, Details: PirateCoatFill },
  'wizard-robe': { paint: PALETTE.magenta, Details: WizardRobeFill },
  scarf: { paint: PALETTE.blue, Details: ScarfFill },
  'light-up-sweater': { paint: PALETTE.green, Details: LightUpSweaterFill, Moving: LightUpSweaterGlow },
  'nutcracker-coat': { paint: PALETTE.red, Details: NutcrackerCoatFill, Moving: NutcrackerCoatGlint },
  'puffer-jacket': { paint: PALETTE.orange, Details: PufferJacketFill, Moving: PufferLiftTicket },
}

/** The body's light: the shirt is the biggest shape, so its offset is the widest. */
const BODY_LIGHT: [number, number] = [-2.5, -2]

/** Ink shirt fill inside the locked outline (card clips the overflow). */
export function WinterShirtArt({
  id,
  className = '',
  tile = false,
}: {
  id: ShirtAccessoryId
  className?: string
  /** A picker tile: crop to the collar and chest, keep proportions. */
  tile?: boolean
}) {
  const g = shirtGeom(necklineOf(id))
  const body = shirtBodyPath(g)
  const { paint, Details, Moving } = SHIRT_FILL[id]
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
        <InkLayers moving={Moving && <Moving g={g} />}>
          <InkShape d={body} paint={paint} light={BODY_LIGHT} />
          <Details g={g} />
        </InkLayers>
      </g>
    </svg>
  )
}
