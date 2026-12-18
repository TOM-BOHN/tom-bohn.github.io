'use client'

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { useMediaQuery } from '@/lib/useMediaQuery'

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

/** Where rows fold behind a More tile; below it they swipe. Matches the breakpoint in app/winter-hat.css. */
const PICKER_FOLD_QUERY = '(min-width: 1024px)'

/** The tile focused last in a row: one of its items, or its More / Less tile. */
type FocusedTile<T> = { item: T } | { more: true }

/** The key that moves focus along a row, and where to: a step back or on, or an end. */
const ROVING_KEYS: Readonly<Record<string, (index: number, last: number) => number>> = {
  ArrowLeft: (i) => i - 1,
  ArrowUp: (i) => i - 1,
  ArrowRight: (i) => i + 1,
  ArrowDown: (i) => i + 1,
  Home: () => 0,
  End: (_, last) => last,
}

/**
 * Arrow keys, Home and End move focus between a row's visible tiles (the folded
 * ones are hidden on desktop), so a row is one Tab stop (roving tabindex).
 */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const step = ROVING_KEYS[event.key]
  if (!step) return
  const tiles = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('.photo-tile')].filter(
    (tile) => tile.getClientRects().length > 0,
  )
  const tile = (event.target as Element).closest<HTMLButtonElement>('.photo-tile')
  const index = tile ? tiles.indexOf(tile) : -1
  if (index < 0) return
  event.preventDefault()
  tiles[Math.max(0, Math.min(tiles.length - 1, step(index, tiles.length - 1)))].focus()
}

/**
 * A captioned column (desktop) / row (phone) of picture tiles for the bio
 * photo: the quick outfits beside it and the part rows under it. Each tile is an `aria-pressed`
 * button named by its visible short label, then its full label (so voice
 * control finds it by the word on screen); `pressed` and `onPick` decide whether the
 * group acts as one choice (hats) or as toggles (accessories). With
 * `foldAt`, a longer list shows that many tiles on desktop, the last a More
 * tile that opens the rest (and Less closes them). Below 1024px every tile
 * sits in one row you swipe left and right instead (app/winter-hat.css).
 * Each row is a toolbar and one Tab stop (its lit tile, else its first); arrow keys,
 * Home and End move between its tiles.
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
  // The tile focused last (arrows or a click): the row's Tab stop, so Tab leaves the row from there.
  const [focused, setFocused] = useState<FocusedTile<T> | null>(null)
  const captionId = useId()
  const hintId = useId()
  const folds = foldAt != null && items.length > foldAt
  // The desktop list while folded; the rest carry `photo-tile-extra` and hide until More.
  const folded = folds && !open ? foldedItems(items, foldAt, pressed) : items
  const hiddenCount = items.length - folded.length
  // What's on screen: the folded list on desktop; every tile in the swipe row below it (no More tile).
  const desktop = useMediaQuery(PICKER_FOLD_QUERY, true)
  const shown = desktop ? folded : items
  const moreLabel = open ? `show fewer ${noun}` : `show all ${items.length} ${noun}`
  const strip = useRef<HTMLDivElement>(null)
  // A pick made elsewhere (a quick outfit, a Share link) may sit off-screen in the swipe row.
  const picks = items.filter((item) => pressed(item.id)).map((item) => item.id).join()
  useEffect(() => {
    if (strip.current) revealPick(strip.current)
  }, [picks])
  // The row's Tab stop: the tile focused last while it's still shown, else the lit tile (always
  // among the shown ones, see foldedItems), else the first. The More tile shows on a folding row on desktop.
  const focusedShown =
    focused && ('more' in focused ? folds && desktop : shown.some((item) => item.id === focused.item)) ? focused : null
  const tabStop: FocusedTile<T> = focusedShown ?? { item: (shown.find((item) => pressed(item.id)) ?? shown[0]).id }
  const cols = foldAt != null ? ({ '--picker-cols': foldAt } as CSSProperties) : undefined

  return (
    <div role="toolbar" aria-labelledby={captionId} aria-describedby={hintId} className="photo-picker" style={cols}>
      <span id={captionId} className="photo-picker-caption">
        {label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      {/* data-keep-clear: the floating Back to top steps aside rather than cover the tiles. */}
      <div ref={strip} className="photo-picker-tiles" onKeyDown={moveFocus} data-keep-clear>
        {/* Every tile, in list order: the folded ones (`photo-tile-extra`) hide on desktop
            until More, and show in the swipe row on phones and tablets, which has no More tile. */}
        {items.map((item) => {
          const { id, label: name, short } = item
          const on = pressed(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              tabIndex={'item' in tabStop && tabStop.item === id ? 0 : -1}
              onFocus={() => setFocused({ item: id })}
              title={name}
              onClick={() => onPick(id)}
              className={`photo-tile ${focusRingClass} ${on ? 'photo-tile-on' : ''} ${folded.includes(item) ? '' : 'photo-tile-extra'}`}
              aria-label={name === short ? undefined : `${short}: ${name}`}
            >
              {art(id, 'photo-tile-icon')}
              <span className="photo-tile-label">{short}</span>
            </button>
          )
        })}
        {folds && (
          <button
            type="button"
            aria-expanded={open}
            tabIndex={'more' in tabStop ? 0 : -1}
            onFocus={() => setFocused({ more: true })}
            title={moreLabel}
            aria-label={`${open ? 'Less' : 'More'}: ${moreLabel}`}
            onClick={() => {
              // The Tab stop follows the click (Safari doesn't focus a clicked button).
              setFocused({ more: true })
              setOpen(!open)
            }}
            className={`photo-tile photo-tile-more ${focusRingClass}`}
          >
            <span className="photo-tile-icon photo-tile-count" aria-hidden="true">
              {open ? '−' : `+${hiddenCount}`}
            </span>
            <span className="photo-tile-label">{open ? 'Less' : 'More'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
