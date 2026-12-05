'use client'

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
  /** Why the buttons are disabled (shown as their tooltip). */
  disabledReason?: string
}

const VARIANT_CLASSES = {
  solid:
    'bg-btn-secondary text-btn-secondary-text border-btn-secondary-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover',
  subtle: 'border-border/60 text-accent hover:bg-bg-secondary',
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
  const base = `inline-flex h-8 w-8 items-center justify-center border transition-colors ${disabledControlClass} ${focusRingClass} ${VARIANT_CLASSES[variant]}`

  return (
    <div role="group" aria-label="Expand or collapse" className="inline-flex shrink-0">
      <button
        type="button"
        onClick={onExpandAll}
        disabled={disabled}
        className={`${base} rounded-l-xl rounded-r-none`}
        aria-label={expandLabel}
        title={disabled && disabledReason ? disabledReason : expandLabel}
      >
        <ChevronDownIcon strokeWidth={2.25} />
      </button>
      <button
        type="button"
        onClick={onCollapseAll}
        disabled={disabled}
        className={`${base} -ml-px rounded-r-xl rounded-l-none`}
        aria-label={collapseLabel}
        title={disabled && disabledReason ? disabledReason : collapseLabel}
      >
        <ChevronUpIcon strokeWidth={2.25} />
      </button>
    </div>
  )
}
