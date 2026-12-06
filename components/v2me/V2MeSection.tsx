'use client'

import type { ReactNode } from 'react'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'

interface V2MeSectionProps {
  title: string
  subtitle: string
  /** e.g. "2/5" done, shown beside the title. */
  progress?: string
  isExpanded: boolean
  onToggle: () => void
  /** Controls beside the toggle (kept outside the button), shown while the section is open. */
  actions?: ReactNode
  children: ReactNode
}

/**
 * Frame shared by the five V2ME sections: a section-style CollapsiblePanel
 * (h2 toggle, inert body while collapsed) whose open body has no max-height
 * clip, so items being dragged or edited are never cut off.
 */
export function V2MeSection({ title, subtitle, progress, isExpanded, onToggle, actions, children }: V2MeSectionProps) {
  return (
    <CollapsiblePanel
      title={title}
      count={progress && `${progress} done`}
      subtitle={<span className="text-sm text-text-secondary">{subtitle}</span>}
      isExpanded={isExpanded}
      onToggle={onToggle}
      actions={isExpanded && actions}
      bodyOverflow="visible-when-open"
    >
      {children}
    </CollapsiblePanel>
  )
}
