'use client'

import { useEffect, useState, type AnimationEvent } from 'react'
import { SoundCloudPlayer } from '@/components/music/SoundCloudPlayer'
import { TrackPicker } from '@/components/music/TrackPicker'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { usePlaylist } from '@/lib/usePlaylist'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { usePresence } from '@/lib/usePresence'
import { usePublishedHeight } from '@/lib/usePublishedHeight'
import { ResetStarsButton } from './ResetStarsButton'

const PLAYER_HEIGHT = 120

/** How long to wait for the music to start before suggesting the player's own play button. */
const AUTOPLAY_GRACE_MS = 2500

const CONTROL_CLASS = `h-8 rounded border border-white/15 bg-black/40 text-xs text-white/90 ${focusRingClass}`

/** A turntable: platter, grooves and a label in the site's accent colors. Spins while the music plays (CSS). */
function Platter({ tone }: { tone: 'blue' | 'orange' }) {
  return (
    <svg viewBox="0 0 120 120" className={`dj-platter dj-platter-${tone}`} aria-hidden="true">
      <circle cx="60" cy="60" r="58" className="dj-platter-rim" />
      <circle cx="60" cy="60" r="52" className="dj-platter-vinyl" />
      {[44, 37, 30].map((r) => (
        <circle key={r} cx="60" cy="60" r={r} className="dj-platter-groove" />
      ))}
      <circle cx="60" cy="60" r="16" className="dj-platter-label" />
      <rect x="58" y="46" width="4" height="10" rx="1" className="dj-platter-mark" />
      <circle cx="60" cy="60" r="2.5" className="dj-platter-spindle" />
    </svg>
  )
}

/** LED meter beside the player: bars bounce while the music plays (CSS). */
function VuMeter() {
  return (
    <div className="dj-vu" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${-i * 0.23}s` }} />
      ))}
    </div>
  )
}

interface DjStandProps {
  show: boolean
  lightsOnly: boolean
  onLightsOnlyChange: (on: boolean) => void
}

/**
 * Disco mode's DJ stand (spec section 6b): slides up from the bottom while
 * Disco is on, with the Disco playlist (it tries to start playing; if the
 * browser blocks that, a hint points at the player's play button), a
 * "Lights only" switch that hides the page so only the sky is left, and
 * "Party's over". Leaving Disco unmounts the deck, which stops the music.
 * Look: app/dj-stand.css.
 */
export function DjStand({ show, ...deck }: DjStandProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { rendered, leaving, done } = usePresence(show, reducedMotion)
  if (!rendered) return null
  return <Deck {...deck} leaving={leaving} onLeft={done} />
}

/** The stand itself, mounted for one Disco session (so each party starts on a fresh random track). Publishes its height as --dj-stand-h. */
function Deck({
  lightsOnly,
  onLightsOnlyChange,
  leaving,
  onLeft,
}: Omit<DjStandProps, 'show'> & { leaving: boolean; onLeft: () => void }) {
  const standRef = usePublishedHeight<HTMLElement>('--dj-stand-h', { removeOnUnmount: true })
  const { tracks, index, track, select, shuffle } = usePlaylist('disco')
  const [playing, setPlaying] = useState(false)
  const [stalled, setStalled] = useState(false)
  // Bumped when the only track ends, so it plays again (a new player instance).
  const [round, setRound] = useState(0)

  // No PLAY within the grace period: the browser blocked autoplay, so point at the play button.
  useEffect(() => {
    if (playing || !track) return
    const timer = setTimeout(() => setStalled(true), AUTOPLAY_GRACE_MS)
    return () => {
      clearTimeout(timer)
      setStalled(false)
    }
  }, [playing, track, round])

  const onAnimationEnd = (event: AnimationEvent) => {
    if (event.animationName === 'dj-drop') onLeft()
  }
  const next = () => (tracks.length > 1 ? shuffle() : setRound((r) => r + 1))

  return (
    <aside
      ref={standRef}
      className="dj-stand"
      aria-label="DJ stand"
      data-leaving={leaving || undefined}
      data-playing={playing || undefined}
      onAnimationEnd={onAnimationEnd}
    >
      <Platter tone="blue" />

      <div className="dj-mixer">
        {track && (
          <>
            <TrackPicker
              tracks={tracks}
              index={index}
              onSelect={select}
              onShuffle={shuffle}
              selectClassName={`${CONTROL_CLASS} px-2`}
              buttonClassName={`${CONTROL_CLASS} w-8`}
            />
            <div className="dj-screen">
              <SoundCloudPlayer
                key={`${track.id}-${round}`}
                track={track}
                height={PLAYER_HEIGHT}
                autoPlay
                onPlayingChange={setPlaying}
                onFinish={next}
              />
              <VuMeter />
            </div>
            <p className="dj-hint" data-show={(stalled && !playing) || undefined} aria-live="polite">
              {stalled && !playing ? '▶ Drop the beat: press play on the player' : ''}
            </p>
          </>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={lightsOnly}
            onClick={() => onLightsOnlyChange(!lightsOnly)}
            className={`dj-switch ${focusRingClass}`}
          >
            <span className="dj-switch-track" aria-hidden="true">
              <span className="dj-switch-thumb" />
            </span>
            Lights only
          </button>
          <ResetStarsButton variant="stand" />
        </div>
      </div>

      <Platter tone="orange" />
    </aside>
  )
}
