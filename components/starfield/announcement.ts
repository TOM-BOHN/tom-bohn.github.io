'use client'

import { useSyncExternalStore } from 'react'

/**
 * What screen readers hear about the visitor's own star and Disco changes.
 * One message at a time, spoken by the status region in StarControls, which
 * outlasts the buttons that end a party (the stand's, the Home card's).
 * No emoji: screen readers read it aloud. Never announce on page load.
 */
let message = ''
const listeners = new Set<() => void>()

export const STAR_MESSAGES = {
  discoOn: 'Disco mode on.',
  discoOff: 'Disco mode off.',
  reset: 'Stars reset.',
  resetDisco: 'Stars reset. Disco off.',
  preset: (label: string) => `Stars set to ${label}.`,
  season: (label: string) => `Disco season set to ${label}.`,
} as const

export function announce(next: string) {
  message = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useAnnouncement = () => useSyncExternalStore(subscribe, () => message, () => '')
