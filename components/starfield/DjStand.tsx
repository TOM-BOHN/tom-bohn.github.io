'use client'

import { useEffect, useEffectEvent, useRef, useState, type AnimationEventHandler, type MouseEvent, type Dispatch, type SetStateAction } from 'react'
import { FaCheck, FaPause, FaPlay, FaShareAlt } from 'react-icons/fa'
import { SoundCloudPlayer, type SoundCloudControls } from '@/components/music/SoundCloudPlayer'
import { TrackPicker } from '@/components/music/TrackPicker'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { ChevronUpIcon } from '@/components/ui/icons'
import { matchesMedia } from '@/lib/useMediaQuery'
import { seasonLights, type PartyLightId } from '@/lib/discoSeasonModel'
import { MAX_STARS, isMaxStars } from '@/lib/starfieldModel'
import { usePlaylist } from '@/lib/usePlaylist'
import { ExitPresence, useExitPresence } from '@/lib/usePresence'
import { usePublishedHeight } from '@/lib/usePublishedHeight'
import type { LightArt } from './party'
import { PHOTO_PICK_EVENT } from './pickerParts'
import { StandAliens } from './Aliens'
import { StandFriends } from './WinterFriends'
import { INK, INK_WOBBLE, PALETTE } from '@/components/illustration/ink'
import { useShareLink } from '@/components/share/useShareLink'
import { DISCO_TRACK_STORAGE_KEY, toggleLight, type DiscoPartyState } from '@/lib/discoPartyModel'
import { shareMessages } from '@/lib/shareMessages'
import { ResetStarsButton } from './ResetStarsButton'
import { SEASON_ART } from './seasons'
import { STAND_BUTTON_CLASS, STAND_CONTROL_CLASS } from './standStyles'
import { Turntable } from './Turntable'
import { useStarControls } from './useStarControls'

/** How long to wait for the music to start before suggesting the player's own play button. */
const AUTOPLAY_GRACE_MS = 2500
/** The hint when autoplay was blocked, on the open stand (folded, the bar's own play button and "Not playing" say it). */
const PLAY_HINT = '▶ Drop the beat: press play on the player'

/**
 * Phones, and a short screen on its side (a phone turned sideways): the compact stand
 * (app/dj-stand.css), and it starts folded, so it covers one bar of the page, not half.
 */
const PHONE_QUERY = '(max-width: 639px), (orientation: landscape) and (max-height: 500px)'

/** The Share button's text, and what screen readers hear once the link is copied (or isn't). */
const SHARE_LABEL = {
  idle: shareMessages.menuTitle,
  copied: shareMessages.copiedLabel,
  failed: shareMessages.standCopyFailed,
} as const
const SHARE_STATUS = { idle: '', copied: shareMessages.copiedLabel, failed: shareMessages.copyFailedLabel } as const

/** Party lights that also put dancers on the stand's top edge. */
const STAND_DANCERS: LightArt = {
  aliens: StandAliens,
  friends: StandFriends,
}

/** CSS exit for the stand crew sinking back into the stand (app/stand-crew.css). */
const CREW_SINK = 'crew-sink'


/**
 * The stand's hand-drawn edge: an ink outline on a paper-white rim, wobbled
 * once, behind the controls (app/dj-stand.css). It runs off the bottom of
 * the screen, where the stand does. Static, so it's filtered only when the
 * stand changes size.
 */
function StandFrame() {
  return (
    <svg className="dj-stand-frame" aria-hidden="true" focusable="false">
      <g filter={INK_WOBBLE}>
        <rect width="100%" height="100%" rx="16" fill="none" stroke={PALETTE.white.base} strokeOpacity="0.8" strokeWidth={INK.outline + 3} />
        <rect width="100%" height="100%" rx="16" fill="none" stroke={INK.color} strokeWidth={INK.outline + 0.6} />
      </g>
    </svg>
  )
}

interface LightButtonProps {
  label: string
  /** A toggle's state (aria-pressed); leave out for an action button. */
  pressed?: boolean
  /** An action that's done: LED lit, button disabled. */
  lit?: boolean
  /** Only on screens with room beside the text column (PartyLight.wideOnly). */
  wideOnly?: boolean
  onClick?: () => void
}

/** One LED button in the Lights tray: a toggle (`pressed`) or an action (`lit` once done). */
function LightButton({ label, pressed, lit, wideOnly, onClick }: LightButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-disabled={lit || undefined}
      data-on={lit || undefined}
      data-wide-only={wideOnly || undefined}
      onClick={onClick}
      className={`dj-control dj-light-button ${focusRingClass}`}
    >
      <span className="dj-light-led" aria-hidden="true" />
      {label}
    </button>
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
  party: DiscoPartyState
  /** Takes a new state or an updater, so quick clicks never work from a stale one. */
  onPartyChange: Dispatch<SetStateAction<DiscoPartyState>>
}

