'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import { ToggleIcon } from '@/components/ui/icons'
import { focusRingClass } from './buttonStyles'
import { cardFrameClass, glassStaticFrameClass } from './cardStyles'
import { eyebrowClass } from './textStyles'

const ITEM = {
  frame: `${cardFrameClass} overflow-hidden`,
  heading: 'text-xl font-semibold text-text-primary',
  header: 'px-4 py-3',
  body: 'pr-4 pb-4 pl-12',
}

/**
 * The accordion looks. `section` is a top-level group on a page (Learning,
 * Links, Projects themes, V2ME), the same glass panel as the Hub's sections; `item` is a panel nested inside one (a
 * degree, a certification program, a goal) and `itemDone` the same tinted as
 * finished; `plain` has no frame, for panels that style themselves (release
 * cards). The *ClassName props add to these.
 */
const VARIANTS = {
  section: {
    frame: `${glassStaticFrameClass} overflow-hidden`,
    heading: 'text-2xl font-semibold text-text-primary',
    header: 'px-4 py-3',
    body: 'px-4 pb-4',
  },
  item: ITEM,
  itemDone: { ...ITEM, frame: 'theme-card border border-accent/40 rounded-lg bg-bg-secondary overflow-hidden' },
  plain: { frame: '', heading: '', header: '', body: '' },
} as const

/**
 * Header row, heading and actions classes per placement. `beside` keeps the
 * title at least 12rem wide and wraps the actions under it past that;
 * `inline` never wraps (a small icon action beside a short title in a narrow
 * card); `below-on-phone`'s `pl-8` lines its phone-width actions row up with
 * the item body (header px-4 + pl-8 = the body's pl-12).
 */
const ACTIONS_PLACEMENT = {
  beside: { row: 'flex-wrap', heading: 'min-w-[min(100%,12rem)]', actions: 'ml-auto' },
  inline: { row: '', heading: 'min-w-0', actions: '' },
  'below-on-phone': { row: 'flex-wrap', heading: 'min-w-[min(100%,12rem)]', actions: 'w-full pl-8 sm:ml-auto sm:w-auto sm:pl-0' },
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
  /** Rendered beside the toggle, outside the button (links, expand/collapse controls). Where it goes: `actionsPlacement`. */
  actions?: ReactNode
  /** Where the actions sit; see ACTIONS_PLACEMENT. */
  actionsPlacement?: keyof typeof ACTIONS_PLACEMENT
  /** Controls before the toggle, outside the button (a drag handle, a checkbox). */
  leading?: ReactNode
  /** Extra content under the title, inside the toggle button (metadata, progress). */
  subtitle?: ReactNode
  /**
   * `visible-when-open` drops the open body's max-height clip, so content
   * that grows while open (V2ME items being dragged and edited) is never cut off.
   */
  bodyOverflow?: 'hidden' | 'visible-when-open'
  /** Build the body the first time it opens, not before: for long lists most visitors never open. */
  lazy?: boolean
  /** Added to the variant's classes. */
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
  actionsPlacement = 'beside',
  leading,
  subtitle,
  bodyOverflow = 'hidden',
  lazy = false,
  className = '',
  headingClassName = '',
  headerClassName = '',
  bodyClassName = '',
}: CollapsiblePanelProps) {
  const look = VARIANTS[variant]
  const placement = ACTIONS_PLACEMENT[actionsPlacement]
  const panelId = useId()
  const [opened, setOpened] = useState(isExpanded)
  if (isExpanded && !opened) setOpened(true)
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')
  const Heading = `h${headingLevel}` as const
  const spillOver = bodyOverflow === 'visible-when-open' && isExpanded
  const maxHeight = spillOver || typeof height !== 'number' ? 'none' : `${height}px`

  return (
    <div className={`${look.frame} ${className}`}>
      <div className={`flex ${placement.row} items-start justify-between gap-x-4 gap-y-2 ${look.header} ${headerClassName}`}>
        {leading && <div className="flex shrink-0 items-center gap-1">{leading}</div>}
        <Heading className={`${placement.heading} flex-1`}>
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
              <span className={`block ${look.heading} ${headingClassName}`}>
                {title}
                {count && (
                  <span className={`ml-2 inline-block align-middle ${eyebrowClass} font-normal text-text-secondary tabular-nums`}>
                    {count}
                  </span>
                )}
              </span>
              {subtitle && <span className="mt-1 block text-base font-normal">{subtitle}</span>}
            </span>
          </button>
        </Heading>
        {actions && <div className={`${placement.actions} flex shrink-0 items-center gap-3 pt-1`}>{actions}</div>}
      </div>
      <div
        id={panelId}
        className={`transition-all duration-300 ease-in-out motion-reduce:transition-none ${spillOver ? 'overflow-visible' : 'overflow-hidden'}`}
        style={{ maxHeight }}
        inert={!isExpanded}
      >
        <div ref={contentRef} className={`${look.body} ${bodyClassName}`}>
          {(!lazy || opened) && children}
        </div>
      </div>
    </div>
  )
}
