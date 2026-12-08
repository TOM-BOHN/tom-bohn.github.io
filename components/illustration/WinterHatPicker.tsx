'use client'

import { WinterHatTileArt } from '@/components/illustration/WinterHats'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { WINTER_HATS, type WinterHatId } from '@/lib/winterHatModel'

/**
 * Vertical (desktop) / horizontal (phone) tile picker for the bio winter hat.
 * Only mounted while Winter Disco is on. Mutually exclusive `aria-pressed`
 * buttons with accessible labels (same tab-stop pattern as SegmentedControl).
 */
export function WinterHatPicker({
  value,
  onChange,
}: {
  value: WinterHatId
  onChange: (next: WinterHatId) => void
}) {
  return (
    <div role="group" aria-label="Winter hat for the photo" className="winter-hat-picker">
      {WINTER_HATS.map(({ id, label, short }) => {
        const pressed = value === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={pressed}
            aria-label={label}
            title={label}
            onClick={() => onChange(id)}
            className={`winter-hat-tile ${focusRingClass} ${pressed ? 'winter-hat-tile-on' : ''}`}
          >
            <WinterHatTileArt id={id} className="winter-hat-icon" />
            <span className="winter-hat-tile-label">{short}</span>
          </button>
        )
      })}
    </div>
  )
}
