'use client'

import { useId, useRef, type ReactNode } from 'react'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import { ToggleIcon } from '@/components/ui/icons'
import { focusRingClass } from './buttonStyles'

/**
 * The two accordion looks. `section` is a top-level group on a page (Learning,
 * Links, Projects themes, V2ME); `item` is a panel nested inside one (a
 * degree, a certification program, a goal).
 */
const VARIANTS = {
  section: {
    frame: 'border-2 border-border rounded-lg bg-bg-secondary overflow-hidden',
    heading: 'text-2xl font-semibold text-text-primary',
    header: 'px-4 py-3',
    body: 'px-4 pb-4',
  },
  item: {
    frame: 'border border-border/60 rounded-lg bg-bg-primary overflow-hidden',
    heading: 'text-xl font-semibold text-text-primary',
    header: 'px-4 py-3',
    body: 'pr-4 pb-4 pl-12',
  },
} as const

interface CollapsiblePanelProps {
  /** Visible heading content; also the toggle button's accessible name. */
  title: ReactNode
  isExpanded: boolean
  onToggle: () => void
  children: ReactNode
  variant?: keyof typeof VARIANTS
  /** How many things the panel holds, beside the title in one format everywhere: "12 links", "3 projects · 2 items". */
  count?: string
  /** Heading level for the title (keeps the page outline correct). */
  headingLevel?: 2 | 3 | 4 | 5
  /** Rendered beside the toggle, outside the button (links, expand/collapse controls). Wraps under a long title. */
  actions?: ReactNode
  /** Extra content under the title, inside the toggle button (metadata, progress). */
  subtitle?: ReactNode
  /**
   * `visible-when-open` lets open content spill out of the panel (drag
   * previews in V2ME). The open body then has no max-height.
   */
  bodyOverflow?: 'hidden' | 'visible-when-open'
  /** Overrides of the variant's classes, for panels that are neither (release cards) or a state tint (a done goal). */
  className?: string
  headingClassName?: string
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
  variant = 'section',
  count,
  headingLevel = 2,
  actions,
  subtitle,
  bodyOverflow = 'hidden',
  className = VARIANTS[variant].frame,
  headingClassName = VARIANTS[variant].heading,
  headerClassName = VARIANTS[variant].header,
  bodyClassName = VARIANTS[variant].body,
}: CollapsiblePanelProps) {
  const panelId = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')
  const Heading = `h${headingLevel}` as const
  const spillOver = bodyOverflow === 'visible-when-open' && isExpanded
  const maxHeight = spillOver || typeof height !== 'number' ? 'none' : `${height}px`

  return (
    <div className={className}>
      {/* The title keeps at least 16rem; past that, the actions wrap under it instead of crowding it. */}
      <div className={`flex flex-wrap items-start justify-between gap-x-4 gap-y-2 ${headerClassName}`}>
        <Heading className="min-w-[min(100%,16rem)] flex-1">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            className={`flex w-full items-start gap-3 text-left rounded-sm hover:opacity-90 transition-opacity ${focusRingClass}`}
          >
            <span className="flex h-8 items-center">
              <ToggleIcon expanded={isExpanded} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block ${headingClassName}`}>
                {title}
                {count && (
                  <span className="ml-2 align-middle font-mono text-xs font-normal uppercase tracking-wider text-text-secondary tabular-nums">
                    {count}
                  </span>
                )}
              </span>
              {subtitle && <span className="mt-1 block text-base font-normal">{subtitle}</span>}
            </span>
          </button>
        </Heading>
        {actions && <div className="flex shrink-0 items-center gap-3 pt-1">{actions}</div>}
      </div>
      <div
        id={panelId}
        className={`transition-all duration-300 ease-in-out ${spillOver ? 'overflow-visible' : 'overflow-hidden'}`}
        style={{ maxHeight }}
        inert={!isExpanded}
      >
        <div ref={contentRef} className={bodyClassName}>
          {children}
        </div>
      </div>
    </div>
  )
}
