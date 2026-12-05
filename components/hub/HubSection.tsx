import type { HubSectionData } from '@/lib/hub'
import { LinkTile } from '@/components/ui/LinkTile'
import { StatusBadge } from '@/components/ui/StatusBadge'

/** One group of profiles (e.g. Writing), as a card of link tiles. */
export function HubSection({ section }: { section: HubSectionData }) {
  const headingId = `hub-${section.id}`
  return (
    <section aria-labelledby={headingId} className="glass-card rounded-xl p-5 h-full">
      <h2 id={headingId} className="font-mono text-sm uppercase tracking-wider text-text-secondary mb-4">
        {section.title}
      </h2>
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
    </section>
  )
}
