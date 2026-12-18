import type { Metadata } from 'next'
import { PageShell } from '@/components/PageShell'
import { GreetingCard } from '@/components/greetings/GreetingCard'
import { GREETING, GREETING_PATH } from '@/lib/greetingModel'
import { pageMetadata } from '@/lib/site'

/** Link-only: sent to people, listed in the footer, kept out of search results. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: `${GREETING.eyebrow} ${GREETING.year}`,
    path: GREETING_PATH,
    description: GREETING.pageDescription,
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
