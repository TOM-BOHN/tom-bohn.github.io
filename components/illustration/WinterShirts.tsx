import { INK, INK_WOBBLE } from '@/components/illustration/ink'
import { WINTER_SHIRT_OUTLINE, type WornWinterHatId } from '@/lib/winterHatModel'

/*
 * Shirt outline template for Winter Disco bio hats. Traced from the photo's
 * shoulder line + open-collar V; fill/content comes after the outline is
 * locked. Spec: docs/specs/star-controls.md §6e.
 *
 * viewBox 0–100 maps to the photo card (preserveAspectRatio none) so outline
 * % coordinates land on the real shirt. Card clips sides/bottom. Pixel
 * nudges: nudgeYPx via CSS translate on the overlay; vDepthPx converted
 * through the card height into viewBox %.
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

  // Closed silhouette: bottom-left → left shoulder → V → right shoulder → bottom-right.
  return [
    `M 0 ${bottomY}`,
    `L ${ls.edge.x} ${y(ls.edge.y)}`,
    // Left shoulder curve into the neck join.
    `Q 12 ${y((ls.edge.y + ls.neck.y) / 2)} ${ls.neck.x} ${y(ls.neck.y)}`,
    // Down the left side of the V.
    `L ${vn.left.x} ${y(vn.left.y, vPct * 0.35)}`,
    `L ${vn.apex.x} ${y(vn.apex.y, vPct)}`,
    // Up the right side of the V.
    `L ${vn.right.x} ${y(vn.right.y, vPct * 0.35)}`,
    `L ${rs.neck.x} ${y(rs.neck.y)}`,
    // Right shoulder out to the frame.
    `Q 88 ${y((rs.neck.y + rs.edge.y) / 2)} ${rs.edge.x} ${y(rs.edge.y)}`,
    `L 100 ${bottomY}`,
    `Z`,
  ].join(' ')
}

/**
 * Outline-only shirt template (same for every hat until content is drawn).
 * White understroke keeps the ink readable on the blue shirt.
 */
export function WinterShirtArt({
  id: _id,
  className = '',
  cardHeightPx = 384,
}: {
  id: WornWinterHatId
  className?: string
  cardHeightPx?: number
}) {
  const d = winterShirtOutlinePath(WINTER_SHIRT_OUTLINE, cardHeightPx)
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <g filter={INK_WOBBLE}>
        <path
          d={d}
          fill="none"
          stroke={INK.glint}
          strokeWidth={3.2}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={0.9}
        />
        <path
          d={d}
          fill="none"
          stroke={INK.color}
          strokeWidth={INK.outline}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
