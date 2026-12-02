import type { Metadata } from 'next'
import { getHubSections } from '@/lib/hub'
import { pageMetadata } from '@/lib/site'
import { HubPageWrapper } from '@/components/hub/HubPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Hub',
  path: '/hub/',
  description:
    'Every place to find Thomas Bohn online: credentials on Credly and Accredible, writing on Medium and Substack, LinkedIn, GitHub, and Trailhead.',
})

export default async function Hub() {
  const sections = await getHubSections()

  return <HubPageWrapper sections={sections} />
}
