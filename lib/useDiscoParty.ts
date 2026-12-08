'use client'

import { useCallback } from 'react'
import { readStorage, writeStorage, subscribeToStorage } from '@/lib/localStore'
import {
  PARTY_OFF,
  PARTY_STORAGE_KEY,
  normalizeParty,
  type DiscoPartyState,
} from '@/lib/discoPartyModel'
import { useSyncExternalStore } from 'react'

function readParty(): DiscoPartyState {
  const raw = readStorage(PARTY_STORAGE_KEY)
  if (!raw) return PARTY_OFF
  try {
    return normalizeParty(JSON.parse(raw)) ?? PARTY_OFF
  } catch {
    return PARTY_OFF
  }
}

/**
 * Disco party lights + hide text, shared across the stand and Share snapshots.
 * URL settings apply writes storage; ending Disco clears it (session reset).
 */
export function useDiscoParty() {
  const party = useSyncExternalStore(subscribeToStorage, readParty, () => PARTY_OFF)

  const setParty = useCallback((next: DiscoPartyState | ((prev: DiscoPartyState) => DiscoPartyState)) => {
    const value = typeof next === 'function' ? next(readParty()) : next
    if (!value.hideText && value.lights.length === 0) writeStorage(PARTY_STORAGE_KEY, null)
    else writeStorage(PARTY_STORAGE_KEY, JSON.stringify(value))
  }, [])

  const clearParty = useCallback(() => writeStorage(PARTY_STORAGE_KEY, null), [])

  return { party, setParty, clearParty }
}
