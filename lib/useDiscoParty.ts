'use client'

import { useCallback, useMemo } from 'react'
import { readStorage, writeStorage } from '@/lib/localStore'
import {
  DISCO_TRACK_STORAGE_KEY,
  PARTY_STORAGE_KEY,
  parsePartyRaw,
  serializeParty,
  type DiscoPartyState,
} from '@/lib/discoPartyModel'
import { useStoredString } from '@/lib/useStoredString'

/**
 * Disco party lights + hide text, shared across the stand and Share snapshots.
 * URL settings apply writes storage; ending Disco clears it (session reset).
 *
 * Parses through `useStoredString` + `useMemo` so the snapshot is stable while
 * the raw string is unchanged — a fresh `JSON.parse` on every
 * `useSyncExternalStore` getSnapshot call infinite-loops React and takes the
 * page down (persisted `disco-party` then hard-sticks until site data is cleared).
 */
export function useDiscoParty() {
  const [raw, write] = useStoredString(PARTY_STORAGE_KEY)
  const party = useMemo(() => parsePartyRaw(raw), [raw])

  const setParty = useCallback(
    (next: DiscoPartyState | ((prev: DiscoPartyState) => DiscoPartyState)) => {
      const prev = parsePartyRaw(readStorage(PARTY_STORAGE_KEY))
      const value = typeof next === 'function' ? next(prev) : next
      const serialized = serializeParty(value)
      if (serialized === readStorage(PARTY_STORAGE_KEY)) return
      write(serialized)
    },
    [write],
  )

  /** The party's over: lights, Hide text and the track, so the next one starts fresh. */
  const clearParty = useCallback(() => {
    if (readStorage(DISCO_TRACK_STORAGE_KEY) != null) writeStorage(DISCO_TRACK_STORAGE_KEY, null)
    if (readStorage(PARTY_STORAGE_KEY) == null) return
    write(null)
  }, [write])

  return { party, setParty, clearParty }
}
