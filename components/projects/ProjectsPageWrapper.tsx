'use client'

import { useState } from 'react'
import type { ProjectPageCard, ProjectTheme } from '@/lib/projects'
import { ProjectsSection } from './ProjectsSection'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'

interface ProjectsPageWrapperProps {
  themes: ProjectTheme[]
  pagesByTheme: Record<string, ProjectPageCard[]>
}

export function ProjectsPageWrapper({ themes, pagesByTheme }: ProjectsPageWrapperProps) {
  const [expandedThemes, setExpandedThemes] = useState<Set<string>>(new Set())

  const toggleTheme = (id: string) => {
    setExpandedThemes((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const expandAll = () => {
    setExpandedThemes(new Set(themes.map((t) => t.id)))
  }

  const collapseAll = () => {
    setExpandedThemes(new Set())
  }

  return (
    <PageShell>
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        actions={
          <ExpandCollapseControls onExpandAll={expandAll} onCollapseAll={collapseAll} />
        }
        description="My work, organized by theme from data management to agentic workflows. Each theme gathers its deliverables, artifacts, examples, and phases, so you can see the finished work and how it came together."
      />

      <ScrollReveal>
        <ProjectsSection
          themes={themes}
          pagesByTheme={pagesByTheme}
          expandedThemes={expandedThemes}
          onToggleTheme={toggleTheme}
        />
      </ScrollReveal>
    </PageShell>
  )
}
