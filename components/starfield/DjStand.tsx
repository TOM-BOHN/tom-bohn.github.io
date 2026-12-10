'use client'

import { useEffect, useId, useMemo, useRef, useState, type AnimationEventHandler, type MouseEvent, type Dispatch, type SetStateAction } from 'react'
import { SoundCloudPlayer } from '@/components/music/SoundCloudPlayer'
import { TrackPicker } from '@/components/music/TrackPicker'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { seasonLights, type PartyLightId } from '@/lib/discoSeasonModel'
import { MAX_STARS, isMaxStars } from '@/lib/starfieldModel'
import { usePlaylist } from '@/lib/usePlaylist'
import { ExitPresence, useExitPresence } from '@/lib/usePresence'
import { usePublishedHeight } from '@/lib/usePublishedHeight'
import { toggleLight, type LightArt, type PartyState } from './party'
import { StandAliens } from './Aliens'
import { StandFriends } from './WinterFriends'
import { INK, INK_IDS, INK_STICKER, INK_WOBBLE, InkFlat, InkShape, InkStillShade, InkStroke, PALETTE, ellipsePath, svgUrl, type Paint } from '@/components/illustration/ink'
import { useShareLink } from '@/components/share/useShareLink'
import { DISCO_TRACK_STORAGE_KEY } from '@/lib/discoPartyModel'
import { shareMessages } from '@/lib/shareMessages'
import { ResetStarsButton } from './ResetStarsButton'
import { useStarControls } from './useStarControls'

/** How long to wait for the music to start before suggesting the player's own play button. */
const AUTOPLAY_GRACE_MS = 2500
/** The hint when autoplay was blocked: where the play button is, open or folded. */
const PLAY_HINT = {
  open: '▶ Drop the beat: press play on the player',
  slim: '▶ Unfold the stand and press play',
} as const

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

/** Every control on the stand shares one ink-style look (.dj-control, app/dj-stand.css). */
const CONTROL_CLASS = 'dj-control text-xs'

/** Groove radii on the record: fine rings, with wider gaps between "tracks". */
const GROOVES = Array.from({ length: 22 }, (_, i) => 23 + i * 1.45)
const TRACK_GAPS = [33.2, 42.1, 50.8]
/** Strobe dots around the platter edge (they ride round with it). */
const STROBE_DOTS = Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2)

/** Record label colors per deck. */
const LABEL_COLORS = { blue: PALETTE.sky, orange: PALETTE.orange } as const
/** The record's vinyl and the stand's dark plate (tonearm base, headshell). */
const VINYL = '#141218'
const PLATE: Paint = { base: '#3a4252', shade: '#232833' }
/** The platter's shadow crescent: the platter less its lit part, offset up and left. */
const PLATTER_SHADOW = `${ellipsePath(70, 75, 64, 64)} ${ellipsePath(62, 67, 64, 64)}`

/**
 * A turntable in the site's ink style (components/illustration/ink.tsx): a
 * steel platter with strobe dots, a vinyl record (grooves, track gaps, a
 * printed label), a white glint, a tonearm resting on the record and a pitch
 * fader. The record and platter spin while the music plays (CSS); the glint
 * and arm stay put, which is what makes the spin read as real. Only the
 * still parts (the platter's rim, the arm, the fader) carry the wobble, so
 * the spin never re-filters the drawing.
 */
