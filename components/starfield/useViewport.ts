'use client'

import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

/**
 * A number read from the window (`read`, e.g. its width), kept current as
 * it resizes; `serverValue` before hydration. `read` must return a number
 * (or another value that compares equal while nothing changed).
 */
export function useViewport(read: () => number, serverValue: number) {
  return useSyncExternalStore(subscribe, read, () => serverValue)
}
