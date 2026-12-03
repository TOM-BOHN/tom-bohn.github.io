'use client'

import { useSyncExternalStore } from 'react'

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
