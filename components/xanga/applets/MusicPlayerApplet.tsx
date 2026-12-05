'use client'

import { SoundCloudPlayer } from '@/components/music/SoundCloudPlayer'
import { TrackPicker } from '@/components/music/TrackPicker'
import { usePlaylist } from '@/lib/usePlaylist'
import { SmartLink } from '@/components/ui/SmartLink'
import { APPLET_LINK_CLASS } from './linkStyles'

const PLAYER_HEIGHT = 120

/** Xanga's Vibe Tunes applet: a random track from the `vibe` playlist, a picker and shuffle. */
export function MusicPlayerApplet() {
  const { tracks, index, track, select, shuffle } = usePlaylist('vibe')
  if (tracks.length === 0) return null

  return (
    <div className="space-y-2">
      <TrackPicker
        tracks={tracks}
        index={index}
        onSelect={select}
        onShuffle={shuffle}
        selectClassName="vibe-tunes-control h-7 border border-border bg-bg-primary px-1.5 text-xs text-text-primary"
        buttonClassName="vibe-tunes-control h-7 w-7 border border-border text-xs text-text-secondary hover:text-(--accent-orange)"
      />

      {/* Same-height box holds the space until the client picks a track. */}
      <div className="border border-border bg-black" style={{ height: PLAYER_HEIGHT + 2 }}>
        {track && <SoundCloudPlayer track={track} height={PLAYER_HEIGHT} />}
      </div>

      {track && (
        <p className="text-xs text-text-secondary">
          {track.artist} {'·'}{' '}
          <SmartLink href={track.link} className={APPLET_LINK_CLASS}>
            open on SoundCloud
          </SmartLink>
        </p>
      )}
    </div>
  )
}
