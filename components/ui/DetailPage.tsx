import type { ReactNode } from 'react'
import Link from 'next/link'
import { listLinkClass } from './buttonStyles'
import { eyebrowClass } from './textStyles'

/*
 * The parts a detail page (a blog post, a project) is built from, so both
 * read the same: header, hero, a body column with a sticky sidebar of cards.
 */

/** The page's own h1, with an optional eyebrow above it (topics, theme), a lead under it, and anything after (meta bar). */
export function DetailHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: ReactNode
  title: string
  lead?: string
  children?: ReactNode
}) {
  return (
    <header className="mb-8">
      {eyebrow && <div className="mb-3">{eyebrow}</div>}
      <h1 className="max-w-4xl text-3xl sm:text-4xl font-bold leading-tight text-text-primary text-balance">{title}</h1>
      {lead && <p className="mt-3 max-w-3xl text-lg text-text-secondary leading-relaxed text-balance">{lead}</p>}
      {children}
    </header>
  )
}

/** The lead image. `caption` is visible text for everyone and is never the alt text repeated. */
export function HeroFigure({ src, alt = '', caption }: { src: string; alt?: string; caption?: ReactNode }) {
  return (
    <figure className="mb-8 overflow-hidden rounded-xl border border-border bg-bg-secondary">
      {/* Static export: next/image optimization is off, so a plain img is equivalent. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="mx-auto w-full h-auto max-h-120 object-contain" fetchPriority="high" />
      {caption && (
        <figcaption className="px-4 py-2 text-center text-sm text-text-secondary border-t border-border">{caption}</figcaption>
      )}
    </figure>
  )
}

/** Body column plus a sidebar that sticks on wide screens (scrolling itself if taller than the window) and falls below on phones. */
export function DetailColumns({ children, sidebar, sidebarLabel }: { children: ReactNode; sidebar: ReactNode; sidebarLabel: string }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] xl:gap-12">
      <div className="min-w-0">{children}</div>
      <aside
        className="space-y-6 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1"
        aria-label={sidebarLabel}
      >
        {sidebar}
      </aside>
    </div>
  )
}

/** A sidebar card with an eyebrow heading. A list of links is a `nav`; anything else a `section`. */
export function SidebarCard({
  id,
  title,
  as: Tag = 'nav',
  children,
}: {
  id: string
  title: string
  as?: 'nav' | 'section'
  children: ReactNode
}) {
  return (
    <Tag className="glass-card rounded-xl p-5" aria-labelledby={id}>
      <h2 id={id} className={`${eyebrowClass} text-text-secondary mb-3`}>
        {title}
      </h2>
      {children}
    </Tag>
  )
}

export interface RelatedLink {
  href: string
  label: string
  /** A short line under the link: a period, shared topics. */
  meta?: string
}

/** The link list inside a SidebarCard. */
export function RelatedLinkList({ links }: { links: RelatedLink[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={listLinkClass}>
            {link.label}
          </Link>
          {link.meta && <span className="block text-xs text-text-secondary">{link.meta}</span>}
        </li>
      ))}
    </ul>
  )
}
