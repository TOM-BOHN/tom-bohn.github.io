import type { Metadata } from 'next'
import { getProjects } from '@/lib/projects'
import { toProjectCard, type ProjectPageCard } from '@/lib/projectModel'
import { getProjectPages } from '@/lib/projectPages'
import { pageMetadata } from '@/lib/site'
import { ProjectsPageWrapper } from '@/components/projects/ProjectsPageWrapper'

export const metadata: Metadata = pageMetadata({
  title: 'Projects',
  path: '/projects/',
  description:
    'Case studies of products Thomas Bohn has led at Salesforce, including the Customer Success Score, Technical Health Score, and Salesforce Health Insights, plus data science and deep learning projects from his MS at CU Boulder, each with its sources.',
})

export default function Projects() {
  const { themes } = getProjects()
  const themeTier = new Map(themes.map((theme) => [theme.id, theme.timeline]))
  const pagesByTheme: Record<string, ProjectPageCard[]> = {}
  for (const page of getProjectPages()) {
    ;(pagesByTheme[page.theme] ||= []).push(toProjectCard(page, themeTier.get(page.theme)))
  }

  return <ProjectsPageWrapper themes={themes} pagesByTheme={pagesByTheme} />
}
