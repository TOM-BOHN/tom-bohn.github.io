'use client'

import type { ProjectPageCard, ProjectTheme } from '@/lib/projects'
import { ProjectTheme as ProjectThemeComponent } from './ProjectTheme'

interface ProjectsSectionProps {
  themes: ProjectTheme[]
  pagesByTheme: Record<string, ProjectPageCard[]>
  expandedThemes: Set<string>
  onToggleTheme: (id: string) => void
}

export function ProjectsSection({
  themes,
  pagesByTheme,
  expandedThemes,
  onToggleTheme,
}: ProjectsSectionProps) {
  if (themes.length === 0) {
    return (
      <div className="text-center py-12 border border-border rounded-lg bg-bg-secondary">
        <p className="text-text-secondary mb-4">No projects listed yet.</p>
        <p className="text-text-secondary text-sm">
          Projects will appear here once added.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {themes.map((theme) => (
        <ProjectThemeComponent
          key={theme.id}
          theme={theme}
          pages={pagesByTheme[theme.id] || []}
          isExpanded={expandedThemes.has(theme.id)}
          onToggle={() => onToggleTheme(theme.id)}
        />
      ))}
    </div>
  )
}
