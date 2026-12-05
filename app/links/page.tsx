import type { Metadata } from 'next'
import { getLinkSections } from '@/lib/links'
import { pageMetadata } from '@/lib/site'
import { LinksPageWrapper } from '@/components/links/LinksPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Links',
  path: '/links/',
  description:
    'The apps, services, and docs Thomas Bohn uses to build, write, and ship, grouped by workflow from AI and writing to data and DevOps.',
})

export default function Links() {
  return <LinksPageWrapper sections={getLinkSections()} />
}
