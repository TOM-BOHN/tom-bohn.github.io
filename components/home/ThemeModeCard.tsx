'use client'

import { useState } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { THEME_OPTIONS, ThemeIcon } from '@/components/Header'
import { IconHeading } from '@/components/ui/IconBadge'

const HIGHLIGHT_CLASS = 'theme-toggle-highlight'
const HIGHLIGHT_MS = 2400

/** Briefly pulses the header's theme toggle so visitors learn where it lives. */
function highlightHeaderToggle() {
  const toggle = document.querySelector<HTMLElement>('[data-theme-toggle]')
  if (!toggle) return
  toggle.classList.remove(HIGHLIGHT_CLASS)
  // Restart the animation if it's already running.
  void toggle.offsetWidth
  toggle.classList.add(HIGHLIGHT_CLASS)
  window.setTimeout(() => toggle.classList.remove(HIGHLIGHT_CLASS), HIGHLIGHT_MS)
}

/**
 * Dig Deeper card: a short intro to Xanga mode, a Light / Dark / Xanga
 * switcher (same icons as the header), and a pointer to the header toggle.
 */
export function ThemeModeCard() {
  const { theme, setTheme } = useTheme()
  const [hasPicked, setHasPicked] = useState(false)

  return (
    <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent md:col-span-2">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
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
            <button
              type="button"
              onClick={highlightHeaderToggle}
              className="text-link hover:text-link-hover font-semibold underline underline-offset-2"
            >
              Show me
            </button>
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 md:items-center">
          <span id="theme-mode-label" className="text-sm font-semibold text-text-secondary">
            Pick a look
          </span>
          {/* Same 12px corners as the site's buttons; the chosen look uses the primary CTA color. */}
          <div
            role="radiogroup"
            aria-labelledby="theme-mode-label"
            className="theme-mode-group inline-flex gap-1 rounded-xl border border-border/60 bg-bg-secondary/40 p-1"
          >
            {THEME_OPTIONS.map((option) => {
              const isActive = theme === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => {
                    setTheme(option.value)
                    if (!hasPicked) {
                      setHasPicked(true)
                      highlightHeaderToggle()
                    }
                  }}
                  className={`theme-mode-option inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? 'bg-btn-primary text-btn-primary-text shadow-sm'
                      : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                  }`}
                >
                  <ThemeIcon theme={option.value} />
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
