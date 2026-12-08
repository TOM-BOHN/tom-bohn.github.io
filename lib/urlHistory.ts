/**
 * Client URL helpers for `replaceState` without a navigation. Shared by
 * `useUrlParam` and Share apply so history writes don't live only in the hook
 * module. Dispatches `urlstatechange` so `useUrlParam` subscribers update.
 */

import { mergeSearchParams } from '@/lib/urlState'

export const URL_CHANGE_EVENT = 'urlstatechange'

/** Notify `useUrlParam` subscribers after a `replaceState` that isn't a pop. */
export function notifyUrlChange() {
  window.dispatchEvent(new Event(URL_CHANGE_EVENT))
}

/** Replace the query string (`''` or `?…`), keeping path and hash. */
export function replaceSearch(search: string) {
  const next = search && !search.startsWith('?') ? `?${search}` : search
  const url = `${window.location.pathname}${next}${window.location.hash}`
  window.history.replaceState(null, '', url)
  notifyUrlChange()
}

/** Set (or, for an empty value, remove) a query-string parameter without a navigation. */
export function replaceUrlParam(name: string, value: string | null) {
  replaceSearch(mergeSearchParams(window.location.search, { [name]: value }))
}
