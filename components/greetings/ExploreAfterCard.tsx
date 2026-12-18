'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FaCheck } from 'react-icons/fa'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { PAGE_TILE_GRID, PageTile } from '@/components/ui/PageTile'
import { cardFrameClass } from '@/components/ui/cardStyles'
import { GREETING } from '@/lib/greetingModel'
import { keepScene } from '@/lib/localStore'
import { navItemByHref } from '@/lib/nav'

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

  const keep = () => {
    if (kept) return
    keepScene()
    setKept(true)
  }

  return (
    <section aria-labelledby="greeting-explore" data-og-hide>
      <SectionHeading id="greeting-explore" className="mb-6">
        WHILE YOU’RE HERE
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
      <div className={`${cardFrameClass} mt-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <p className="font-semibold text-text-primary">Like the party?</p>
          <p className="text-sm text-text-secondary">Keep the dark theme and the winter lights on as you look around.</p>
          {/* Always in the page, so screen readers hear the message when it arrives. */}
          <p role="status" className={kept ? 'text-sm text-text-secondary' : 'sr-only'}>
            {kept ? 'Saved in this browser. End it any time with Party’s over on the DJ stand.' : ''}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {/* Done reads like a copied link: full strength, with a check, and a second click does nothing. */}
          <button type="button" onClick={keep} className={secondaryButtonClass}>
            {kept && <FaCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
            {kept ? 'The party’s coming with you' : 'Bring the party with you'}
          </button>
          <Link href="/" className={secondaryButtonClass}>
            Explore the site
          </Link>
        </div>
      </div>
    </section>
  )
}
