'use client'

import { useEffect, useRef } from 'react'
import { soundCloudEmbedSrc, type MusicTrack } from '@/lib/playlists'
import { loadSoundCloudApi } from '@/lib/soundCloudWidget'

/** The compact (non-visual) player's height in px: the default, and what callers reserve space for. */
export const SOUNDCLOUD_PLAYER_HEIGHT = 120

interface SoundCloudPlayerProps {
  track: MusicTrack
  height?: number
  /** Start playing on load (the URL flag, plus play() once the widget is ready, for browsers that honor one but not the other). */
  autoPlay?: boolean
  /** Playing / paused, from the Widget API. Passing this (or onFinish) loads the API. */
  onPlayingChange?: (playing: boolean) => void
  /** The track played to the end. */
  onFinish?: () => void
}

/**
 * SoundCloud's embedded player for one track. Remounts per track so the
 * widget loads the new URL cleanly. Unmounting it stops the audio.
 */
export function SoundCloudPlayer({ track, height = SOUNDCLOUD_PLAYER_HEIGHT, autoPlay = false, onPlayingChange, onFinish }: SoundCloudPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const listen = Boolean(onPlayingChange || onFinish)
  // Latest callbacks, so the widget binding (made once per track) never calls stale ones.
  const callbacks = useRef({ onPlayingChange, onFinish })
  useEffect(() => {
    callbacks.current = { onPlayingChange, onFinish }
  })

  useEffect(() => {
    const iframe = iframeRef.current
    if (!listen || !iframe) return
    // Once this player goes away, its handlers go quiet. (No widget.unbind():
    // by cleanup time the iframe is gone, and the API would post to a missing window.)
    let active = true
    const on = (handler: () => void) => () => {
      if (active) handler()
    }
    loadSoundCloudApi()
      .then((SC) => {
        if (!active) return
        const widget = SC.Widget(iframe)
        const { READY, PLAY, PAUSE, FINISH } = SC.Widget.Events
        widget.bind(READY, on(() => autoPlay && widget.play()))
        widget.bind(PLAY, on(() => callbacks.current.onPlayingChange?.(true)))
        widget.bind(PAUSE, on(() => callbacks.current.onPlayingChange?.(false)))
        widget.bind(
          FINISH,
          on(() => {
            callbacks.current.onPlayingChange?.(false)
            callbacks.current.onFinish?.()
          })
        )
      })
      .catch(() => {
        // No API (blocked or offline): the player itself still works; only the events are missing.
      })
    return () => {
      active = false
      callbacks.current.onPlayingChange?.(false)
    }
  }, [listen, autoPlay, track.id])

  return (
    <iframe
      key={track.id}
      ref={iframeRef}
      src={soundCloudEmbedSrc(track.url, { autoPlay })}
      width="100%"
      height={height}
      // encrypted-media is required: label-monetized SoundCloud tracks
      // stream as DRM-encrypted HLS, and without this permission the
      // widget can't play and falls back to opening soundcloud.com.
      allow="autoplay; encrypted-media"
      loading={autoPlay ? 'eager' : 'lazy'}
      title={`${track.title} by ${track.artist} (SoundCloud player)`}
      style={{ border: 0, display: 'block' }}
    />
  )
}
