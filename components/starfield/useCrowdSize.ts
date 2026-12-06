'use client'

import { useSyncExternalStore } from 'react'

/** Screen area (px²) per flyer: a phone gets one, a laptop two, a big desktop three. */
const AREA_PER_FLYER = 900_000
const MAX_FLYERS = 3

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

const crowdSize = () =>
  Math.min(MAX_FLYERS, Math.max(1, Math.ceil((window.innerWidth * window.innerHeight) / AREA_PER_FLYER)))

/**
 * How many of each flying party light (saucers, space aliens) to show: 1 on
 * a phone, up to 3 on a big screen, so the sky looks as busy on every size.
 */
export function useCrowdSize() {
  return useSyncExternalStore(subscribe, crowdSize, () => 1)
}
