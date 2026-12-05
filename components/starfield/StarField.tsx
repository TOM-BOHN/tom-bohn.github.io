import { STAR_COUNT } from './starCount'

/**
 * Dark-theme star field: one empty <i> per star (STAR_COUNT, generated with
 * the layers by `npm run stars`). Each star's position, size, tone and
 * twinkle cycle come from app/starfield-layers.css (generated, selected by
 * position) and the look from app/starfield.css. Hidden outside dark.
 */
export function StarField() {
  return (
    <div className="stars-bg" aria-hidden="true">
      {Array.from({ length: STAR_COUNT }, (_, index) => (
        <i key={index} />
      ))}
    </div>
  )
}
