'use client'

import Link from 'next/link'
import type { ProjectPageCard, ProjectTheme as ProjectThemeData } from '@/lib/projects'
import { projectStatusLabel } from '@/lib/projectStatus'
import { plural } from '@/lib/format'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { ProjectArtifact } from './ProjectArtifact'
import { HEADER_SCROLL_MT } from '@/components/ui/scrollOffsets'

interface ProjectThemeProps {
  theme: ProjectThemeData
  /** Child project pages (content/projects) that belong to this theme. */
  pages?: ProjectPageCard[]
  isExpanded: boolean
  onToggle: () => void
}

function ProjectCard({ page }: { page: ProjectPageCard }) {
  return (
    <Link
      href={`/projects/${page.slug}/`}
      className="group flex w-full flex-col gap-3 sm:flex-row sm:gap-4 rounded-lg border border-accent-orange/40 bg-bg-primary p-3 hover:border-accent-orange transition-colors"
    >
      {page.hero && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={page.hero}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
          className="aspect-video w-full sm:aspect-auto sm:h-20 sm:w-28 shrink-0 rounded-md border border-border object-cover bg-bg-secondary"
        />
      )}
      <span className="min-w-0">
        <span className="font-mono text-[0.7rem] uppercase tracking-widest text-accent-orange">
          {projectStatusLabel(page.status)}
          {page.period && <span className="text-text-secondary"> · {page.period}</span>}
        </span>
        <span className="block text-lg font-semibold text-text-primary group-hover:text-accent-orange transition-colors">
          {page.title} <span aria-hidden="true">→</span>
        </span>
        <span className="text-sm text-text-secondary line-clamp-2">{page.summary}</span>
      </span>
    </Link>
  )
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
        subtitle={
          <span className="flex flex-col gap-1">
            {counts.length > 0 && (
              <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">{counts.join(' · ')}</span>
            )}
            {/* Collapsed: a one-line preview so the page isn't a list of bare titles. */}
            {theme.description && !isExpanded && (
              <span className="text-sm text-text-secondary line-clamp-1">{theme.description}</span>
            )}
          </span>
        }
        headerClassName="px-4 py-4"
        bodyClassName="pr-4 pb-4 pl-4 sm:pl-12"
      >
        {theme.description && <p className="text-text-secondary mb-4 leading-relaxed">{theme.description}</p>}

        {pages.length > 0 && (
          <ul className="mb-5 grid gap-3 md:grid-cols-2">
            {pages.map((page) => (
              <li key={page.slug} className="flex">
                <ProjectCard page={page} />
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
          pages.length === 0 && <p className="text-text-secondary italic text-sm">No artifacts available yet.</p>
        )}
      </CollapsiblePanel>
    </section>
  )
}
