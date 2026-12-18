import type { Metadata } from 'next'
import { PageShell } from '@/components/PageShell'
import { GreetingCard } from '@/components/greetings/GreetingCard'
import { GREETING, GREETING_PATH } from '@/lib/greetingModel'
import { pageMetadata } from '@/lib/site'

/** Link-only: sent to people, listed in the footer, kept out of search results. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: `Season’s greetings ${GREETING.year}`,
    path: GREETING_PATH,
    description:
      'A holiday card from Tom Bohn: open it to a winter party on his site, with snow, Santa’s sleigh and holiday music.',
    image: GREETING.ogImage,
  }),
  robots: { index: false },
}

export default function GreetingsPage() {
  return (
    <PageShell>
      <GreetingCard />
    </PageShell>
  )
}
