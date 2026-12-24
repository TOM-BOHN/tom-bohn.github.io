'use client'

import { useState, type ReactNode } from 'react'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { dividerClass } from '@/components/ui/cardStyles'

/**
 * A release card's collapsed sub-row ("Before & after", "Pull requests"):
 * every card's rows share this look and start closed, their content built on opening.
 */
export function CardSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <CollapsiblePanel
      title={title}
      variant="plain"
      lazy
      isExpanded={open}
      onToggle={() => setOpen((v) => !v)}
      headingLevel={5}
      headingClassName="text-sm font-semibold text-text-secondary"
      className={`${dividerClass} mt-3 border-border/70`}
      headerClassName="pt-2"
      bodyClassName="pb-1"
    >
      {children}
    </CollapsiblePanel>
  )
}