function Turntable({ tone }: { tone: keyof typeof LABEL_COLORS }) {
  const arc = `${useId()}-arc`
  const label = LABEL_COLORS[tone]
  const steel = PALETTE.steel
  return (
    <svg viewBox="0 0 170 150" className="dj-deck" aria-hidden="true">
      <defs>
        <path id={arc} d="M 70 75 m -12.5 0 a 12.5 12.5 0 1 1 25 0 a 12.5 12.5 0 1 1 -25 0" />
      </defs>

      {/* Platter and record: everything in this group spins. */}
      <g className="dj-spin">
        <circle cx="70" cy="75" r="64" fill={steel.shade} />
        {STROBE_DOTS.map((a, i) => (
          <circle key={i} cx={70 + 61.5 * Math.cos(a)} cy={75 + 61.5 * Math.sin(a)} r="0.9" fill={steel.base} />
        ))}
        <circle cx="70" cy="75" r="57" fill={VINYL} stroke={INK.color} strokeWidth={INK.detail} />
        {GROOVES.map((r, i) => (
          <circle key={r} cx="70" cy="75" r={r} fill="none" stroke="#fff" strokeOpacity={i % 3 === 0 ? 0.08 : 0.04} strokeWidth="0.6" />
        ))}
        {TRACK_GAPS.map((r) => (
          <circle key={r} cx="70" cy="75" r={r} fill="none" stroke={INK.color} strokeWidth={INK.detail} />
        ))}
        <InkFlat d={ellipsePath(70, 75, 19, 19)} paint={label} />
        <text fontSize="4.6" fontWeight="700" letterSpacing="0.6" fill={INK.color} fillOpacity="0.85">
          <textPath href={`#${arc}`}>THOMASLBOHN.COM · DISCO MIX ·</textPath>
        </text>
        <text x="70" y="88" textAnchor="middle" fontSize="4" fill={INK.color} fillOpacity="0.75">
          33⅓
        </text>
        <circle cx="70" cy="75" r="2.2" fill={steel.base} stroke={INK.color} strokeWidth="0.8" />
      </g>

      {/* Still texture over the spinning parts, lit from the upper left like
          every ink drawing: a hatched shadow crescent and a pale grain. */}
      <InkStillShade d={PLATTER_SHADOW} color={INK.color} opacity={0.3} />
      <circle cx="70" cy="75" r="64" fill={svgUrl(INK_IDS.paperLight)} opacity="0.6" />

      {/* Fixed glint: stays still while the record turns under it. */}
      <path d="M30 52 Q40 32 62 26" fill="none" stroke={PALETTE.white.base} strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />

      {/* The still parts, wobbled once: the platter's rim, the tonearm and the pitch fader. */}
      <g filter={INK_STICKER}>
        <circle cx="70" cy="75" r="64" fill="none" stroke={INK.color} strokeWidth={INK.outline} />
        <InkShape d={ellipsePath(148, 26, 11, 11)} paint={PLATE} light={[-2, -2]} />
        <InkShape d={ellipsePath(148, 26, 6.5, 6.5)} paint={steel} light={[-1.5, -1.5]} weight={INK.medium} />
        <rect x="152" y="8" width="8" height="10" rx="2" fill={PLATE.base} stroke={INK.color} strokeWidth={INK.medium} transform="rotate(28 156 13)" />
        <InkStroke d="M148 26 L146 70 Q145 86 124 100" color={steel.base} width={2.6} />
        <rect x="114" y="96" width="14" height="8" rx="1.5" fill={PLATE.base} stroke={INK.color} strokeWidth={INK.medium} transform="rotate(-34 121 100)" />
        <rect x="152" y="62" width="4" height="70" rx="2" fill={INK.color} />
        <rect x="147" y="90" width="14" height="8" rx="2" fill={steel.base} stroke={INK.color} strokeWidth={INK.medium} />
      </g>
    </svg>
  )
}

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

/** Winter stand snow paint (matches chimney caps / friends). */
const STAND_SNOW = PALETTE.white
/** Pack runs nearly rim-to-rim under the corner drapes (was 34 — too narrow
 *  once the base got taller, leaving a short white block in the middle). */
const CAP_INSET = 8

/**
 * One corner of Winter's stand snow: piles over the rounded rim, wraps the
 * 16px radius, and drapes textured mounds down the outer face (no icicles;
 * mirrored for the right end). Coords: (0,0) = stand's top-left corner.
 * Look: app/winter.css.
 */
function StandSnowDrape() {
  return (
    <>
      {/* Base wrap first — rises behind corner clumps so they sit on snow. */}
      <InkShape
        d="M-6 40 C-12 34 -10 26 -8 18 C-12 10 -10 0 -4 -8 C-2 -18 10 -22 22 -18 C32 -22 42 -16 50 -8 C54 -2 52 6 44 8 C34 4 24 8 16 12 C6 18 2 28 0 34 C-2 40 0 44 -6 40 Z"
        paint={STAND_SNOW}
        light={[-1.6, -1.4]}
        weight={INK.medium}
      />
      <InkShape d={ellipsePath(10, -2, 9, 7)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(24, -4, 8, 6.5)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(36, 0, 7, 5.5)} paint={STAND_SNOW} light={[-1, -0.8]} weight={INK.detail} />
      <InkShape d={ellipsePath(-4, 12, 7, 8)} paint={STAND_SNOW} light={[-1, -1]} weight={INK.detail} />
      <InkShape d={ellipsePath(-1, 26, 6, 7)} paint={STAND_SNOW} light={[-1, -1]} weight={INK.detail} />
    </>
  )
}

