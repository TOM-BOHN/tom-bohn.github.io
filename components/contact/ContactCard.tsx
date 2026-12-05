import type { ComponentType, ReactNode } from 'react'
import { ScrollReveal } from '@/components/ScrollReveal'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'
import { IconHeading } from '@/components/ui/IconBadge'
import { textLinkClass } from '@/components/ui/buttonStyles'

interface ContactCardProps {
  icon: ComponentType<{ className?: string }>
  title: string
  children: ReactNode
  /** Call to action under the copy: internal paths stay in the tab. */
  cta: { href: string; label: string }
  /** Position on the page, for the entrance stagger. */
  staggerIndex?: number
}

/** One way to reach me: icon badge, heading, copy, and a call-to-action link. */
export function ContactCard({ icon: Icon, title, children, cta, staggerIndex }: ContactCardProps) {
  return (
    <ScrollReveal staggerIndex={staggerIndex}>
      <section className="glass-card rounded-xl p-6">
        <IconHeading
          as="h2"
          size="md"
          tone="primary"
          icon={<Icon className="w-6 h-6 text-btn-primary-text" aria-hidden="true" />}
          className="text-2xl font-semibold text-text-primary"
        >
          {title}
        </IconHeading>
        <div className="text-text-secondary mb-4 space-y-3">{children}</div>
        <SmartLink href={cta.href} className={textLinkClass}>
          {cta.label}
          <ArrowRightIcon />
        </SmartLink>
      </section>
    </ScrollReveal>
  )
}
