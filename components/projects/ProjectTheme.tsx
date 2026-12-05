'use client'

import type { ProjectPageCard, ProjectTheme as ProjectThemeData } from '@/lib/projectModel'
import { plural } from '@/lib/format'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProjectArtifact } from './ProjectArtifact'
import { HEADER_SCROLL_MT } from '@/components/ui/scrollOffsets'
import { ProjectCard } from './ProjectCard'

interface ProjectThemeProps {
  theme: ProjectThemeData
  /** Child project pages (content/projects) that belong to this theme. */
  pages?: ProjectPageCard[]
  isExpanded: boolean
  onToggle: () => void
}

/** One theme: a collapsible panel holding its project pages and any artifacts. */
export function ProjectTheme({ theme, pages = [], isExpanded, onToggle }: ProjectThemeProps) {
  const counts = [
    pages.length > 0 ? plural(pages.length, 'project') : null,
    theme.artifacts.length > 0 ? plural(theme.artifacts.length, 'item') : null,
  ].filter(Boolean)

  return (
    <section id={theme.id} className={HEADER_SCROLL_MT}>
      <CollapsiblePanel
        title={theme.title}
        isExpanded={isExpanded}
        onToggle={onToggle}
        count={counts.join(' · ') || undefined}
        subtitle={
          // Collapsed: a one-line preview so the page isn't a list of bare titles.
          theme.description &&
          !isExpanded && <span className="text-sm text-text-secondary line-clamp-1">{theme.description}</span>
        }
      >
        {theme.description && <p className="text-text-secondary mb-4 leading-relaxed">{theme.description}</p>}

        {pages.length > 0 && (
          <ul className="mb-5 grid gap-3 md:grid-cols-2">
            {pages.map((page) => (
              <li key={page.slug} className="flex">
                <ProjectCard page={page} layout="grid" />
              </li>
            ))}
          </ul>
        )}

        {theme.artifacts.length > 0 ? (
          <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {theme.artifacts.map((artifact) => (
              <li key={artifact.id}>
                <ProjectArtifact artifact={artifact} />
              </li>
            ))}
          </ul>
        ) : (
          pages.length === 0 && <EmptyState variant="inline" title="No artifacts available yet." />
        )}
      </CollapsiblePanel>
    </section>
  )
}
