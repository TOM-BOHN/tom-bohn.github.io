import type { ComponentType, ReactNode } from 'react'
import { ScrollReveal } from '@/components/ScrollReveal'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'
import { IconHeading } from '@/components/ui/IconBadge'

interface ContactCardProps {
  icon: ComponentType<{ className?: string }>
  title: string
  children: ReactNode
  /** Call to action under the copy: internal paths stay in the tab. */
  cta: { href: string; label: string }
  delayMs?: number
}

/** One way to reach me: icon badge, heading, copy, and a call-to-action link. */
export function ContactCard({ icon: Icon, title, children, cta, delayMs }: ContactCardProps) {
  return (
    <ScrollReveal delayMs={delayMs}>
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
        <SmartLink href={cta.href} className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group">
          {cta.label}
          <ArrowRightIcon />
        </SmartLink>
      </section>
    </ScrollReveal>
  )
}
