'use client'

import { useEffect, useState } from 'react'
import { getPlaylist, randomTrackIndex, type PlaylistId } from '@/lib/playlists'

/**
 * A playlist with a random starting track. The site is a static export, so
 * the pick happens on the client after hydration: `index` and `track` are
 * null until then (callers hold space with a placeholder). `select` picks a
 * track; `shuffle` jumps to a random different one.
 */
export function usePlaylist(id: PlaylistId) {
  const tracks = getPlaylist(id)
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client-only random pick
    setIndex(randomTrackIndex(tracks.length))
  }, [tracks.length])

  return {
    tracks,
    index,
    track: index === null ? null : (tracks[index] ?? null),
    select: setIndex,
    shuffle: () => setIndex((current) => randomTrackIndex(tracks.length, current ?? undefined)),
  }
}
