import type { Metadata } from 'next'
import { getV2Me } from '@/lib/v2me'
import { pageMetadata } from '@/lib/site'
import { V2MePageWrapper } from '@/components/v2me/V2MePageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'V2ME',
  path: '/v2me/',
  description:
    "A browser-based planner for a yearly V2MOM (Vision, Values, Methods, Obstacles, Measures): edit each section, track progress, and download or upload the plan as JSON.",
})

export default async function V2Me() {
  const v2meData = await getV2Me()

  return <V2MePageWrapper initialData={v2meData} />
}
