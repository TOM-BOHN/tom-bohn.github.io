'use client'

import { useEffect, useState } from 'react'
import { trackIndexInPlaylist } from '@/lib/discoPartyModel'
import { readStorage, writeStorage } from '@/lib/localStore'
import { getPlaylist, randomTrackIndex, type PlaylistId } from '@/lib/playlists'

/**
 * A playlist with a current track, picked at random on mount (client only, so
 * the static page doesn't bake one in). With a `storageKey` the track is saved
 * there, the opening pick included, so a Share link can name what's playing;
 * a saved track from this playlist opens instead of a random one.
 */
export function usePlaylist(id: PlaylistId, storageKey?: string) {
  const tracks = getPlaylist(id)
  const [index, setIndex] = useState<number | null>(null)

  const select = (next: number) => {
    setIndex(next)
    if (storageKey) writeStorage(storageKey, tracks[next]?.id ?? null)
  }

  useEffect(() => {
    const saved = storageKey ? readStorage(storageKey) : null
    const savedIndex = saved ? trackIndexInPlaylist(id, saved) : -1
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client pick
    select(savedIndex >= 0 ? savedIndex : randomTrackIndex(tracks.length))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one pick per playlist; `select` is new every render
  }, [id, storageKey])

  return {
    tracks,
    index,
    track: index === null ? null : (tracks[index] ?? null),
    select,
    shuffle: () => select(randomTrackIndex(tracks.length, index ?? undefined)),
  }
}
