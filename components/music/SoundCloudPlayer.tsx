'use client'

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { soundCloudEmbedSrc, type MusicTrack } from '@/lib/playlists'
import { loadSoundCloudApi, type SoundCloudWidget } from '@/lib/soundCloudWidget'

/** Play / pause from outside the player (the folded DJ stand's play button). */
export interface SoundCloudControls {
  /** Plays or pauses; false when the Widget API isn't there to do it (blocked or still loading). */
  toggle: () => boolean
}

/** The compact (non-visual) player's height in px: the default, and what callers reserve space for. */
export const SOUNDCLOUD_PLAYER_HEIGHT = 120

interface SoundCloudPlayerProps {
  track: MusicTrack
  height?: number
  /** Start playing on load (the URL flag, plus play() once the widget is ready, for browsers that honor one but not the other). */
  autoPlay?: boolean
  /** Playing / paused, from the Widget API. Passing this (onFinish or ref too) loads the API. */
  onPlayingChange?: (playing: boolean) => void
  /** The track played to the end. */
  onFinish?: () => void
  /** Play / pause from outside (loads the API, like the listeners). */
  ref?: Ref<SoundCloudControls>
}

/**
 * SoundCloud's embedded player for one track. Remounts per track so the
 * widget loads the new URL cleanly. Unmounting it stops the audio.
 */
export function SoundCloudPlayer({ track, height = SOUNDCLOUD_PLAYER_HEIGHT, autoPlay = false, onPlayingChange, onFinish, ref }: SoundCloudPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  // The widget once the API has bound it, for toggle().
  const widgetRef = useRef<SoundCloudWidget | null>(null)
  useImperativeHandle(
    ref,
    () => ({
      toggle: () => {
        widgetRef.current?.toggle()
        return Boolean(widgetRef.current)
      },
    }),
    []
  )
  const listen = Boolean(onPlayingChange || onFinish) || ref != null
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
        widgetRef.current = widget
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
      widgetRef.current = null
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
