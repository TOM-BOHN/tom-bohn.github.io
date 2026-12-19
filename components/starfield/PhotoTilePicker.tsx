'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'

interface PickerItem<T extends string> {
  id: T
  label: string
  short: string
}

/**
 * Brings a swipe strip's lit tile into view when it's off-screen or under the end fade,
 * leading the row (a snap point, so scroll snap doesn't pull it back); a strip that fits is left alone.
 */
function revealPick(strip: HTMLElement) {
  const tile = strip.querySelector<HTMLElement>('.photo-tile-on')
  if (!tile || strip.scrollWidth <= strip.clientWidth) return
  const style = getComputedStyle(strip)
  const start = tile.offsetLeft - parseFloat(style.paddingLeft)
  const end = tile.offsetLeft + tile.offsetWidth + parseFloat(style.paddingRight) - strip.clientWidth
  if (start < strip.scrollLeft || end > strip.scrollLeft) strip.scrollLeft = start
}

/** The key that moves focus along a row, and where to: a step back or on, or an end. */
const ROVING_KEYS: Readonly<Record<string, (index: number, last: number) => number>> = {
  ArrowLeft: (i) => i - 1,
  ArrowUp: (i) => i - 1,
  ArrowRight: (i) => i + 1,
  ArrowDown: (i) => i + 1,
  Home: () => 0,
  End: (_, last) => last,
}

/** Arrow keys, Home and End move focus between a row's tiles, so a row is one Tab stop (roving tabindex). */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const step = ROVING_KEYS[event.key]
  if (!step) return
  const tiles = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('.photo-tile')]
  const tile = (event.target as Element).closest<HTMLButtonElement>('.photo-tile')
  const index = tile ? tiles.indexOf(tile) : -1
  if (index < 0) return
  event.preventDefault()
  tiles[Math.max(0, Math.min(tiles.length - 1, step(index, tiles.length - 1)))].focus()
}

/**
 * A captioned row of picture tiles for the bio photo, in the dress-up panel (PhotoDressPickers).
 * Each tile is an `aria-pressed` button named by its visible short label, then its full label
 * (so voice control finds it by the word on screen); `pressed` and `onPick` decide whether the
 * group acts as one choice (hats) or as toggles (accessories). Every tile shows: rows wrap on
 * desktop and tablets, and on phones each is one strip you swipe left and right
 * (app/winter-hat.css). Each row is a toolbar and one Tab stop (the tile focused last, else its
 * lit tile, else its first); arrow keys, Home and End move between its tiles.
 */
export function PhotoTilePicker<T extends string>({
  label,
  items,
  pressed,
  onPick,
  art,
  hint = 'Pick one; pick it again to take it off.',
}: {
  /** The group's name, shown as a small caption above the tiles. */
  label: string
  items: readonly PickerItem<T>[]
  pressed: (id: T) => boolean
  onPick: (id: T) => void
  /** The tile's drawing, given the icon class. */
  art: (id: T, className: string) => ReactNode
  /** How the group works, read after its name: every row holds one pick. */
  hint?: string
}) {
  // The tile focused last (arrows or a click): the row's Tab stop, so Tab leaves the row from there.
  const [focused, setFocused] = useState<T | null>(null)
  const captionId = useId()
  const hintId = useId()
  const strip = useRef<HTMLDivElement>(null)
  // A pick made elsewhere (a quick outfit, a Share link) may sit off-screen in the swipe row.
  const picks = items.filter((item) => pressed(item.id)).map((item) => item.id).join()
  useEffect(() => {
    if (strip.current) revealPick(strip.current)
  }, [picks])
  const tabStop = focused ?? (items.find((item) => pressed(item.id)) ?? items[0]).id

  return (
    <div role="toolbar" aria-labelledby={captionId} aria-describedby={hintId} className="photo-picker">
      <span id={captionId} className="photo-picker-caption">
        {label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      {/* data-keep-clear: the floating Back to top steps aside rather than cover the tiles. */}
      <div ref={strip} className="photo-picker-tiles" onKeyDown={moveFocus} data-keep-clear>
        {items.map(({ id, label: name, short }) => {
          const on = pressed(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              tabIndex={tabStop === id ? 0 : -1}
              onFocus={() => setFocused(id)}
              title={name}
              onClick={() => onPick(id)}
              className={`photo-tile ${focusRingClass} ${on ? 'photo-tile-on' : ''}`}
              aria-label={name === short ? undefined : `${short}: ${name}`}
            >
              {art(id, 'photo-tile-icon')}
              <span className="photo-tile-label">{short}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
