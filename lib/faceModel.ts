/**
 * The face on the profile photo, and how the bio-picture drawings fit it.
 * Client-safe (no React, no DOM). Process: .cursor/skills/photo-face-fit/SKILL.md.
 *
 * Every accessory is drawn and placed against REFERENCE_FACE, the face it was
 * tuned on. `data/face.json` holds the landmarks measured on the current
 * photo. FACE_FIT maps one onto the other (a scale and a shift on each axis,
 * set by the eyes, the face's width and the chin), so a new photo needs new
 * measurements, not new drawings.
 */

import face from '@/data/face.json'

export interface FacePoint {
  x: number
  y: number
}

export interface FaceLandmarks {
  headTop: FacePoint
  brows: { y: number }
  eyes: { left: FacePoint; right: FacePoint }
  /** The face's outer edge at eye level (where a sideburn or a temple sits). */
  faceEdge: { left: FacePoint; right: FacePoint }
  ears: { left: FacePoint; right: FacePoint }
  noseBottom: FacePoint
  upperLip: FacePoint
  mouth: { left: FacePoint; right: FacePoint }
  chin: FacePoint
}

/** The face the drawings were tuned on (profile.jpg, December 2026). Change only with the drawings. */
export const REFERENCE_FACE: FaceLandmarks = {
  headTop: { x: 48, y: 4 },
  brows: { y: 36 },
  eyes: { left: { x: 35.9, y: 41.5 }, right: { x: 60.2, y: 41.5 } },
  faceEdge: { left: { x: 23.4, y: 45 }, right: { x: 74.7, y: 45 } },
  ears: { left: { x: 21, y: 50 }, right: { x: 77, y: 50 } },
  noseBottom: { x: 47.7, y: 57 },
  upperLip: { x: 47.7, y: 59.5 },
  mouth: { left: { x: 35, y: 61.7 }, right: { x: 61, y: 61 } },
  chin: { x: 48.5, y: 80.5 },
}

/** The landmarks measured on the current photo. */
export const PHOTO_FACE: FaceLandmarks = face.landmarks

/** `x' = sx * x + dx`, `y' = sy * y + dy`, in % of the card. */
export interface FaceFit {
  sx: number
  sy: number
  dx: number
  dy: number
}

export const eyeMid = (f: FaceLandmarks): FacePoint => ({
  x: (f.eyes.left.x + f.eyes.right.x) / 2,
  y: (f.eyes.left.y + f.eyes.right.y) / 2,
})

/** Map `from` onto `to`: width from the face's edges, height from the eyes to the chin, anchored on the eyes. */
export function faceFit(from: FaceLandmarks, to: FaceLandmarks): FaceFit {
  const a = eyeMid(from)
  const b = eyeMid(to)
  const sx = (to.faceEdge.right.x - to.faceEdge.left.x) / (from.faceEdge.right.x - from.faceEdge.left.x)
  const sy = (to.chin.y - b.y) / (from.chin.y - a.y)
  return { sx, sy, dx: b.x - sx * a.x, dy: b.y - sy * a.y }
}

/** Reference face → this photo. Identity while they match. */
export const FACE_FIT = faceFit(REFERENCE_FACE, PHOTO_FACE)

/** A point placed on the reference face, moved onto the photo's face. */
export const fitPoint = (p: FacePoint, fit: FaceFit = FACE_FIT): FacePoint => ({
  x: fit.sx * p.x + fit.dx,
  y: fit.sy * p.y + fit.dy,
})

/** Card space: units are % across, and the card's aspect × % down (1.2 for 320 × 384). */
const CARD_UNITS_PER_PERCENT_Y = face.card.height / face.card.width

/** The viewBox of a drawing traced on the whole card (`0 0 100 120`). */
export const CARD_VIEWBOX = `0 0 100 ${100 * CARD_UNITS_PER_PERCENT_Y}`

/** The SVG transform for a drawing traced in card space, so it moves with the face too. */
export const fitCardTransform = (fit: FaceFit = FACE_FIT) =>
  `matrix(${fit.sx} 0 0 ${fit.sy} ${fit.dx} ${fit.dy * CARD_UNITS_PER_PERCENT_Y})`
