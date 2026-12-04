import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { figureHtml, getProjectPage, getProjectPages } from '@/lib/projectPages'
import { getProjects } from '@/lib/projects'
import { relatedProjects } from '@/lib/relatedProjects'
import { projectStatusLabel } from '@/lib/projectStatus'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { formatPeriod } from '@/lib/dates'
import { plural } from '@/lib/format'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'
import { FigureFallback } from '@/components/projects/FigureFallback'
import { JsonLd } from '@/components/seo/JsonLd'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { ArchiveGallery } from '@/components/projects/ArchiveGallery'
import { ProjectFacts } from '@/components/projects/ProjectFacts'
import { SourceList } from '@/components/projects/SourceList'

export const dynamicParams = false

type Params = Promise<{ slug: string }> | { slug: string }

export async function generateStaticParams() {
  const pages = await getProjectPages()
  return pages.map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const page = await getProjectPage(slug)
  if (!page) return {}
  return pageMetadata({
    title: page.title,
    description: page.summary,
    path: `/projects/${page.slug}/`,
    type: 'article',
    ...(page.hero ? { image: { url: page.hero, alt: page.heroAlt || page.title } } : {}),
  })
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await Promise.resolve(params)
  const [page, projects, allPages] = await Promise.all([getProjectPage(slug), getProjects(), getProjectPages()])
  if (!page) notFound()

  const theme = projects.themes.find((t) => t.id === page.theme)
  const period = formatPeriod(page.start, page.end)
  // The most similar case studies (TF-IDF over title, summary, stack and body), so a reader can keep
  // going without the index. Pages already linked under "On this site" are left out.
  const linkedSlugs = page.related
    .map((link) => link.href.match(/^\/projects\/([^/]+)\/?$/)?.[1])
    .filter((slug): slug is string => Boolean(slug))
  const siblings = relatedProjects(page, allPages, { limit: 5, exclude: linkedSlugs })
  const gallery = page.archive.filter((asset) => asset.src !== page.hero)

  const facts: { label: string; value: string }[] = [
    { label: 'Status', value: projectStatusLabel(page.status) },
    ...(period ? [{ label: 'Period', value: period }] : []),
    ...(page.role ? [{ label: 'Role', value: page.role }] : []),
    ...(page.course ? [{ label: 'Course', value: page.course }] : []),
    ...(theme ? [{ label: 'Theme', value: theme.title }] : []),
  ]

  return (
    <PageShell>
      <FigureFallback />
      <JsonLd
        data={{
          '@type': 'CreativeWork',
          name: page.title,
          description: page.summary,
          url: absoluteUrl(`/projects/${page.slug}/`),
          ...(page.hero ? { image: absoluteUrl(page.hero) } : {}),
          author: PERSON_JSON_LD,
        }}
      />
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        titleAsLabel
        actions={
          <Link href="/projects/" className={secondaryButtonClass}>
            <span aria-hidden="true">←</span> All projects
          </Link>
        }
      />

      <article className="fade-in-up fade-in-up-delay-1">
        <header className="mb-8 max-w-3xl">
          {theme && (
            <p className="mb-3 font-mono text-xs uppercase tracking-widest text-accent-orange">{theme.title}</p>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-text-primary text-balance">
            {page.title}
          </h1>
          {page.summary && <p className="mt-3 text-lg text-text-secondary leading-relaxed">{page.summary}</p>}
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            {/* On small screens the sidebar falls below the whole write-up, so show the key facts up front. */}
            <ProjectFacts facts={facts} stack={page.stack} repo={page.repo} className="mb-8 lg:hidden" />

            {page.heroFigure ? (
              <div dangerouslySetInnerHTML={{ __html: figureHtml(page.heroFigure, { hero: true }) }} />
            ) : (
              page.hero && !page.heroIsCard && (
                <figure className="mb-8 overflow-hidden rounded-xl border border-border bg-bg-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={page.hero}
                    alt={page.heroAlt || ''}
                    className="mx-auto w-full h-auto max-h-112 object-contain"
                  />
                  {page.heroAlt && (
                    <figcaption className="px-4 py-2 text-center text-sm text-text-secondary border-t border-border">
                      {page.heroAlt}
                    </figcaption>
                  )}
                </figure>
              )
            )}

            <div
              className="blog-content text-text-primary"
              dangerouslySetInnerHTML={{ __html: page.contentHtml }}
            />

            <SourceList links={page.links} />
            <ArchiveGallery assets={gallery} title={page.title} />
          </div>

          <aside className="lg:sticky lg:top-24 self-start space-y-6 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
            <ProjectFacts facts={facts} stack={page.stack} repo={page.repo} className="hidden lg:block" />

            {siblings.length > 0 && (
              <nav className="glass-card rounded-xl p-5" aria-labelledby="siblings-heading">
                <h2 id="siblings-heading" className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-3">
                  Related projects
                </h2>
                <ul className="space-y-3 text-sm">
                  {siblings.map((other) => (
                    <li key={other.slug}>
                      <Link href={`/projects/${other.slug}/`} className="text-link hover:text-link-hover font-medium">
                        {other.title}
                      </Link>
                      {formatPeriod(other.start, other.end) && (
                        <span className="block text-xs text-text-secondary">{formatPeriod(other.start, other.end)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {page.related.length > 0 && (
              <nav className="glass-card rounded-xl p-5" aria-labelledby="related-heading">
                <h2 id="related-heading" className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-3">
                  On this site
                </h2>
                <ul className="space-y-2 text-sm">
                  {page.related.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-link hover:text-link-hover font-medium">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {page.links.length > 0 && (
              <a
                href="#sources-heading"
                className="block text-sm text-text-secondary hover:text-accent-orange transition-colors px-1"
              >
                {plural(page.links.length, 'external source')}
                {page.links.some((link) => link.archived) ? ', with archived copies' : ''} ↓
              </a>
            )}
          </aside>
        </div>
      </article>
    </PageShell>
  )
}