/** Irregular bubbly mounds across the rim — textured snow only, no icicles. */
function standSnowCap(width: number) {
  const start = CAP_INSET
  const end = Math.max(start + 40, width - CAP_INSET)
  const mounds: { cx: number; cy: number; rx: number; ry: number }[] = []
  let x = start
  let i = 0
  // Scalloped pack top (not a hard rect) so the base reads as snow, not a slab.
  let pack = `M${start} 10 L${start} -14`
  while (x < end) {
    const rx = 7 + ((i * 5) % 6)
    const ry = 5.5 + ((i * 3) % 4)
    // Same x rhythm; cy sits in the raised pack so ≥50% overlaps base snow.
    mounds.push({ cx: x, cy: 0 - ((i * 2) % 4), rx, ry })
    if (i % 2 === 0) mounds.push({ cx: x + 8, cy: 2 - (i % 3), rx: 5 + (i % 3), ry: 4 + (i % 2) })
    const next = Math.min(end, x + 16 + ((i * 7) % 12))
    const peak = -16 - ((i * 3) % 5)
    pack += ` Q${(x + next) / 2} ${peak} ${next} ${-13 - (i % 3)}`
    x = next
    i += 1
  }
  pack += ` L${end} 10 Z`
  return { pack, mounds }
}

/**
 * Winter snow on the stand: one ink drawing — textured mid-span mounds sized
 * to the stand width, plus edge-aware corner wraps (app/winter.css).
 */
function StandSnow() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [width, setWidth] = useState(900)
  useEffect(() => {
    const host = svgRef.current?.parentElement
    if (!host) return
    const sync = () => setWidth(host.getBoundingClientRect().width)
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(host)
    return () => ro.disconnect()
  }, [])
  const { pack, mounds } = useMemo(() => standSnowCap(width), [width])
  return (
    <svg ref={svgRef} className="dj-stand-snow" aria-hidden="true" focusable="false">
      {/* Pack outside wobble: displacement was washing the paper grain into a slab. */}
      <InkShape d={pack} paint={STAND_SNOW} light={[-1.4, -1.2]} weight={INK.detail} />
      <path d={pack} fill={svgUrl(INK_IDS.paper)} pointerEvents="none" />
      <g filter={INK_WOBBLE}>
        {mounds.map(({ cx, cy, rx, ry }) => (
          <InkShape key={`m-${cx.toFixed(1)}-${ry}`} d={ellipsePath(cx, cy, rx, ry)} paint={STAND_SNOW} light={[-1.2, -1]} weight={INK.detail} />
        ))}
        <g className="dj-stand-snow-drape">
          <StandSnowDrape />
        </g>
        <g className="dj-stand-snow-drape dj-stand-snow-drape-right">
          <StandSnowDrape />
        </g>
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
  party: PartyState
  /** Takes a new state or an updater, so quick clicks never work from a stale one. */
  onPartyChange: Dispatch<SetStateAction<PartyState>>
}

/**
 * Disco mode's DJ stand (spec section 6b): slides up from the bottom while
 * Disco is on, with the season's playlist (it tries to start playing; if the
 * browser blocks that, a hint points at the player's play button), the
 * Lights tray (party lights, Max stars, and Hide text, which leaves only the
 * sky) and "Party's over" in the bottom-right corner. "Fold" slims it
 * to one bar (what's playing, the season's dancers if on, Party's over), mostly
 * for phones. Leaving Disco unmounts the deck, which stops the music.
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
  const [playing, setPlaying] = useState(false)
  const [stalled, setStalled] = useState(false)
  // Folded to one bar (app/dj-stand.css, [data-slim]).
  const [slim, setSlim] = useState(false)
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

  const next = () => (tracks.length > 1 ? shuffle() : setRound((r) => r + 1))

  // A click on the stand's background folds or unfolds it; its controls
  // (and the player) keep their own clicks. A mouse shortcut only: the
  // Fold / Unfold button is the keyboard and screen-reader way.
  const foldOnBackground = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target as Element).closest('button, a, select, input, iframe')) setSlim((s) => !s)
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
      {season.id === 'winter' ? <StandSnow /> : null}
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
                  selectClassName={`${CONTROL_CLASS} px-2`}
                  buttonClassName={CONTROL_CLASS}
                />
              </div>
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
            className={`${CONTROL_CLASS} h-8 shrink-0 px-3 ${focusRingClass}`}
            title={shareMessages.standTooltip}
            aria-label={shareMessages.standAriaLabel}
          >
            {SHARE_LABEL[shareStatus]}
          </button>
          <span role="status" className="sr-only">
            {SHARE_STATUS[shareStatus]}
          </span>
          <button type="button" onClick={() => setSlim((s) => !s)} className={`${CONTROL_CLASS} h-8 shrink-0 px-3 ${focusRingClass}`}>
            {slim ? 'Unfold' : 'Fold'}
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
                onPlayingChange={(now) => {
                  setPlaying(now)
                  if (now) setStarted(true)
                }}
                onFinish={next}
              />
              <VuMeter />
            </div>
            <p className="dj-hint" data-show={showHint || undefined} aria-live="polite">
              {showHint ? PLAY_HINT[slim ? 'slim' : 'open'] : ''}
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
