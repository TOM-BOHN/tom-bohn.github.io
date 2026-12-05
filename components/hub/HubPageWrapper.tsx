import Link from 'next/link'
import type { HubSectionData } from '@/lib/hub'
import { HubSection } from './HubSection'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { inlineLinkClass } from '@/components/ui/buttonStyles'

/**
 * Hub sections hold one or two profiles each, so they render as an open
 * grid of cards: every profile is visible at a glance, with no accordions
 * to open first.
 */
export function HubPageWrapper({ sections }: { sections: HubSectionData[] }) {
  return (
    <PageShell>
      <PageHeader
        title="HUB"
        spacing="compact"
        description="Every place to find my work and credentials online, grouped into credential hubs, writing, social, development, and learning. Profiles open in a new tab; tiles marked “On this site” stay here."
      />

      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((section, index) => (
          <ScrollReveal key={section.id} className="h-full" delayMs={Math.min(index, 4) * 80}>
            <HubSection section={section} />
          </ScrollReveal>
        ))}
      </div>

      <p className="mt-8 text-text-secondary">
        Looking for the tools I use day to day? They&apos;re on{' '}
        <Link href="/links/" className={inlineLinkClass}>Links</Link>. Want to talk?{' '}
        <Link href="/contact/" className={inlineLinkClass}>Contact</Link> has the quickest
        ways to reach me.
      </p>
    </PageShell>
  )
}
