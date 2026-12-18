'use client'

import { useTheme } from '@/components/ThemeProvider'
import { STAR_MESSAGES, announce } from '@/components/starfield/announcement'
import { STAR_TRIGGER_ID } from '@/components/starfield/ids'
import { ResetStarsButton } from '@/components/starfield/ResetStarsButton'
import { useStarControls } from '@/components/starfield/useStarControls'
import { IconHeading } from '@/components/ui/IconBadge'
import { AccentCard } from '@/components/ui/AccentCard'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { SparklesIcon } from '@/components/ui/icons'
import { FEATURES } from '@/lib/features'
import { MAX_STARS } from '@/lib/starfieldModel'
import { EXPLORE_CARD_CONTROL, EXPLORE_CARD_GRID } from './exploreCard'
import { highlightHeaderControl } from './highlightHeaderControl'
import { ShowMeButton } from './ShowMeButton'

/** Stars live in the dark theme only: switch to it, then run `next` once the header has re-rendered. */
function inDarkTheme(theme: string, setTheme: (theme: 'dark') => void, next: () => void) {
  if (theme === 'dark') return next()
  setTheme('dark')
  requestAnimationFrame(() => requestAnimationFrame(next))
}

/**
 * Explore card: what Disco mode is, a button that starts it (dark theme,
 * every star slider at max) or ends it ("Party's over"), and a pointer to
 * the header's ✨ star settings. Hidden when star controls are off.
 */
export function DiscoModeCard() {
  const { theme, setTheme } = useTheme()
  const { disco, setAll, season } = useStarControls()
  if (!FEATURES.starControls) return null

  const startParty = () =>
    inDarkTheme(theme, setTheme, () => {
      setAll(MAX_STARS)
      announce(STAR_MESSAGES.discoOn)
    })
  const showStarButton = () => inDarkTheme(theme, setTheme, () => highlightHeaderControl(`#${STAR_TRIGGER_ID}`))

  return (
    <AccentCard tone="orange" wide>
      {/* Same frame as Try Xanga Mode: the story on the left, the control on the right. */}
      <div className={EXPLORE_CARD_GRID}>
        <div>
          <IconHeading tone="orange" icon={<SparklesIcon className="w-7 h-7 text-accent-orange" />}>
            Try Disco mode
          </IconHeading>
          <p className="text-text-secondary leading-relaxed mb-3">
            In the dark theme, the ✨ button in the header tunes the night sky: brightness, twinkle, star count, size
            and color. Push the sliders past 80% and the party starts: {season.arrival}, and a DJ stand rises with{' '}
            {season.music}, spinning records and a tray of party lights: {season.lightsTour}.
            {season.dressUp && ' My photo up top joins in: dress me up in a quick outfit, or mix hats, glasses, beards and shirts.'}{' '}
            Heads up: it plays music.
          </p>
          <p className="text-text-secondary text-sm leading-relaxed">
            Start it here, or build up to it with the ✨ button.{' '}
            <ShowMeButton onClick={showStarButton} />
          </p>
        </div>

        <div className={EXPLORE_CARD_CONTROL}>
          <span className="text-sm font-semibold text-text-secondary">{disco ? 'Wrap it up' : 'Drop the beat'}</span>
          {disco ? (
            <ResetStarsButton variant="card" />
          ) : (
            <button type="button" onClick={startParty} className={secondaryButtonClass}>
              <SparklesIcon className="w-3.5 h-3.5" />
              Start the party
            </button>
          )}
        </div>
      </div>
    </AccentCard>
  )
}
