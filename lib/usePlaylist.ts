'use client'

import { useEffect, useState } from 'react'
import { readStorage, writeStorage } from '@/lib/localStore'
import { DISCO_TRACK_STORAGE_KEY, trackIndexInPlaylist } from '@/lib/discoPartyModel'
import { getPlaylist, randomTrackIndex, type PlaylistId } from '@/lib/playlists'

/**
 * A playlist with a starting track. Prefers a Share-applied / persisted track
 * id when it belongs to this playlist; otherwise picks at random after
 * hydration. `select` / `shuffle` update the persisted id for Share snapshots.
 */
export function usePlaylist(id: PlaylistId) {
  const tracks = getPlaylist(id)
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    const persistDiscoTrack = id === 'disco' || id === 'winter'
    const stored = persistDiscoTrack ? readStorage(DISCO_TRACK_STORAGE_KEY) : null
    const fromShare = stored ? trackIndexInPlaylist(id, stored) : -1
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client pick
    setIndex(fromShare >= 0 ? fromShare : randomTrackIndex(tracks.length))
  }, [id, tracks.length])

  const persistDiscoTrack = id === 'disco' || id === 'winter'

  const select = (next: number | ((prev: number | null) => number)) => {
    setIndex((prev) => {
      const value = typeof next === 'function' ? next(prev) : next
      if (persistDiscoTrack) {
        const track = tracks[value]
        writeStorage(DISCO_TRACK_STORAGE_KEY, track?.id ?? null)
      }
      return value
    })
  }

  return {
    tracks,
    index,
    track: index === null ? null : (tracks[index] ?? null),
    select,
    shuffle: () =>
      select((current) => randomTrackIndex(tracks.length, current ?? undefined)),
  }
}
