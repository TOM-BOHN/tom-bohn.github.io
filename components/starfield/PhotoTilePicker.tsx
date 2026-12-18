'use client'

import type { ReactNode } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'

/**
 * A column (desktop) / row (phone) of picture tiles beside the bio photo:
 * the winter hats and the accessories. Each tile is an `aria-pressed` button
 * with an accessible label; `pressed` and `onPick` decide whether the group
 * acts as one choice (hats) or as toggles (accessories).
 */
export function PhotoTilePicker<T extends string>({
  label,
  items,
  pressed,
  onPick,
  art,
}: {
  /** The group's accessible name. */
  label: string
  items: readonly { id: T; label: string; short: string }[]
  pressed: (id: T) => boolean
  onPick: (id: T) => void
  /** The tile's drawing, given the icon class. */
  art: (id: T, className: string) => ReactNode
}) {
  return (
    <div role="group" aria-label={label} className="photo-picker">
      {items.map(({ id, label: name, short }) => {
        const on = pressed(id)
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            aria-label={name}
            title={name}
            onClick={() => onPick(id)}
            className={`photo-tile ${focusRingClass} ${on ? 'photo-tile-on' : ''}`}
          >
            {art(id, 'photo-tile-icon')}
            <span className="photo-tile-label">{short}</span>
          </button>
        )
      })}
    </div>
  )
}
