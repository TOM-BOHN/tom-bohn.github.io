import type { ReactNode } from 'react'
import { RoleLine } from '@/components/RoleTypewriter'
import { chevronTitleClass } from '@/components/ui/textStyles'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  /** Extra bottom margin; content pages use mb-12, hub-style pages use mb-8. */
  spacing?: 'default' | 'compact'
  /**
   * Render the ⟩ TITLE as a non-heading label. Use on detail pages (a blog
   * post, a project) whose own title should be the page's single <h1>.
   */
  titleAsLabel?: boolean
  children?: ReactNode
}

/**
 * Shared page title block: role typewriter, monospace ⟩ TITLE, optional
 * description and action controls (e.g. expand/collapse).
 */
export function PageHeader({
  title,
  description,
  actions,
  spacing = 'default',
  titleAsLabel = false,
  children,
}: PageHeaderProps) {
  const TitleTag = titleAsLabel ? 'p' : 'h1'
  const marginClass = spacing === 'compact' ? 'mb-8' : 'mb-12'

  return (
    <div className={`${marginClass} fade-in-up`}>
      <RoleLine />
      {/* Wraps on phones so long titles and their actions never collide. */}
      <div className={`flex flex-wrap items-center gap-3 ${actions ? 'justify-between mb-3' : 'mb-4'}`}>
        <TitleTag className={chevronTitleClass}>
          <span className="text-accent-orange" aria-hidden="true">{'⟩'}</span>
          {title}
        </TitleTag>
        {actions && <div className="page-header-actions">{actions}</div>}
      </div>
      {description && (
        <div className="text-text-secondary leading-relaxed">{description}</div>
      )}
      {children}
    </div>
  )
}
