'use client'

import { useTheme } from '@/components/ThemeProvider'
import { STAR_TRIGGER_ID } from '@/components/starfield/ids'
import { ResetStarsButton } from '@/components/starfield/ResetStarsButton'
import { useStarControls } from '@/components/starfield/useStarControls'
import { IconHeading } from '@/components/ui/IconBadge'
import { focusRingClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { SparklesIcon } from '@/components/ui/icons'
import { FEATURES } from '@/lib/features'
import { MAX_STARS } from '@/lib/starfieldModel'
import { EXPLORE_CARD_CONTROL, EXPLORE_CARD_GRID } from './exploreCard'
import { highlightHeaderControl } from './highlightHeaderControl'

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
  const { disco, setAll } = useStarControls()
  if (!FEATURES.starControls) return null

  const startParty = () => inDarkTheme(theme, setTheme, () => setAll(MAX_STARS))
  const showStarButton = () => inDarkTheme(theme, setTheme, () => highlightHeaderControl(`#${STAR_TRIGGER_ID}`))

  return (
    <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent-orange md:col-span-2">
      {/* Same frame as Try Xanga Mode: the story on the left, the control on the right. */}
      <div className={EXPLORE_CARD_GRID}>
        <div>
          <IconHeading tone="orange" icon={<SparklesIcon className="w-7 h-7 text-accent-orange" />}>
            Try Disco Mode
          </IconHeading>
          <p className="text-text-secondary leading-relaxed mb-3">
            In the dark theme, the ✨ button in the header tunes the night sky: brightness, twinkle, star count, size
            and color. Push the sliders past 80% and the party starts. A mirror ball drops in, and a DJ stand rises
            with a playlist, spinning records and a tray of party lights: spotlights, lasers, a glowing dance floor, a
            flying saucer and a crew of dancing aliens. Heads up: it plays music.
          </p>
          <p className="text-text-secondary text-sm leading-relaxed">
            Start it here, or build up to it with the ✨ button.{' '}
            <button
              type="button"
              onClick={showStarButton}
              className="text-link hover:text-link-hover font-semibold underline underline-offset-2"
            >
              Show me
            </button>
          </p>
        </div>

        <div className={EXPLORE_CARD_CONTROL}>
          <span className="text-sm font-semibold text-text-secondary">{disco ? 'Wrap it up' : 'Drop the beat'}</span>
          {disco ? (
            <ResetStarsButton variant="card" />
          ) : (
            <button type="button" onClick={startParty} className={`${secondaryButtonClass} ${focusRingClass}`}>
              <SparklesIcon className="w-3.5 h-3.5" />
              Start the party
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
