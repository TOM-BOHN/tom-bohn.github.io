'use client'

import { useState } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { THEME_OPTIONS, ThemeIcon } from '@/components/Header'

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
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-linear-to-br from-accent/30 to-accent-orange/30 rounded-xl flex items-center justify-center text-accent-orange icon-bounce">
              <span className="scale-150">
                <ThemeIcon theme="xanga" />
              </span>
            </div>
            <h3 className="text-xl font-bold text-text-primary">Try Xanga Mode</h3>
          </div>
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
          <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Pick a look
          </span>
          <div role="radiogroup" aria-label="Site theme" className="inline-flex">
            {THEME_OPTIONS.map((option, index) => {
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
                  className={`theme-mode-option inline-flex h-10 items-center gap-2 border px-4 text-sm font-semibold transition-colors focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    index === 0 ? 'rounded-l-sm' : '-ml-px'
                  } ${index === THEME_OPTIONS.length - 1 ? 'rounded-r-sm' : ''} ${
                    isActive
                      ? 'bg-btn-primary text-btn-primary-text border-btn-primary relative z-10'
                      : 'border-border/60 text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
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
