'use client'

import type { ReactNode } from 'react'
import { toggleButtonClass, type ToggleSize } from './buttonStyles'

export interface SegmentedOption<T extends string> {
  id: T
  label: ReactNode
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
  className = '',
}: {
  options: SegmentedOption<T>[]
  value: T | null
  onChange: (next: T) => void
  ariaLabel: string
  size?: ToggleSize
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap gap-0.5 rounded-md border border-border bg-bg-secondary p-0.5 ${className}`}
    >
      {options.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={toggleButtonClass(value === id, size)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
