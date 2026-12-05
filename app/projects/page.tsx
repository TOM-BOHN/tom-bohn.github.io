import type { Metadata } from 'next'
import { getProjects } from '@/lib/projects'
import type { ProjectPageCard } from '@/lib/projectModel'
import { getProjectPages } from '@/lib/projectPages'
import { formatPeriod } from '@/lib/dates'
import { pageMetadata } from '@/lib/site'
import { ProjectsPageWrapper } from '@/components/projects/ProjectsPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Projects',
  path: '/projects/',
  description:
    'Case studies of products Thomas Bohn has led at Salesforce, including the Customer Success Score, Technical Health Score, and Salesforce Health Insights, plus data science and deep learning projects from his MS at CU Boulder, each with its sources.',
})

export default function Projects() {
  const projectsData = getProjects()
  const pages = getProjectPages()

  const themeTier = new Map(projectsData.themes.map((theme) => [theme.id, theme.timeline ?? 'minor']))
  const pagesByTheme: Record<string, ProjectPageCard[]> = {}
  for (const page of pages) {
    const card: ProjectPageCard = {
      slug: page.slug,
      title: page.title,
      summary: page.summary,
      status: page.status,
      hero: page.hero,
      period: formatPeriod(page.start, page.end),
      start: page.start,
      end: page.end,
      stack: page.stack,
      tier: page.timeline ?? themeTier.get(page.theme) ?? 'minor',
    }
    ;(pagesByTheme[page.theme] ||= []).push(card)
  }

  return <ProjectsPageWrapper themes={projectsData.themes} pagesByTheme={pagesByTheme} />
}
