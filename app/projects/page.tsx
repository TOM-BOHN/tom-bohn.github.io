import type { Metadata } from 'next'
import { getProjects, type ProjectPageCard } from '@/lib/projects'
import { getProjectPages } from '@/lib/projectPages'
import { ProjectsPageWrapper } from '@/components/projects/ProjectsPageWrapper'

export const metadata: Metadata = {
  alternates: { canonical: '/projects/' },
  title: 'Projects',
}

export default async function Projects() {
  const [projectsData, pages] = await Promise.all([getProjects(), getProjectPages()])

  const pagesByTheme: Record<string, ProjectPageCard[]> = {}
  for (const page of pages) {
    const card: ProjectPageCard = {
      slug: page.slug,
      title: page.title,
      summary: page.summary,
      status: page.status,
      hero: page.hero,
    }
    ;(pagesByTheme[page.theme] ||= []).push(card)
  }

  return <ProjectsPageWrapper themes={projectsData.themes} pagesByTheme={pagesByTheme} />
}