/**
 * Disco mode's DJ stand (spec section 6b): slides up from the bottom while
 * Disco is on, with the season's playlist (it tries to start playing; if the
 * browser blocks that, a hint points at the player's play button), the
 * Lights tray (party lights, Max stars, and Hide text, which leaves only the
 * sky) and "Party's over" in the bottom-right corner. "Fold" slims it
 * to one bar of icon buttons (play, what's playing, Share, Unfold, Party's over;
 * the season's dancers if on); phones start folded. Leaving Disco unmounts the deck, which stops the music.
 * Look: app/dj-stand.css.
 */
export function DjStand({ show, ...deck }: DjStandProps) {
  const { rendered, leaving, onAnimationEnd } = useExitPresence(show, 'dj-drop')
  const { season } = useStarControls()
  if (!rendered) return null
  // Keyed by season: a new season's stand starts fresh, on its own playlist.
  return <Deck key={season.id} {...deck} leaving={leaving} onAnimationEnd={onAnimationEnd} />
}

/** The stand itself, mounted for one Disco session (so each party starts on a fresh random track). Publishes its height as --dj-stand-h. */
function Deck({
  party,
  onPartyChange,
  leaving,
  onAnimationEnd,
}: Omit<DjStandProps, 'show'> & { leaving: boolean; onAnimationEnd: AnimationEventHandler }) {
  const standRef = usePublishedHeight<HTMLElement>('--dj-stand-h', { removeOnUnmount: true })
  const { settings, setAll, season } = useStarControls()
  const { tracks, index, track, select, shuffle } = usePlaylist(season.playlist, DISCO_TRACK_STORAGE_KEY)
  const { status: shareStatus, shareOrCopy } = useShareLink('settings')
  const maxed = isMaxStars(settings)
  const { StandDecor } = SEASON_ART[season.id]
  const [playing, setPlaying] = useState(false)
  const [stalled, setStalled] = useState(false)
  // Folded to one bar (app/dj-stand.css, [data-slim]); phones start folded.
  const [slim, setSlim] = useState(() => matchesMedia(PHONE_QUERY))
  // Unfolded by hand: the visitor wants the stand open, so picks no longer fold it.
  const openedByHand = useRef(false)
  const unfold = () => {
    openedByHand.current = true
    setSlim(false)
  }
  const toggleSlim = () => (slim ? unfold() : setSlim(true))
  // The folded bar's play button works the player through the Widget API.
  const playerRef = useRef<SoundCloudControls>(null)
  // Play was pressed on the folded bar and the music hasn't started yet.
  const [awaitingPlay, setAwaitingPlay] = useState(false)
  const playButtonRef = useRef<HTMLButtonElement>(null)
  const foldButtonRef = useRef<HTMLButtonElement>(null)
  // The bar's Play couldn't start the music: unfold to the player, and if Play had focus
  // (it hides on the open stand), hand it to the Fold button beside the player.
  const unfoldFromPlay = () => {
    const hadFocus = document.activeElement === playButtonRef.current
    unfold()
    if (hadFocus) requestAnimationFrame(() => foldButtonRef.current?.focus())
  }
  const playOrPause = () => {
    if (!playerRef.current?.toggle()) return unfoldFromPlay()
    if (!playing) setAwaitingPlay(true)
  }
  // A pick (PHOTO_PICK_EVENT: a tapped tile or a turned dial) inside [data-folds-dj-stand] (the
  // bio-picture dress-up) folds the stand, so the fixed stand stops covering what the picks
  // change; once only, until the visitor opens it again by hand.
  useEffect(() => {
    const fold = (event: Event) => {
      if (openedByHand.current || !(event.target instanceof Element)) return
      if (event.target.closest('[data-folds-dj-stand]')) setSlim(true)
    }
    document.addEventListener(PHOTO_PICK_EVENT, fold)
    return () => document.removeEventListener(PHOTO_PICK_EVENT, fold)
  }, [])
  // Played at least once, so the folded bar says Paused rather than Not playing.
  const [started, setStarted] = useState(false)
  const showHint = stalled && !playing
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

  // The browser wouldn't let the folded bar start the music: unfold, so the player's own play button is in reach.
  const playBlocked = useEffectEvent(() => {
    setAwaitingPlay(false)
    unfoldFromPlay()
  })
  useEffect(() => {
    if (!awaitingPlay || playing) return
    const timer = setTimeout(playBlocked, AUTOPLAY_GRACE_MS)
    return () => clearTimeout(timer)
  }, [awaitingPlay, playing])

  const next = () => (tracks.length > 1 ? shuffle() : setRound((r) => r + 1))

  // A click on the stand's background folds or unfolds it; its controls
  // (and the player) keep their own clicks. A mouse shortcut only: the
  // Fold / Unfold button is the keyboard and screen-reader way.
  const foldOnBackground = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target as Element).closest('button, a, select, input, iframe')) toggleSlim()
  }

  return (
    <aside
      ref={standRef}
      className="dj-stand"
      aria-label="DJ stand"
      data-season={season.id}
      data-leaving={leaving || undefined}
      data-playing={playing || undefined}
      data-slim={slim || undefined}
      onClick={foldOnBackground}
      onAnimationEnd={onAnimationEnd}
    >
      <StandFrame />
      {StandDecor && <StandDecor />}
      {(Object.keys(STAND_DANCERS) as PartyLightId[]).map((id) => {
        const Dancers = STAND_DANCERS[id]
        return Dancers ? (
          <ExitPresence key={id} show={party.lights.includes(id)} exitAnimation={CREW_SINK} className="dj-crew-presence">
            <Dancers />
          </ExitPresence>
        ) : null
      })}
      <Turntable tone="blue" />

      <div className="dj-mixer">
        <div className="dj-top">
          {track && (
            <>
              <div className="dj-picker">
                <TrackPicker
                  tracks={tracks}
                  index={index}
                  onSelect={select}
                  onShuffle={shuffle}
                  selectClassName={`${STAND_CONTROL_CLASS} px-2`}
                  buttonClassName={STAND_CONTROL_CLASS}
                />
              </div>
              <button
                ref={playButtonRef}
                type="button"
                onClick={playOrPause}
                aria-busy={(awaitingPlay && !playing) || undefined}
                className={`${STAND_BUTTON_CLASS} dj-play`}
                aria-label={playing ? 'Pause' : 'Play'}
                title={playing ? 'Pause' : 'Play'}
              >
                {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
              </button>
              <p className="dj-now" title={`${track.title} · ${track.artist}`}>
                <span className="dj-now-label">{playing ? 'Now playing' : started ? 'Paused' : 'Not playing'}</span>{' '}
                {track.title} · {track.artist}
              </p>
            </>
          )}
          {/* The label says what it does; no aria-expanded on top of a changing label. */}
          <button
            type="button"
            onClick={shareOrCopy}
            className={STAND_BUTTON_CLASS}
            title={shareMessages.standTooltip}
            aria-label={shareMessages.standAriaLabel}
          >
            {shareStatus === 'copied' ? <FaCheck className="dj-icon" aria-hidden="true" /> : <FaShareAlt className="dj-icon" aria-hidden="true" />}
            <span className="dj-label">{SHARE_LABEL[shareStatus]}</span>
          </button>
          <span role="status" className="sr-only">
            {SHARE_STATUS[shareStatus]}
          </span>
          <button ref={foldButtonRef} type="button" onClick={toggleSlim} className={STAND_BUTTON_CLASS} title={slim ? 'Unfold the stand' : undefined}>
            <ChevronUpIcon className="dj-icon" />
            <span className="dj-label">{slim ? 'Unfold' : 'Fold'}</span>
            <span className="sr-only"> the stand</span>
          </button>
        </div>
        {track && (
          <>
            <div className="dj-screen" inert={slim}>
              <SoundCloudPlayer
                key={`${track.id}-${round}`}
                track={track}
                autoPlay
                ref={playerRef}
                onPlayingChange={(now) => {
                  setPlaying(now)
                  if (now) {
                    setStarted(true)
                    setAwaitingPlay(false)
                  }
                }}
                onFinish={next}
              />
              <VuMeter />
            </div>
            <p className="dj-hint" data-show={showHint || undefined} aria-live="polite">
              {showHint && !slim ? PLAY_HINT : ''}
            </p>
          </>
        )}
        <div role="group" aria-label="Lights" className="dj-lights">
          <span className="dj-lights-label" aria-hidden="true">
            Lights
          </span>
          <div className="dj-light-bank">
            {/* An action, not a toggle: its LED stays lit while every slider is maxed. */}
            <LightButton label="Max stars" lit={maxed} onClick={maxed ? undefined : () => setAll(MAX_STARS)} />
            <LightButton
              label="Hide text"
              pressed={party.hideText}
              onClick={() => onPartyChange((p) => ({ ...p, hideText: !p.hideText }))}
            />
            {seasonLights(season).map((light) => (
              <LightButton
                key={light.id}
                label={light.label}
                wideOnly={light.wideOnly}
                pressed={party.lights.includes(light.id)}
                onClick={() => onPartyChange((p) => toggleLight(p, light.id))}
              />
            ))}
          </div>
        </div>
      </div>

      {/* The right deck, with the way out in the stand's bottom-right corner. */}
      <div className="dj-side">
        <Turntable tone="orange" />
        <ResetStarsButton variant="stand" />
      </div>
    </aside>
  )
}
