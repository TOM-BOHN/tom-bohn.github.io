import { InkLayers } from '@/components/illustration/ink'
import { BEARD_ART } from '@/components/illustration/face/beards'
import { EYEWEAR_ART } from '@/components/illustration/face/eyewear'
import { HAT_FACE_ART } from '@/components/illustration/face/hatParts'
import type { FaceDrawing } from '@/components/illustration/face/shared'
import { CARD_VIEWBOX, fitCardTransform } from '@/lib/faceModel'
import { FACE_ART_PLACEMENT, type FaceArtId } from '@/lib/photoAccessoryModel'

/*
 * Drawings traced on the face for the bio picture (Winter Disco): the beards
 * and eyewear rows, and the face parts of hats (elf ears, earmuffs), in the
 * site's ink style (components/illustration/ink.tsx). One wobble filter per
 * drawing. Spec: docs/specs/disco-seasons.md; fitting them to a photo:
 * .cursor/skills/photo-face-fit/SKILL.md.
 *
 * Most viewBoxes are centered on their anchor (the eye line's middle, or
 * under the nose; the monocle on the left eye), which FACE_ART_PLACEMENT places on the reference face.
 * Card-space drawings (`fill` in FACE_ART_PLACEMENT) are traced on the whole
 * card (CARD_VIEWBOX) instead and carry no viewBox of their own.
 * Lens tints and glints are see-through glass: they sit outside the wobble
 * filter, under the inked frames. Moving parts (lit bulbs, a falling drop)
 * sit outside it too, over the ink (components/illustration/DressMove.tsx).
 */

/** Every face drawing, from the beard, eyewear and hat-part files in components/illustration/face/. */
const FACE_ART: Record<FaceArtId, FaceDrawing> = { ...BEARD_ART, ...EYEWEAR_ART, ...HAT_FACE_ART }

/**
 * A face drawing as an ink SVG: on the photo (`overflow` visible, so the
 * monocle's chain can hang past its box) or in a picker tile (clipped).
 * On the photo, a card-space drawing fills its card-sized box exactly and
 * moves with the face (FACE_FIT).
 */
export function FaceArt({ id, className = '', tile = false }: { id: FaceArtId; className?: string; tile?: boolean }) {
  const { viewBox = CARD_VIEWBOX, tileViewBox, Glass, Ink, Moving, move } = FACE_ART[id]
  const onCard = !tile && 'fill' in FACE_ART_PLACEMENT[id]
  return (
    <svg
      viewBox={tile ? (tileViewBox ?? viewBox) : viewBox}
      preserveAspectRatio={onCard ? 'none' : undefined}
      className={className}
      aria-hidden="true"
      focusable="false"
      overflow={tile ? 'hidden' : 'visible'}
    >
      <g transform={onCard ? fitCardTransform() : undefined}>
        <Glass />
        <InkLayers moving={Moving && <Moving />} move={move}>
          <Ink />
        </InkLayers>
      </g>
    </svg>
  )
}
