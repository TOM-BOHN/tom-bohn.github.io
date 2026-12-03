'use client'

import { useId, useRef, type ReactNode } from 'react'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import { ToggleIcon } from '@/components/ui/icons'

interface V2MeSectionProps {
  title: string
  subtitle: string
  /** e.g. "2/5" done, shown beside the subtitle. */
  progress?: string
  isExpanded: boolean
  onToggle: () => void
  /** Controls beside the toggle (kept outside the button). */
  actions?: ReactNode
  children: ReactNode
}

/**
 * Frame shared by the five V2ME sections: an h2 whose button toggles the
 * section (aria-expanded / aria-controls), and a body that leaves the tab
 * order while collapsed. The body stays overflow-visible while open so drag
 * previews aren't clipped.
 */
export function V2MeSection({ title, subtitle, progress, isExpanded, onToggle, actions, children }: V2MeSectionProps) {
  const bodyId = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 0)

  return (
    <section className="border border-border rounded-lg bg-bg-secondary overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3">
        <h2 className="flex-1 min-w-0">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={bodyId}
            className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left rounded-sm hover:opacity-90 transition-opacity focus:outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ToggleIcon expanded={isExpanded} />
            <span className="text-xl font-semibold text-text-primary">{title}</span>
            <span className="text-xs font-normal text-text-secondary sm:ml-auto">{subtitle}</span>
            {progress && <span className="text-xs font-semibold text-accent">({progress} done)</span>}
          </button>
        </h2>
        {isExpanded && actions}
      </div>
      <div
        id={bodyId}
        inert={!isExpanded}
        className={`transition-all duration-300 ease-in-out ${isExpanded ? 'overflow-visible' : 'overflow-hidden'}`}
        style={{ maxHeight: isExpanded ? 'none' : `${height}px` }}
      >
        <div ref={contentRef} className="px-4 pb-4 pt-1">
          {children}
        </div>
      </div>
    </section>
  )
}
