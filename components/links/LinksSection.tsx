'use client'

import type { LinkItem } from '@/lib/linkModel'
import { plural } from '@/lib/format'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { LinkTile } from '@/components/ui/LinkTile'

interface LinksSectionProps {
  title: string
  links: LinkItem[]
  isExpanded: boolean
  onToggle: () => void
}

export function LinksSection({ title, links, isExpanded, onToggle }: LinksSectionProps) {
  return (
    <CollapsiblePanel
      title={title}
      count={plural(links.length, 'link')}
      isExpanded={isExpanded}
      onToggle={onToggle}
    >
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-1">
        {links.map((link) => (
          <li key={link.id}>
            <LinkTile id={link.id} href={link.url} title={link.title} description={link.description} />
          </li>
        ))}
      </ul>
    </CollapsiblePanel>
  )
}
