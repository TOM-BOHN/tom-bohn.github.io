'use client'

import Link from 'next/link'
import { useState } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { disabledControlClass, primaryButtonClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { cardLinkClass, linkTitleClass } from '@/components/ui/cardStyles'
import { GREETING } from '@/lib/greetingModel'
import { keepScene } from '@/lib/localStore'
import { navItemByHref, type NavItem } from '@/lib/nav'

const PAGES = GREETING.explore.map(navItemByHref).filter((item): item is NavItem => Boolean(item))

/** Nav blurbs are lowercase fragments; on a tile they start a sentence. */
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * After the greeting: a few pages to visit next (blurbs from lib/nav.ts),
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
    <section aria-labelledby="greeting-explore">
      <SectionHeading id="greeting-explore" className="mb-6">
        WHILE YOU’RE HERE
      </SectionHeading>
      <ul className="grid gap-4 sm:grid-cols-2">
        {PAGES.map((page) => (
          <li key={page.href}>
            <Link href={page.href} className={`${cardLinkClass} flex h-full flex-col gap-1`}>
              <span className={linkTitleClass}>{page.label}</span>
              {page.blurb && <span className="text-sm text-text-secondary">{sentence(page.blurb)}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-text-secondary">
        Like the party? Keep the dark theme and the winter lights on as you look around.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <Link href="/" className={primaryButtonClass}>
          Explore the site
        </Link>
        <button
          type="button"
          onClick={keep}
          aria-disabled={kept || undefined}
          className={`${secondaryButtonClass} ${disabledControlClass}`}
        >
          {kept ? 'The party’s coming with you' : 'Bring the party with you'}
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-text-secondary">
        {kept ? 'Saved in this browser. End it any time with Party’s over on the DJ stand.' : ''}
      </p>
    </section>
  )
}
