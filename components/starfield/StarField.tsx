import starfield from '@/data/starfield.json'

/**
 * Dark-theme star field: one element per layer in data/starfield.json. The
 * Nth layer's stars come from app/starfield-layers.css (generated, selected
 * by position) and its look from app/starfield.css. Hidden outside dark.
 */
export function StarField() {
  return (
    <div className="stars-bg" aria-hidden="true">
      {starfield.layers.map((_, index) => (
        <div key={index} className="star-layer" />
      ))}
    </div>
  )
}
