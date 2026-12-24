import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { SmartLink } from '@/components/ui/SmartLink'
import { TerminalStatusCard } from '@/components/ui/TerminalStatusCard'
import { SITE } from '@/lib/site'
import { inlineLinkClass } from '@/components/ui/buttonStyles'
import { PAGE_TILE_GRID, PageTile } from '@/components/ui/PageTile'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

const destinations = [
  { href: '/', label: 'Home', hint: 'Start over from the front page.' },
  { href: '/blog/', label: 'Blog', hint: 'Writing on data, AI and leadership.' },
  { href: '/about/', label: 'About', hint: 'Who I am and how this site is built.' },
  { href: '/hub/', label: 'Hub', hint: 'Every profile and credential in one place.' },
]

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl py-8 sm:py-16 fade-in-up">
        <TerminalStatusCard
          command="cd ./this-page"
          result="cd: no such file or directory"
          title={<span className="text-accent-orange-text">404</span>}
          titleClassName="text-5xl sm:text-6xl"
        >
          <p className="mt-3 font-sans text-lg text-text-secondary">
            This page doesn&apos;t exist, or it moved. Try one of these instead:
          </p>
        </TerminalStatusCard>

        <ul className={`mt-6 ${PAGE_TILE_GRID}`}>
          {destinations.map((item) => (
            <li key={item.href}>
              <PageTile href={item.href} label={item.label} hint={item.hint} />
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
