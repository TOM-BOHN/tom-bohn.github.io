import type { Metadata } from 'next'
import { getLinks } from '@/lib/links'
import { pageMetadata } from '@/lib/site'
import { LinksPageWrapper } from '@/components/links/LinksPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Links',
  path: '/links/',
  description:
    'The apps, services, and docs Thomas Bohn uses to build, write, and ship, grouped by workflow from AI and writing to data and DevOps.',
})

export default async function Links() {
  const links = await getLinks()
  const sections = Object.entries(links).map(([title, items]) => ({ id: title, title, links: items }))

  return <LinksPageWrapper sections={sections} />
}
