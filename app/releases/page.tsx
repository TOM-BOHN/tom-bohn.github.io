import type { Metadata } from 'next'
import { getReleasesData } from '@/lib/releases'
import { pageMetadata } from '@/lib/site'
import { ReleasesPageWrapper } from '@/components/releases/ReleasesPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Release Notes',
  path: '/releases/',
  description:
    'How thomaslbohn.com has evolved since January 2026: every merged pull request grouped into releases, ranked from milestones to upkeep, with a weekly activity heatmap and filters by area and significance.',
})

export default function Releases() {
  return <ReleasesPageWrapper data={getReleasesData()} />
}
