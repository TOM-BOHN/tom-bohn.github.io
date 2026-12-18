/**
 * Bio-picture shirts (Winter Disco): the shirt drawings, which neckline each
 * one uses, and the shared outline they fill. The outline is traced on the
 * photo's face grid and saved with the face landmarks in `data/face.json`
 * (`shirt`), in % of the photo card (x across, y down). Drawings live in
 * `components/illustration/WinterShirts.tsx`. Client-safe (no React, no
 * DOM); `npm run photo:grid` draws the same outline from here. How to trace
 * it and draw a new shirt: `.cursor/skills/photo-face-fit/SKILL.md`, "Shirts".
 */

import face from '@/data/face.json'

/** The shirt drawings. */
export type WinterShirtStyle =
  | 'santa'
  | 'elf'
  | 'winter'
  | 'reindeer'
  | 'tuxedo'
  | 'hawaiian'
  | 'hockey'
  | 'flannel'
  | 'pirate'
  | 'wizard'
  | 'scarf'

/**
 * The two shirt templates: an open `v` that leaves his own collar showing,
 * or `closed`, one curve just under the chin, for crew necks, a shirt
 * buttoned to the neck or anything that wraps the neck.
 */
export type ShirtNeckline = 'v' | 'closed'

/** Each shirt's template. A new shirt must pick one. */
export const SHIRT_NECKLINE: Record<WinterShirtStyle, ShirtNeckline> = {
  santa: 'v',
  elf: 'v',
  winter: 'closed',
  reindeer: 'closed',
  tuxedo: 'closed',
  hawaiian: 'v',
  hockey: 'closed',
  flannel: 'v',
  pirate: 'v',
  wizard: 'v',
  scarf: 'closed',
}

/**
 * The outline traced on the photo: each shoulder from the card's edge to his
 * collar point, the open V's three points, and the control point that bends
 * the closed neckline under the chin.
 */
export const WINTER_SHIRT_OUTLINE = face.shirt

/** The outline's points for one neckline: what the body path, trims and motifs are drawn from. */
export function shirtGeom(neckline: ShirtNeckline) {
  const o = WINTER_SHIRT_OUTLINE
  return {
    /** The hem: the card's bottom edge. */
    bottomY: 100,
    leftEdge: o.leftShoulder.edge,
    leftNeck: o.leftShoulder.neck,
    rightNeck: o.rightShoulder.neck,
    rightEdge: o.rightShoulder.edge,
    vLeft: o.v.left,
    apex: o.v.apex,
    vRight: o.v.right,
    /** Control point of the closed neckline's curve. */
    closed: o.closed,
    neckline,
  }
}

export type ShirtGeom = ReturnType<typeof shirtGeom>

/** The shirt's body: shoulders, then the neckline, down to the card's bottom edge. */
export function shirtBodyPath(g: ShirtGeom): string {
  const { leftEdge: le, leftNeck: ln, rightNeck: rn, rightEdge: re, bottomY } = g
  const neck =
    g.neckline === 'closed'
      ? [`Q ${g.closed.x} ${g.closed.y} ${rn.x} ${rn.y}`]
      : [`L ${g.vLeft.x} ${g.vLeft.y}`, `L ${g.apex.x} ${g.apex.y}`, `L ${g.vRight.x} ${g.vRight.y}`, `L ${rn.x} ${rn.y}`]
  return [
    `M 0 ${bottomY}`,
    `L ${le.x} ${le.y}`,
    `Q 12 ${(le.y + ln.y) / 2} ${ln.x} ${ln.y}`,
    ...neck,
    `Q 88 ${(rn.y + re.y) / 2} ${re.x} ${re.y}`,
    `L 100 ${bottomY}`,
    'Z',
  ].join(' ')
}

/** The middle of the neckline: where a centered motif, tie or button line starts. */
export function neckFront(g: ShirtGeom) {
  if (g.neckline === 'v') return g.apex
  const { leftNeck: l, closed: c, rightNeck: r } = g
  return { x: (l.x + r.x) / 4 + c.x / 2, y: (l.y + r.y) / 4 + c.y / 2 }
}

/** The shoulder line's height at `x`: straight from each card edge to its collar point, and across the neck. */
export function shoulderY(g: ShirtGeom, x: number): number {
  const points = [g.leftEdge, g.leftNeck, g.rightNeck, g.rightEdge]
  const i = Math.max(1, points.findIndex((p) => p.x >= x))
  const [a, b] = [points[i - 1], points[i]]
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x)
}
