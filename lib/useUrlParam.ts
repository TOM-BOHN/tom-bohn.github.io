'use client'

import { useState, useSyncExternalStore } from 'react'

// Static export has no server-side query string, so filters that live in the
// URL (?topic= on the Blog, ?q= on Links) are read on the client as an
// external store. The server snapshot is null, so the first render matches
// the static HTML and React re-renders with the URL value after hydration.
function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

const readServer = () => null

/** Current value of a query-string parameter, or null when it's absent. */
export function useUrlParam(name: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    readServer
  )
}

/** Set (or, for an empty value, remove) a query-string parameter without a navigation. */
export function replaceUrlParam(name: string, value: string | null) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(name, value)
  else url.searchParams.delete(name)
  window.history.replaceState(null, '', url)
}

/**
 * One of a fixed set of choices, kept in the query string so a view can be
 * shared or reloaded (Projects ?view=, Release Notes ?show=). The URL is read
 * after hydration; a pick made on the page wins from then on. The fallback
 * is left out of the URL, and an unknown value reads as the fallback.
 */
export function useUrlState<T extends string>(name: string, choices: readonly T[], fallback: T) {
  const fromUrl = useUrlParam(name)
  const [picked, setPicked] = useState<T | null>(null)
  const value = picked ?? (choices.includes(fromUrl as T) ? (fromUrl as T) : fallback)
  const setValue = (next: T) => {
    setPicked(next)
    replaceUrlParam(name, next === fallback ? null : next)
  }
  return [value, setValue] as const
}
