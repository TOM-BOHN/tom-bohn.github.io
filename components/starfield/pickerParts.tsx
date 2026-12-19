import type { ReactNode } from 'react'

/** One stop on a dress-up row: a tile with its drawing and short name. */
export interface PickerStop<T extends string> {
  id: T
  label: string
  short: string
}

/**
 * A dress-up row (one choice, None first): tiles that wrap on desktop
 * (PhotoTilePicker), a dial on phones and tablets (PhotoDialPicker).
 */
export interface PickerProps<T extends string> {
  /** The row's name, a small caption beside its tiles. */
  label: string
  /** How the row works, read after its name. */
  hint: string
  stops: readonly PickerStop<T>[]
  /** The stop picked now. */
  value: T
  onPick: (id: T) => void
  /** A stop that only shows where the row rests (the outfit row's Custom): it can't be picked. */
  restOnly?: T
  /** The tile's drawing, given the icon class. */
  art: (id: T, className: string) => ReactNode
}

/** Below this width each row is a dial (PhotoDialPicker), as laid out in app/winter-hat.css. */
export const DIAL_QUERY = '(max-width: 1023px)'

/** Sent (bubbling) from a row when the visitor picks, so the DJ stand can fold out of the way. */
export const PHOTO_PICK_EVENT = 'photo-pick'

/** The visitor picked a stop: wear it, unless it's picked already or can't be (Custom), and say so from `from`. */
export function pickStop<T extends string>({ value, restOnly, onPick }: PickerProps<T>, id: T, from: Element) {
  if (id === restOnly || id === value) return
  onPick(id)
  from.dispatchEvent(new Event(PHOTO_PICK_EVENT, { bubbles: true }))
}

/**
 * A stop's radio attributes: checked while picked, disabled if it can't be picked, the row's
 * one Tab stop, and named by the word on the tile, then its full label (so voice control
 * finds it by the word on screen).
 */
export function stopRadio<T extends string>(stop: PickerStop<T>, { value, restOnly }: PickerProps<T>, tabStop: T) {
  return {
    role: 'radio',
    'aria-checked': stop.id === value,
    'aria-disabled': stop.id === restOnly || undefined,
    'aria-label': stop.label === stop.short ? undefined : `${stop.short}: ${stop.label}`,
    tabIndex: stop.id === tabStop ? 0 : -1,
  } as const
}

/** What a tile shows: its drawing over its short name. */
export function TileFace<T extends string>({ stop, art }: { stop: PickerStop<T>; art: PickerProps<T>['art'] }) {
  return (
    <>
      {art(stop.id, 'photo-tile-icon')}
      <span className="photo-tile-label">{stop.short}</span>
    </>
  )
}
