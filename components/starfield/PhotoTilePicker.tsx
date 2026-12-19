'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { keyedStop } from '@/lib/pickerModel'
import { TileFace, pickStop, stopRadio, type PickerProps } from './pickerParts'

/**
 * A dress-up row on desktop: a caption beside its tiles, every tile showing, wrapping when
 * the panel runs out of room (app/winter-hat.css). One choice: a radio group whose first
 * stop is None, so picking None takes the part off. One Tab stop (the tile focused last,
 * else the picked one); arrow keys pick the next tile, wrapping around, and Home and End
 * the ends. A `restOnly` stop (Custom) lights up but can't be picked. Phones and tablets
 * get PhotoDialPicker instead.
 */
export function PhotoTilePicker<T extends string>(props: PickerProps<T>) {
  const { label, hint, stops, value, restOnly, art } = props
  // The tile focused last (arrows or a click): the row's Tab stop, so Tab leaves the row from there.
  const [focused, setFocused] = useState<T | null>(null)
  const captionId = useId()
  const hintId = useId()
  const tabStop = focused ?? value
  const skip = stops.findIndex((stop) => stop.id === restOnly)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const tiles = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
    const index = tiles.indexOf(event.target as HTMLButtonElement)
    const next = index < 0 ? null : keyedStop(event.key, index, stops.length, skip)
    if (next === null) return
    event.preventDefault()
    tiles[next].focus()
    pickStop(props, stops[next].id, tiles[next])
  }

  return (
    <div role="radiogroup" aria-labelledby={captionId} aria-describedby={hintId} className="photo-picker">
      <span id={captionId} className="photo-picker-caption">
        {label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      <div className="photo-picker-tiles" onKeyDown={onKeyDown}>
        {stops.map((stop) => {
          const on = stop.id === value
          return (
            <button
              key={stop.id}
              type="button"
              {...stopRadio(stop, props, tabStop)}
              title={stop.label}
              onFocus={() => setFocused(stop.id)}
              onClick={(event) => pickStop(props, stop.id, event.currentTarget)}
              className={`photo-tile ${focusRingClass} ${on ? 'photo-tile-on' : ''}`}
            >
              <TileFace stop={stop} art={art} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
