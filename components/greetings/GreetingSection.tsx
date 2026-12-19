import type { ReactNode } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'

/** A section of the holiday card page after the card: its heading, then the body. Left out of the link preview (og.png). */
export function GreetingSection({ id, heading, children }: { id: string; heading: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} data-og-hide className="@container">
      <SectionHeading id={id} className="mb-6">
        {heading}
      </SectionHeading>
      {children}
    </section>
  )
}
