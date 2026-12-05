'use client'

import { useState } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { ThemeIcon } from '@/components/ui/ThemeIcon'
import { THEMES, THEME_LABEL, type Theme } from '@/lib/theme'
import { IconHeading } from '@/components/ui/IconBadge'
import { EXPLORE_CARD_CONTROL, EXPLORE_CARD_GRID } from './exploreCard'
import { highlightHeaderControl } from './highlightHeaderControl'
import { AccentCard } from '@/components/ui/AccentCard'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { ShowMeButton } from './ShowMeButton'

/** Pulses the header's theme toggle. */
const highlightHeaderToggle = () => highlightHeaderControl('[data-theme-toggle]')

/**
 * Explore card: a short intro to Xanga mode, a Light / Dark / Xanga
 * switcher (same icons as the header), and a pointer to the header toggle.
 */
export function ThemeModeCard() {
  const { theme, setTheme } = useTheme()
  const [hasPicked, setHasPicked] = useState(false)
  // The first pick also pulses the header toggle, so visitors learn where it lives.
  const pickTheme = (option: Theme) => {
    setTheme(option)
    if (!hasPicked) {
      setHasPicked(true)
      highlightHeaderToggle()
    }
  }

  return (
    <AccentCard tone="accent" wide>
      <div className={EXPLORE_CARD_GRID}>
        <div>
          <IconHeading
            icon={
              <span className="scale-150 text-accent-orange">
                <ThemeIcon theme="xanga" />
              </span>
            }
          >
            Try Xanga Mode
          </IconHeading>
          <p className="text-text-secondary leading-relaxed mb-3">
            Xanga was a blogging community from 1999 that peaked in the mid-2000s, known for loud custom
            themes and sidebars full of widgets. Xanga mode is a nostalgic take on it: a starfield
            background, chunky borders, and a sidebar of applets like a music player, the weather, and a
            hit counter.
          </p>
          <p className="text-text-secondary text-sm leading-relaxed">
            Switch here, or anytime with the theme toggle in the top-right corner of the header.{' '}
            <ShowMeButton onClick={highlightHeaderToggle} />
          </p>
        </div>

        <div className={EXPLORE_CARD_CONTROL}>
          <span className="text-sm font-semibold text-text-secondary" aria-hidden="true">
            Pick a look
          </span>
          <SegmentedControl
            variant="prominent"
            ariaLabel="Pick a look"
            className="theme-mode-group"
            options={THEMES.map((option) => ({
              id: option,
              label: (
                <>
                  <ThemeIcon theme={option} />
                  {THEME_LABEL[option]}
                </>
              ),
            }))}
            value={theme}
            onChange={pickTheme}
          />
        </div>
      </div>
    </AccentCard>
  )
}
