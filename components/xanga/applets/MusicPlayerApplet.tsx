'use client'

import { useEffect, useState } from 'react'
import { FaShuffle } from 'react-icons/fa6'
import musicData from '@/data/music.json'

type MusicTrack = {
  id: string
  title: string
  artist: string
  /** Track URL handed to the SoundCloud widget (permalink or api.soundcloud.com/tracks/<id>). */
  url: string
  /** Public SoundCloud page for the "open on SoundCloud" link. */
  link: string
}

const TRACKS: MusicTrack[] = musicData.tracks

const PLAYER_HEIGHT = 120

function embedSrc(trackUrl: string): string {
  const params = new URLSearchParams({
    url: trackUrl,
    color: '#ff6b00',
    auto_play: 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: 'false',
  })
  return `https://w.soundcloud.com/player/?${params.toString()}`
}

function randomIndex(exclude?: number): number {
  if (TRACKS.length <= 1) return 0
  let next = Math.floor(Math.random() * TRACKS.length)
  if (next === exclude) next = (next + 1 + Math.floor(Math.random() * (TRACKS.length - 1))) % TRACKS.length
  return next
}

export function MusicPlayerApplet() {
  // The site is a static export, so the random pick has to happen on the
  // client after hydration; until then a same-height placeholder holds space.
  const [index, setIndex] = useState<number | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client-only random pick
    setIndex(randomIndex())
  }, [])

  if (TRACKS.length === 0) return null

  const track = index === null ? null : TRACKS[index]

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label htmlFor="vibe-tunes-track" className="sr-only">
          Choose a track
        </label>
        <select
          id="vibe-tunes-track"
          value={index ?? ''}
          disabled={index === null}
          onChange={(e) => setIndex(Number(e.target.value))}
          className="vibe-tunes-control h-7 min-w-0 flex-1 truncate border border-border bg-bg-primary px-1.5 text-xs text-text-primary"
        >
          {index === null && <option value="">Picking a track…</option>}
          {TRACKS.map((t, i) => (
            <option key={t.id} value={i}>
              {t.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setIndex((current) => randomIndex(current ?? undefined))}
          disabled={index === null || TRACKS.length < 2}
          className="vibe-tunes-control flex h-7 w-7 shrink-0 items-center justify-center border border-border text-xs text-text-secondary hover:text-(--accent-orange) disabled:opacity-50"
          aria-label="Shuffle to a random track"
          title="Shuffle"
        >
          <FaShuffle aria-hidden="true" />
        </button>
      </div>

      <div className="border border-border bg-black" style={{ height: PLAYER_HEIGHT + 2 }}>
        {track && (
          <iframe
            // Remount per track so the widget loads the new URL cleanly.
            key={track.id}
            src={embedSrc(track.url)}
            width="100%"
            height={PLAYER_HEIGHT}
            // encrypted-media is required: label-monetized SoundCloud tracks
            // stream as DRM-encrypted HLS, and without this permission the
            // widget can't play and falls back to opening soundcloud.com.
            allow="autoplay; encrypted-media"
            loading="lazy"
            title={`${track.title} by ${track.artist} (SoundCloud player)`}
            style={{ border: 0, display: 'block' }}
          />
        )}
      </div>

      {track && (
        <p className="text-xs text-text-secondary">
          {track.artist} {'·'}{' '}
          <a href={track.link} target="_blank" rel="noopener noreferrer" className="text-(--link) underline underline-offset-2 hover:text-(--link-hover)">
            open on SoundCloud
          </a>
        </p>
      )}
    </div>
  )
}
