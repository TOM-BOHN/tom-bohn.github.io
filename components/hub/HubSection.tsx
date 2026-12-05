import type { LinkSectionData } from '@/lib/linkModel'
import { LinkTile } from '@/components/ui/LinkTile'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { TitledCard } from '@/components/ui/TitledCard'

/** One group of profiles (e.g. Writing), as a card of link tiles. */
export function HubSection({ section }: { section: LinkSectionData }) {
  return (
    <TitledCard id={`hub-${section.id}`} title={section.title} as="section" className="h-full">
      <ul className="space-y-3">
        {section.links.map((link) => (
          <li key={link.id}>
            <LinkTile
              id={link.id}
              href={link.url}
              title={link.title}
              description={link.description}
              size="md"
              badge={link.url.startsWith('/') && <StatusBadge tone="accent">On this site</StatusBadge>}
            />
          </li>
        ))}
      </ul>
    </TitledCard>
  )
}
