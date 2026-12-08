import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { SmartLink } from '@/components/ui/SmartLink'
import { TerminalStatusCard } from '@/components/ui/TerminalStatusCard'
import { SITE } from '@/lib/site'
import { inlineLinkClass } from '@/components/ui/buttonStyles'
import { cardLinkClass } from '@/components/ui/cardStyles'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

const destinations = [
  { href: '/', label: 'Home', hint: 'Start over' },
  { href: '/blog/', label: 'Blog', hint: 'Writing on data, AI, and leadership' },
  { href: '/about/', label: 'About', hint: 'Who I am and how this site is built' },
  { href: '/hub/', label: 'Hub', hint: 'Every profile and credential in one place' },
]

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl py-8 sm:py-16 fade-in-up">
        <TerminalStatusCard
          command="cd ./this-page"
          result="cd: no such file or directory"
          title={<span className="text-accent-orange">404</span>}
          titleClassName="text-5xl sm:text-6xl"
        >
          <p className="mt-3 font-sans text-lg text-text-secondary">
            This page doesn&apos;t exist, or it moved. Try one of these instead:
          </p>
        </TerminalStatusCard>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {destinations.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={`${cardLinkClass} flex h-full flex-col`}>
                <span className="font-semibold text-link-title group-hover:text-accent transition-colors">
                  <span className="font-mono text-accent-orange" aria-hidden="true">
                    ⟩{' '}
                  </span>
                  {item.label}
                </span>
                <span className="text-sm text-text-secondary">{item.hint}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-text-secondary">
          Followed a link here from somewhere on this site?{' '}
          <SmartLink href={SITE.issuesUrl} className={inlineLinkClass}>
            Report the broken link
          </SmartLink>{' '}
          or{' '}
          <Link href="/contact/" className={inlineLinkClass}>
            get in touch
          </Link>
          .
        </p>
      </div>
    </PageShell>
  )
}
