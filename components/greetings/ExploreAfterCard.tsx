'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FaCheck } from 'react-icons/fa'
import { useStarControls } from '@/components/starfield/useStarControls'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { PAGE_TILE_GRID, PageTile } from '@/components/ui/PageTile'
import { glassStaticFrameClass } from '@/components/ui/cardStyles'
import { GREETING } from '@/lib/greetingModel'
import { keepScene } from '@/lib/localStore'
import { navItemByHref } from '@/lib/nav'

const COPY = GREETING.copy.explore

const PAGES = GREETING.explore.flatMap(({ href, hint }) => {
  const item = navItemByHref(href)
  return item ? [{ ...item, hint }] : []
})

/**
 * After the greeting: a few pages to visit next (data/greetings.json),
 * and a button that keeps the party on for the rest of the visit.
 */
export function ExploreAfterCard() {
  const [kept, setKept] = useState(false)
  const party = useStarControls().enabled

  const keep = () => {
    if (kept) return
    keepScene()
    setKept(true)
  }

  return (
    <section aria-labelledby="greeting-explore" data-og-hide className="@container">
      <SectionHeading id="greeting-explore" className="mb-6">
        {COPY.heading}
      </SectionHeading>
      <ul className={PAGE_TILE_GRID}>
        {PAGES.map((page) => (
          <li key={page.href}>
            <PageTile
              href={page.href}
              label={page.label}
              hint={page.hint}
            />
          </li>
        ))}
      </ul>
      <div className={`${glassStaticFrameClass} mt-4 flex flex-col gap-3 p-4 @xl:flex-row @xl:items-center @xl:justify-between`}>
        <div>
          <p className="font-semibold text-text-primary">{party ? COPY.keepTitle : COPY.darkOnlyTitle}</p>
          <p className="text-sm text-text-secondary">{party ? COPY.keepText : COPY.darkOnlyText}</p>
          {/* Always in the page, so screen readers hear the message when it arrives. */}
          <p role="status" className={kept ? 'text-sm text-text-secondary' : 'sr-only'}>
            {kept ? COPY.keptStatus : ''}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {/* Only while there's a party to keep: the stars, and so Disco, are the dark theme's. */}
          {party && (
            // Done reads like a copied link: full strength, with a check, and a second click does nothing.
            <button type="button" onClick={keep} className={secondaryButtonClass}>
              {kept && <FaCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
              {kept ? COPY.kept : COPY.keep}
            </button>
          )}
          <Link href="/" className={secondaryButtonClass}>
            {COPY.home}
          </Link>
        </div>
      </div>
    </section>
  )
}
