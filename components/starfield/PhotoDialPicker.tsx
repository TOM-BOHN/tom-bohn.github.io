'use client'

import { useEffect, useEffectEvent, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { focusRingInsetClass } from '@/components/ui/buttonStyles'
import { matchesMedia } from '@/lib/useMediaQuery'
import { DIAL_COPIES, DIAL_HOME_COPY, dialRest, dialSide, keyedStop } from '@/lib/pickerModel'
import { TileFace, pickStop, stopRadio, type PickerProps } from './pickerParts'

/** How the dial is laid out: tiles either side of the window, and the width of one tile's slot in px. */
interface DialSize {
  side: number
  step: number
}

/** Browsers without `scrollend` (older Safari) settle this long after the last scroll event. */
const SETTLE_MS = 150

/**
 * A dress-up row on phones and tablets, turned like a combination-lock wheel: a fixed
 * window in the middle of the row, and whatever stop comes to rest in it is picked. The
 * row has no ends: its stops are drawn DIAL_COPIES times end to end, and each time it
 * comes to rest it's moved back to the same stop in the home copy, so None sits between
 * the last stop and the first. The window shows whole tiles only, as many either side
 * as fit (dialSide), and tiles shrink and fade away from it (app/winter-hat.css).
 *
 * Tapping a tile turns it into the window, which picks it. A value set elsewhere (a quick
 * outfit, a Share link, Reset) turns the dial to it without picking. A `restOnly` stop
 * (Custom) is only where the row rests: stopping on it turns the dial back. The home
 * copy is a radio group (the others are hidden from assistive tech); arrow keys pick the
 * next stop, wrapping around.
 */
export function PhotoDialPicker<T extends string>(props: PickerProps<T>) {
  const { label, hint, stops, value, restOnly, art } = props
  const captionId = useId()
  const hintId = useId()
  const frame = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<DialSize | null>(null)
  // The visitor turned the dial (a drag, the wheel, a tap): the next rest picks.
  const turning = useRef(false)
  // A finger is on the dial: wait for it to lift before settling.
  const held = useRef(false)
  // The size the dial was last placed for: a new size moves it at once, without animating.
  const placedFor = useRef<DialSize | null>(null)
  const count = stops.length
  const at = Math.max(0, stops.findIndex((stop) => stop.id === value))
  const skip = stops.findIndex((stop) => stop.id === restOnly)

  const homeSlot = (stop: number) => DIAL_HOME_COPY * count + stop

  /** Scroll so a slot of the whole strip sits in the window. */
  const scrollToSlot = (slot: number, smooth: boolean) => {
    if (!strip.current || !size) return
    const behavior = smooth && !matchesMedia('(prefers-reduced-motion: reduce)') ? 'smooth' : 'instant'
    strip.current.scrollTo({ left: (slot - size.side) * size.step, behavior })
  }

  /** Turn to a stop of the home copy without picking (a value set elsewhere, or back from Custom). */
  const turnTo = (stop: number, smooth: boolean) => {
    turning.current = false
    scrollToSlot(homeSlot(stop), smooth)
  }

  const pick = (stop: number) => {
    if (strip.current) pickStop(props, stops[stop].id, strip.current)
  }

  // Fit whole tiles to the room the row has, again whenever it changes (a turned phone).
  useEffect(() => {
    const room = frame.current
    if (!room) return
    const observer = new ResizeObserver(() => {
      const step = strip.current?.querySelector<HTMLElement>('.photo-dial-slot')?.offsetWidth ?? 0
      if (!step) return
      const side = dialSide(room.clientWidth, step, count)
      setSize((old) => (old?.side === side && old.step === step ? old : { side, step }))
    })
    observer.observe(room)
    return () => observer.disconnect()
  }, [count])

  // Follow the value: a pick made elsewhere turns the dial; a new size re-places it.
  const follow = useEffectEvent(() => {
    if (!strip.current || !size || held.current) return
    const resized = placedFor.current !== size
    placedFor.current = size
    if (!resized && dialRest(strip.current.scrollLeft, size.step, size.side, count).stop === at) return
    turnTo(at, !resized)
  })
  useEffect(() => follow(), [at, size])

  // Come to rest: move back to the home copy, then pick what's in the window if the visitor turned it.
  const settle = useEffectEvent(() => {
    const el = strip.current
    if (!el || !size || held.current) return
    const rest = dialRest(el.scrollLeft, size.step, size.side, count)
    if (rest.copy !== DIAL_HOME_COPY) scrollToSlot(homeSlot(rest.stop), false)
    if (!turning.current) return
    turning.current = false
    if (rest.stop === skip) turnTo(at, true)
    else pick(rest.stop)
  })

  useEffect(() => {
    const el = strip.current
    if (!el) return
    const native = 'onscrollend' in window
    let timer = 0
    const later = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, SETTLE_MS)
    }
    const grab = () => {
      held.current = true
      turning.current = true
    }
    const lift = () => {
      held.current = false
      if (!native) later()
    }
    const spin = () => {
      turning.current = true
    }
    const listeners: [string, EventListener][] = [
      ['touchstart', grab],
      ['touchend', lift],
      ['touchcancel', lift],
      ['wheel', spin],
      native ? ['scrollend', () => settle()] : ['scroll', later],
    ]
    for (const [type, listener] of listeners) el.addEventListener(type, listener, { passive: true })
    return () => {
      window.clearTimeout(timer)
      for (const [type, listener] of listeners) el.removeEventListener(type, listener)
    }
  }, [])

  // A tap turns that tile into the window (it's picked when the dial rests), or picks it if it's there already.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const tile = (event.target as Element).closest<HTMLElement>('[data-slot]')
    if (!tile || !strip.current || !size) return
    const slot = Number(tile.dataset.slot)
    const stop = slot % count
    if (stop === skip) return
    if (Math.round(strip.current.scrollLeft / size.step) + size.side === slot) {
      turning.current = false
      pick(stop)
      return
    }
    turning.current = true
    scrollToSlot(slot, true)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = keyedStop(event.key, at, count, skip)
    if (next === null) return
    event.preventDefault()
    pick(next)
    event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus({ preventScroll: true })
  }

  const style = size ? ({ '--dial-side': size.side } as CSSProperties) : undefined

  return (
    <div role="radiogroup" aria-labelledby={captionId} aria-describedby={hintId} className="photo-picker photo-dial">
      <span id={captionId} className="photo-picker-caption">
        {label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      {/* data-keep-clear: the floating Back to top steps aside rather than cover the dial. */}
      <div ref={frame} className="photo-dial-frame" data-keep-clear>
        {/* Taps and keys come up from the tiles (radios in the home copy); the strip only listens. */}
        <div ref={strip} className="photo-dial-strip" style={style} onClick={onClick} onKeyDown={onKeyDown}>
          {Array.from({ length: DIAL_COPIES }, (_, copy) => (
            <div key={copy} className="photo-dial-copy" aria-hidden={copy === DIAL_HOME_COPY ? undefined : true}>
              {stops.map((stop, index) => {
                const slot = copy * count + index
                const face = (
                  <span className="photo-tile">
                    <TileFace stop={stop} art={art} />
                  </span>
                )
                return copy === DIAL_HOME_COPY ? (
                  <button
                    key={stop.id}
                    type="button"
                    {...stopRadio(stop, props, value)}
                    data-slot={slot}
                    className={`photo-dial-slot ${focusRingInsetClass}`}
                  >
                    {face}
                  </button>
                ) : (
                  <span key={stop.id} data-slot={slot} className="photo-dial-slot">
                    {face}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
        <span className="photo-dial-window" aria-hidden="true" />
      </div>
    </div>
  )
}
