'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * False in the static HTML and during hydration, true after: for parts that
 * depend on the address or the browser (a `?to=` name, a session flag) and
 * would otherwise show the static guess for a moment first.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
