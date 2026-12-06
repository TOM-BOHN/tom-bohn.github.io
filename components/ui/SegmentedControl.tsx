'use client'

import type { ReactNode } from 'react'
import { focusRingClass, toggleButtonClass, type ToggleSize } from './buttonStyles'

export interface SegmentedOption<T extends string> {
  id: T
  label: ReactNode
}

/**
 * `toggle`: the quiet view switcher. `prominent`: bigger buttons with the
 * pressed one in the primary CTA color, for a card's main control (Home's
 * Light / Dark / Xanga switcher).
 */
type Variant = 'toggle' | 'prominent'

const VARIANTS: Record<Variant, { group: string; button: (pressed: boolean, size: ToggleSize) => string }> = {
  toggle: {
    group: 'theme-control flex-wrap gap-0.5 rounded-md border border-border bg-bg-secondary p-0.5',
    button: toggleButtonClass,
  },
  // theme-card on the unpressed buttons: in Xanga each reads as its own
  // small flat box inside the group; the group and the pressed one are
  // square too (theme-square, app/xanga.css).
  prominent: {
    group: 'theme-control theme-square flex-wrap gap-1 rounded-xl border border-border/60 bg-bg-secondary/40 p-1',
    button: (pressed: boolean) =>
      `inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${focusRingClass} ${
        pressed
          ? 'theme-square bg-btn-primary text-btn-primary-text shadow-sm'
          : 'theme-card theme-hover text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
      }`,
  },
}

/**
 * A row of mutually exclusive buttons (one pressed), for switching a view:
 * Projects Cards / Timeline, Release Notes Highlights / Notable / Everything,
 * a release card's screenshot pages, star presets. `value` null presses none
 * (e.g. star sliders moved off every preset).
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  variant = 'toggle',
  className = '',
}: {
  options: SegmentedOption<T>[]
  value: T | null
  onChange: (next: T) => void
  ariaLabel: string
  size?: ToggleSize
  variant?: Variant
  className?: string
}) {
  const style = VARIANTS[variant]
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex ${style.group} ${className}`}
    >
      {options.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={style.button(value === id, size)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
