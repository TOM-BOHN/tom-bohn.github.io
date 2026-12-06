'use client'

import { projectPath, type ProjectArtifact as ProjectArtifactType } from '@/lib/projectModel'
import { formatContentDate } from '@/lib/dates'
import { isRealUrl } from '@/lib/urls'
import { SmartLink } from '@/components/ui/SmartLink'
import { ArrowRightIcon } from '@/components/ui/icons'
import { textLinkSmClass } from '@/components/ui/buttonStyles'
import { cardClass, dividerClass } from '@/components/ui/cardStyles'
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge'

interface ProjectArtifactProps {
  artifact: ProjectArtifactType
}

const typeLabels: Record<ProjectArtifactType['type'], string> = {
  artifact: 'Artifact',
  deliverable: 'Deliverable',
  phase: 'Phase',
  example: 'Example',
}

const typeTones: Record<ProjectArtifactType['type'], StatusTone> = {
  artifact: 'accent',
  deliverable: 'accent',
  phase: 'neutral',
  example: 'orange',
}

export function ProjectArtifact({ artifact }: ProjectArtifactProps) {
  // Prefer the on-site child page; fall back to a real external URL. "#"
  // placeholders render no link at all instead of a dead "View →".
  const link = artifact.project
    ? { href: projectPath(artifact.project), label: 'Open project' }
    : isRealUrl(artifact.url)
      ? { href: artifact.url, label: 'View' }
      : undefined

  return (
    <div className={`${cardClass} h-full flex flex-col`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-lg font-semibold text-text-primary flex-1">{artifact.title}</h3>
        <StatusBadge tone={typeTones[artifact.type]}>{typeLabels[artifact.type]}</StatusBadge>
      </div>
      {artifact.description && (
        <p className="text-text-secondary text-sm mb-3 flex-1">{artifact.description}</p>
      )}
      {(artifact.date || link) && (
        <div className={`${dividerClass} border-border/60 flex items-center justify-between mt-auto pt-2`}>
          {artifact.date ? (
            <span className="text-text-secondary text-xs">{formatContentDate(artifact.date, 'short')}</span>
          ) : (
            <span />
          )}
          {link && (
            <SmartLink href={link.href} className={textLinkSmClass}>
              {link.label}
              <span className="sr-only">: {artifact.title}</span>
              <ArrowRightIcon />
            </SmartLink>
          )}
        </div>
      )}
    </div>
  )
}
