'use client'

import { useState } from 'react'

/**
 * Keeps an element mounted while it animates out. `rendered` is true while
 * `show` is, and stays true after `show` turns false until `done()` is called
 * (from the exit animation's animationend), so the element can play its exit.
 * With `instant` (e.g. reduced motion, where no animation runs) it unmounts
 * right away.
 */
export function usePresence(show: boolean, instant = false) {
  const [leaving, setLeaving] = useState(false)
  const [previous, setPrevious] = useState(show)
  if (show !== previous) {
    setPrevious(show)
    setLeaving(!show && !instant)
  }
  return { rendered: show || leaving, leaving, done: () => setLeaving(false) }
}
