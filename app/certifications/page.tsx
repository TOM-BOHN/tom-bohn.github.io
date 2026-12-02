import type { Metadata } from 'next'
import { getLearningData } from '@/lib/hub'
import { pageMetadata } from '@/lib/site'
import { LearningPageWrapper } from '@/components/hub/LearningPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Learning',
  path: '/certifications/',
  description:
    "Thomas Bohn's degrees, professional certifications by program (Salesforce, Tableau, data governance, agile, and more), and this year's learning goals.",
})

export default async function Learning() {
  const { education = [], accomplished, planning } = await getLearningData()

  return <LearningPageWrapper education={education} accomplished={accomplished} planning={planning} />
}
