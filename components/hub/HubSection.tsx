import type { HubSectionData } from '@/lib/hub'
import { BrandAvatar } from '@/components/ui/BrandAvatar'
import { SmartLink } from '@/components/ui/SmartLink'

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
            <SmartLink
              href={link.url}
              className="group flex items-center gap-4 rounded-lg border border-border/60 bg-bg-primary p-3 transition-all hover:border-accent hover:shadow-md"
            >
              <BrandAvatar id={link.id} title={link.title} size="md" className="group-hover:scale-105 transition-transform" />
              <span className="min-w-0">
                <span className="block font-semibold text-text-primary group-hover:text-accent transition-colors">
                  {link.title}
                  {link.url.startsWith('/') && (
                    <span className="ml-2 rounded-full border border-accent/50 px-2 py-0.5 align-middle text-[10px] font-mono uppercase tracking-wider text-accent">
                      On this site
                    </span>
                  )}
                </span>
                {link.description && <span className="block text-sm text-text-secondary">{link.description}</span>}
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
