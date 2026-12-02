'use client'

import type { Link } from '@/lib/links'
import { BrandAvatar } from '@/components/ui/BrandAvatar'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'

interface LinksSectionProps {
  title: string
  links: Link[]
  isExpanded: boolean
  onToggle: () => void
}

export function LinksSection({ title, links, isExpanded, onToggle }: LinksSectionProps) {
  return (
    <CollapsiblePanel
      title={
        <>
          {title}
          <span className="ml-2 align-middle text-sm font-normal text-text-secondary tabular-nums">({links.length})</span>
        </>
      }
      isExpanded={isExpanded}
      onToggle={onToggle}
      headingClassName="text-xl font-semibold text-text-primary"
      className="border border-border rounded-lg bg-bg-secondary mb-5 overflow-hidden"
      headerClassName="px-3 sm:px-4 py-3"
      bodyClassName="px-3 sm:px-4 pb-4"
    >
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-1">
        {links.map((link) => (
          <li key={link.id}>
            <SmartLink
              href={link.url}
              className="group flex h-full items-center sm:items-start gap-3 border border-border/60 rounded-lg p-3 hover:border-accent hover:shadow-md transition-all bg-bg-primary"
            >
              <BrandAvatar id={link.id} title={link.title} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-text-primary leading-snug">{link.title}</span>
                {link.description && (
                  <span className="block text-xs text-text-secondary mt-1 leading-snug">{link.description}</span>
                )}
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </CollapsiblePanel>
  )
}
