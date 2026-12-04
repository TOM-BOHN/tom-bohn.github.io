'use client'

import { useId } from 'react'
import { focusRingClass } from './buttonStyles'

interface RangeSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  /** Visible read-out and screen-reader value text, e.g. "1.5×". */
  valueText: string
}

/** Labeled native range input with its current value shown beside the label. */
export function RangeSlider({ label, value, min, max, step, onChange, valueText }: RangeSliderProps) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <label htmlFor={id} className="font-semibold text-text-primary">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-text-secondary tabular-nums">
          {valueText}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
        className={`block h-8 w-full cursor-pointer accent-accent-orange ${focusRingClass}`}
      />
    </div>
  )
}
