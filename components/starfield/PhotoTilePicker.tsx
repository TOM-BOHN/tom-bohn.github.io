'use client'

import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'

interface PickerItem<T extends string> {
  id: T
  label: string
  short: string
}

/**
 * The tiles a folded row shows: the first `count - 1` (the last slot is the
 * More tile), with a pressed tile from further along swapped in at the end so
 * the current pick is never hidden.
 */
function foldedItems<T extends string>(items: readonly PickerItem<T>[], count: number, pressed: (id: T) => boolean) {
  const shown = items.slice(0, count - 1)
  const hiddenPick = items.slice(count - 1).find((item) => pressed(item.id))
  return hiddenPick && !shown.some((item) => pressed(item.id)) ? [...shown.slice(0, -1), hiddenPick] : shown
}

/**
 * A captioned column (desktop) / row (phone) of picture tiles for the bio
 * photo: the quick outfits beside it and the part rows under it. Each tile is an `aria-pressed`
 * button named by its visible short label, then its full label (so voice
 * control finds it by the word on screen); `pressed` and `onPick` decide whether the
 * group acts as one choice (hats) or as toggles (accessories). With
 * `foldAt`, a longer list shows that many tiles, the last a More tile that
 * opens the rest (and Less closes them).
 */
export function PhotoTilePicker<T extends string>({
  label,
  items,
  pressed,
  onPick,
  art,
  foldAt,
  noun = 'choices',
  hint = 'Pick one; pick it again to take it off.',
}: {
  /** The group's name, shown as a small caption above the tiles. */
  label: string
  items: readonly PickerItem<T>[]
  pressed: (id: T) => boolean
  onPick: (id: T) => void
  /** The tile's drawing, given the icon class. */
  art: (id: T, className: string) => ReactNode
  /** Tiles shown while folded, More tile included; omit to show every tile. */
  foldAt?: number
  /** What the tiles are, for the More tile's label ("Show all 9 beards"). */
  noun?: string
  /** How the group works, read after its name: every row holds one pick. */
  hint?: string
}) {
  const [open, setOpen] = useState(false)
  const captionId = useId()
  const hintId = useId()
  const folds = foldAt != null && items.length > foldAt
  const shown = folds && !open ? foldedItems(items, foldAt, pressed) : items
  const hiddenCount = items.length - shown.length
  const moreLabel = open ? `show fewer ${noun}` : `show all ${items.length} ${noun}`
  const cols = foldAt != null ? ({ '--picker-cols': foldAt } as CSSProperties) : undefined

  return (
    <div role="group" aria-labelledby={captionId} aria-describedby={hintId} className="photo-picker" style={cols}>
      <span id={captionId} className="photo-picker-caption">
        {label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      {shown.map(({ id, label: name, short }) => {
        const on = pressed(id)
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            title={name}
            onClick={() => onPick(id)}
            className={`photo-tile ${focusRingClass} ${on ? 'photo-tile-on' : ''}`}
          >
            {art(id, 'photo-tile-icon')}
            <span className="photo-tile-label">{short}</span>
            {name !== short && <span className="sr-only">: {name}</span>}
          </button>
        )
      })}
      {folds && (
        <button
          type="button"
          aria-expanded={open}
          title={moreLabel}
          onClick={() => setOpen(!open)}
          className={`photo-tile photo-tile-more ${focusRingClass}`}
        >
          <span className="photo-tile-icon photo-tile-count" aria-hidden="true">
            {open ? '−' : `+${hiddenCount}`}
          </span>
          <span className="photo-tile-label">{open ? 'Less' : 'More'}</span>
          <span className="sr-only">: {moreLabel}</span>
        </button>
      )}
    </div>
  )
}
