import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { SmartLink } from '@/components/ui/SmartLink'
import { SITE } from '@/lib/site'
import { inlineLinkClass } from '@/components/ui/buttonStyles'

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
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-accent-orange/70" />
            <span className="h-3 w-3 rounded-full bg-text-secondary/40" />
            <span className="h-3 w-3 rounded-full bg-text-secondary/40" />
            <span className="ml-2 font-mono text-xs text-text-secondary">~/thomaslbohn.com</span>
          </div>
          <div className="p-6 sm:p-8 font-mono">
            <p className="text-sm text-text-secondary">
              <span className="text-accent-orange">$</span> cd ./this-page
            </p>
            <p className="mt-1 text-sm text-text-secondary">cd: no such file or directory</p>
            <h1 className="mt-6 text-5xl sm:text-6xl font-bold text-text-primary">
              <span className="text-accent-orange">404</span>
            </h1>
            <p className="mt-3 font-sans text-lg text-text-secondary">
              This page doesn&apos;t exist, or it moved. Try one of these instead:
            </p>
          </div>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {destinations.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex h-full flex-col rounded-lg border border-border bg-bg-secondary px-4 py-3 hover:border-accent-orange transition-colors"
              >
                <span className="font-semibold text-text-primary group-hover:text-accent-orange transition-colors">
                  <span className="font-mono text-accent-orange" aria-hidden="true">⟩ </span>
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
          or <Link href="/contact/" className={inlineLinkClass}>get in touch</Link>.
        </p>
      </div>
    </PageShell>
  )
}
