'use client'

import { useMemo } from 'react'
import type { ProjectPageCard, ProjectTheme as ProjectThemeData } from '@/lib/projects'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { ProjectTheme } from './ProjectTheme'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'

interface ProjectsPageWrapperProps {
  themes: ProjectThemeData[]
  pagesByTheme: Record<string, ProjectPageCard[]>
}

export function ProjectsPageWrapper({ themes, pagesByTheme }: ProjectsPageWrapperProps) {
  const themeIds = useMemo(() => themes.map((theme) => theme.id), [themes])
  // Open by default: the project pages are the point of the page.
  const { isExpanded, toggle, expandAll, collapseAll } = useExpandedSet(themeIds, true)

  return (
    <PageShell>
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        actions={
          themes.length > 1 && (
            <ExpandCollapseControls
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              expandLabel="Expand all themes"
              collapseLabel="Collapse all themes"
            />
          )
        }
        description="Products I've led, grouped by theme. Each project page covers the problem, how the product works, my role, and the public sources it's based on, with archived copies in case the originals move."
      />

      {themes.length === 0 ? (
        <EmptyState title="No projects listed yet." />
      ) : (
        <ScrollReveal>
          <div className="flex flex-col gap-5">
            {themes.map((theme) => (
              <ProjectTheme
                key={theme.id}
                theme={theme}
                pages={pagesByTheme[theme.id] || []}
                isExpanded={isExpanded(theme.id)}
                onToggle={() => toggle(theme.id)}
              />
            ))}
          </div>
        </ScrollReveal>
      )}
    </PageShell>
  )
}
