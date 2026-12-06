'use client'

import { useId } from 'react'
import { disabledControlClass, focusRingClass } from '@/components/ui/buttonStyles'
import { ChevronDownIcon, ChevronUpIcon } from '@/components/ui/icons'

interface ExpandCollapseControlsProps {
  onExpandAll: () => void
  onCollapseAll: () => void
  expandLabel?: string
  collapseLabel?: string
  /**
   * `solid` (page headers) uses the secondary button tokens, so it matches
   * neighbouring secondary buttons like Download/Upload. `subtle` (section
   * headers, which repeat down the page) is an outline with accent chevrons.
   */
  variant?: 'solid' | 'subtle'
  /** Disables both buttons, e.g. while a filter forces every section open. */
  disabled?: boolean
  /**
   * Why the buttons are disabled. Screen readers hear it as the buttons'
   * description (they stay focusable via aria-disabled); mouse users get it
   * as the tooltip.
   */
  disabledReason?: string
}

const VARIANT_CLASSES = {
  solid:
    'bg-btn-secondary text-btn-secondary-text border-btn-secondary-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover-border',
  subtle: 'theme-control theme-hover border-border/60 text-accent hover:bg-bg-secondary',
} as const

/**
 * Segmented "expand all / collapse all" button pair. Sized to sit next to the
 * site's other small secondary buttons (h-8, rounded-xl like every button).
 */
export function ExpandCollapseControls({
  onExpandAll,
  onCollapseAll,
  expandLabel = 'Expand all',
  collapseLabel = 'Collapse all',
  variant = 'solid',
  disabled = false,
  disabledReason,
}: ExpandCollapseControlsProps) {
  const reasonId = useId()
  const describe = disabled && disabledReason ? reasonId : undefined
  const base = `inline-flex h-8 w-8 items-center justify-center border transition-colors ${disabledControlClass} ${focusRingClass} ${VARIANT_CLASSES[variant]}`

  return (
    <div role="group" aria-label="Expand or collapse" className="inline-flex shrink-0">
      <button
        type="button"
        onClick={disabled ? undefined : onExpandAll}
        aria-disabled={disabled || undefined}
        aria-describedby={describe}
        className={`${base} rounded-l-xl rounded-r-none`}
        aria-label={expandLabel}
        title={disabled && disabledReason ? disabledReason : expandLabel}
      >
        <ChevronDownIcon strokeWidth={2.25} />
      </button>
      <button
        type="button"
        onClick={disabled ? undefined : onCollapseAll}
        aria-disabled={disabled || undefined}
        aria-describedby={describe}
        className={`${base} -ml-px rounded-r-xl rounded-l-none`}
        aria-label={collapseLabel}
        title={disabled && disabledReason ? disabledReason : collapseLabel}
      >
        <ChevronUpIcon strokeWidth={2.25} />
      </button>
      {describe && (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      )}
    </div>
  )
}
