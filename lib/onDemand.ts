'use client'

import { useEffect, useSyncExternalStore } from 'react'

/** A part of the site whose code (and CSS) is downloaded the first time it's needed. */
export interface OnDemand<Part> {
  /** Start the download now, once: before the part shows, so it's there in time. */
  load: () => void
  /** The part, or null until it has arrived. */
  current: () => Part | null
  subscribe: (listener: () => void) => () => void
}

/**
 * Wraps an `import()`. Once it has arrived the part stays, so later pages show it at once.
 * A failed download (offline, or an open tab after a deploy) leaves it null rather than
 * crashing the page, and the next `load` tries again.
 */
export function onDemand<Part>(download: () => Promise<Part>): OnDemand<Part> {
  let part: Part | null = null
  let loading = false
  const listeners = new Set<() => void>()
  return {
    load() {
      if (part || loading) return
      loading = true
      download()
        .then((arrived) => {
          part = arrived
          for (const listener of listeners) listener()
        })
        .catch((error) => console.warn('[on-demand] could not load a part of the page', error))
        .finally(() => {
          loading = false
        })
    },
    current: () => part,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/** The part once it's here, downloading it when `wanted`; null in the static HTML and until then. */
export function useOnDemand<Part>(source: OnDemand<Part>, wanted: boolean): Part | null {
  useEffect(() => {
    if (wanted) source.load()
  }, [source, wanted])
  return useSyncExternalStore(source.subscribe, source.current, () => null)
}
