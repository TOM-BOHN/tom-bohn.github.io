'use client'

import { useId } from 'react'
import { ProgressBar } from '@/components/ui/ProgressBar'

interface V2MeProgressProps {
  progress: number
}

/** Share of Methods and Measures checked off. */
export function V2MeProgress({ progress }: V2MeProgressProps) {
  const labelId = useId()
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span id={labelId} className="text-sm font-medium text-text-primary">
          Overall progress
        </span>
        <span className="text-sm font-semibold text-accent-orange-text" aria-hidden="true">
          {progress}%
        </span>
      </div>
      <ProgressBar
        value={progress}
        labelledBy={labelId}
        className="theme-control w-full h-3 border border-border"
        fillClassName="bg-linear-to-r from-accent to-accent-orange"
      />
      <p className="text-xs text-text-secondary mt-1">Based on completed Methods and Measures</p>
    </div>
  )
}
