'use client'

import Link from 'next/link'
import type { ProjectArtifact as ProjectArtifactType } from '@/lib/projects'
import { formatContentDate } from '@/lib/dates'
import { isRealUrl } from '@/lib/urls'

interface ProjectArtifactProps {
  artifact: ProjectArtifactType
}

const typeLabels: Record<ProjectArtifactType['type'], string> = {
  artifact: 'Artifact',
  deliverable: 'Deliverable',
  phase: 'Phase',
  example: 'Example',
}

// Uses theme-aware tokens (instead of hardcoded Tableau hex values) so these
// badges shift with the active theme like everything else, rather than
// staying frozen at their light-mode colors in dark/Xanga.
const typeColors: Record<ProjectArtifactType['type'], string> = {
  artifact: 'bg-accent/10 text-accent border-accent/20',
  deliverable: 'bg-accent-hover/10 text-accent-hover border-accent-hover/20',
  phase: 'bg-text-secondary/10 text-text-secondary border-text-secondary/20',
  example: 'bg-accent-orange/10 text-accent-orange border-accent-orange/20',
}

export function ProjectArtifact({ artifact }: ProjectArtifactProps) {
  // Prefer the on-site child page; fall back to a real external URL. "#"
  // placeholders render no link at all instead of a dead "View →".
  const projectHref = artifact.project ? `/projects/${artifact.project}/` : undefined
  const externalHref = !projectHref && isRealUrl(artifact.url) ? artifact.url : undefined

  return (
    <div className="border border-border/60 rounded-lg p-3 hover:border-accent hover:shadow-lg transition-all bg-bg-primary h-full flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="text-lg font-semibold text-text-primary flex-1">{artifact.title}</h4>
        <span className={`px-2 py-1 rounded-sm text-xs font-medium border ${typeColors[artifact.type]}`}>
          {typeLabels[artifact.type]}
        </span>
      </div>
      {artifact.description && (
        <p className="text-text-secondary text-sm mb-3 flex-1">{artifact.description}</p>
      )}
      {(artifact.date || projectHref || externalHref) && (
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/60">
          {artifact.date ? (
            <span className="text-text-secondary text-xs">{formatContentDate(artifact.date, 'short')}</span>
          ) : (
            <span />
          )}
          {projectHref && (
            <Link href={projectHref} className="text-accent hover:text-accent-hover underline text-sm font-medium">
              Open project →
            </Link>
          )}
          {externalHref && (
            <a
              href={externalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent-hover underline text-sm font-medium"
            >
              View <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
    </div>
  )
}
