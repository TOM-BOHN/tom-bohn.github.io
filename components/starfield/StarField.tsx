import starfield from '@/data/starfield.json'

/** One element per star: as many as the largest screen shows (data/starfield.json viewports). */
const STAR_COUNT = Math.max(...starfield.viewports.map((viewport) => viewport.stars))

/**
 * Dark-theme star field: one empty <i> per star. Each star's position,
 * size, tone and twinkle cycle come from app/starfield-layers.css (generated,
 * selected by position) and the look from app/starfield.css. Hidden outside
 * dark.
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
