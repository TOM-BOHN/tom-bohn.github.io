'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import type { ProjectPageCard, ProjectTheme as ProjectThemeType } from '@/lib/projects'
import { ProjectArtifact } from './ProjectArtifact'

interface ProjectThemeProps {
  theme: ProjectThemeType
  /** Child project pages (content/projects) that belong to this theme. */
  pages?: ProjectPageCard[]
  isExpanded?: boolean
  onToggle?: () => void
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

export function ProjectTheme({ theme, pages = [], isExpanded: controlledExpanded, onToggle }: ProjectThemeProps) {
  const [internalExpanded, setInternalExpanded] = useState(true)
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')
  const panelId = `project-theme-${theme.id}`

  const handleToggle = () => {
    if (onToggle) {
      onToggle()
    } else {
      setInternalExpanded(!internalExpanded)
    }
  }

  const counts = [
    pages.length > 0 ? plural(pages.length, 'project') : null,
    theme.artifacts.length > 0 ? plural(theme.artifacts.length, 'item') : null,
  ].filter(Boolean)

  return (
    <section className="border-2 border-border rounded-lg bg-bg-secondary overflow-hidden">
      <h2>
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          className="w-full px-4 py-4 flex items-start gap-3 hover:bg-bg-primary transition-colors text-left"
        >
          <span className="flex items-center h-8 shrink-0" aria-hidden="true">
            <svg
              className={`w-5 h-5 text-accent transition-transform duration-300 ${isExpanded ? 'rotate-45' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </span>
          <span className="flex-1 min-w-0">
            <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-2xl font-semibold text-text-primary">{theme.title}</span>
              {counts.length > 0 && (
                <span className="font-mono text-xs uppercase tracking-wider text-text-secondary">
                  {counts.join(' · ')}
                </span>
              )}
            </span>
            {/* Collapsed: a one-line preview so the page isn't a list of bare titles. */}
            {theme.description && !isExpanded && (
              <span className="mt-1 text-sm text-text-secondary line-clamp-1">{theme.description}</span>
            )}
          </span>
        </button>
      </h2>
      <div
        id={panelId}
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: typeof height === 'number' ? `${height}px` : 'none' }}
      >
        <div ref={contentRef} className="pr-4 pb-4 pl-12">
          {theme.description && <p className="text-text-secondary mb-4 leading-relaxed">{theme.description}</p>}

          {pages.length > 0 && (
            <div className="mb-5 grid gap-3 md:grid-cols-2">
              {pages.map((page) => (
                <Link
                  key={page.slug}
                  href={`/projects/${page.slug}/`}
                  className="group flex gap-4 rounded-lg border border-accent-orange/40 bg-bg-primary p-3 hover:border-accent-orange transition-colors"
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
                      className="h-20 w-28 shrink-0 rounded-md border border-border object-cover bg-bg-secondary"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="font-mono text-[0.7rem] uppercase tracking-widest text-accent-orange">
                      Project · {page.status}
                    </span>
                    <span className="block text-lg font-semibold text-text-primary group-hover:text-accent-orange transition-colors">
                      {page.title} <span aria-hidden="true">→</span>
                    </span>
                    <span className="text-sm text-text-secondary line-clamp-2">{page.summary}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          {theme.artifacts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {theme.artifacts.map((artifact) => (
                <ProjectArtifact key={artifact.id} artifact={artifact} />
              ))}
            </div>
          ) : (
            pages.length === 0 && <p className="text-text-secondary italic text-sm">No artifacts available yet.</p>
          )}
        </div>
      </div>
    </section>
  )
}
