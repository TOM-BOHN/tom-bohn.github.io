'use client'

import { useId, useRef, type ReactNode } from 'react'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import { ToggleIcon } from '@/components/ui/icons'

interface CollapsiblePanelProps {
  /** Visible heading content; also the toggle button's accessible name. */
  title: ReactNode
  isExpanded: boolean
  onToggle: () => void
  children: ReactNode
  /** Heading level for the title (keeps the page outline correct). */
  headingLevel?: 2 | 3 | 4 | 5
  headingClassName?: string
  /** Rendered beside the toggle, outside the button (links, expand/collapse controls). */
  actions?: ReactNode
  /** Extra content under the title, inside the toggle button (metadata, progress). */
  subtitle?: ReactNode
  className?: string
  headerClassName?: string
  bodyClassName?: string
}

/**
 * Accordion section with an accessible toggle (aria-expanded/aria-controls),
 * an animated body, and an optional actions slot that is kept outside the
 * button so links and nested controls stay valid, separately focusable HTML.
 */
export function CollapsiblePanel({
  title,
  isExpanded,
  onToggle,
  children,
  headingLevel = 2,
  headingClassName = 'text-2xl font-semibold text-text-primary',
  actions,
  subtitle,
  className = 'border-2 border-border rounded-lg bg-bg-secondary overflow-hidden',
  headerClassName = 'px-4 py-3',
  bodyClassName = 'px-4 pb-4',
}: CollapsiblePanelProps) {
  const panelId = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')
  const Heading = `h${headingLevel}` as const

  return (
    <div className={className}>
      <div className={`flex items-start justify-between gap-4 ${headerClassName}`}>
        <Heading className="flex-1 min-w-0">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            className="flex w-full items-start gap-3 text-left rounded-sm hover:opacity-90 transition-opacity focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="flex h-8 items-center">
              <ToggleIcon expanded={isExpanded} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block ${headingClassName}`}>{title}</span>
              {subtitle && <span className="mt-1 block text-base font-normal">{subtitle}</span>}
            </span>
          </button>
        </Heading>
        {actions && <div className="flex shrink-0 items-center gap-3 pt-1">{actions}</div>}
      </div>
      <div
        id={panelId}
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: typeof height === 'number' ? `${height}px` : 'none' }}
        inert={!isExpanded}
      >
        <div ref={contentRef} className={bodyClassName}>
          {children}
        </div>
      </div>
    </div>
  )
}
