import type { ComponentType, ReactNode } from 'react'
import { ScrollReveal } from '@/components/ScrollReveal'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'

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
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-linear-to-br from-btn-primary to-btn-primary-hover rounded-xl flex items-center justify-center icon-bounce shadow-lg">
            <Icon className="w-6 h-6 text-btn-primary-text" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-semibold text-text-primary">{title}</h2>
        </div>
        <div className="text-text-secondary mb-4 space-y-3">{children}</div>
        <SmartLink href={cta.href} className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group">
          {cta.label}
          <ArrowRightIcon />
        </SmartLink>
      </section>
    </ScrollReveal>
  )
}
