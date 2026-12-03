'use client'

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

function ChevronIcon({ direction }: { direction: 'down' | 'up' }) {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.25}
        d={direction === 'down' ? 'M19 9l-7 7-7-7' : 'M5 15l7-7 7 7'}
      />
    </svg>
  )
}

const VARIANT_CLASSES = {
  solid:
    'bg-btn-secondary text-btn-secondary-text border-btn-secondary-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover',
  subtle: 'border-border/60 text-accent hover:bg-bg-secondary',
} as const

/**
 * Segmented "expand all / collapse all" button pair. Sized to sit next to the
 * site's other small secondary buttons (h-8, rounded-sm).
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
  const base = `inline-flex h-8 w-8 items-center justify-center border transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${VARIANT_CLASSES[variant]}`

  return (
    <div role="group" aria-label="Expand or collapse" className="inline-flex shrink-0">
      <button
        type="button"
        onClick={onExpandAll}
        disabled={disabled}
        className={`${base} rounded-l-sm rounded-r-none`}
        aria-label={expandLabel}
        title={disabled && disabledReason ? disabledReason : expandLabel}
      >
        <ChevronIcon direction="down" />
      </button>
      <button
        type="button"
        onClick={onCollapseAll}
        disabled={disabled}
        className={`${base} -ml-px rounded-r-sm rounded-l-none`}
        aria-label={collapseLabel}
        title={disabled && disabledReason ? disabledReason : collapseLabel}
      >
        <ChevronIcon direction="up" />
      </button>
    </div>
  )
}
