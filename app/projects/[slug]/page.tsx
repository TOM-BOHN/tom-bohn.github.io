import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { figureHtml, getProjectPage, getProjectPages, type ProjectPage } from '@/lib/projectPages'
import { getProjects } from '@/lib/projects'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { formatContentDate, formatPeriod } from '@/lib/dates'
import { hostOf, publisherOf, waybackDate } from '@/lib/sources'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'
import { FigureFallback } from '@/components/projects/FigureFallback'
import { JsonLd } from '@/components/seo/JsonLd'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { ArchiveIcon, ExternalIcon, NewTabHint } from '@/components/ui/icons'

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

const STATUS_LABEL: Record<ProjectPage['status'], string> = {
  active: 'Active',
  shipped: 'Shipped',
  archived: 'Archived',
  retired: 'Retired',
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await Promise.resolve(params)
  const [page, projects, allPages] = await Promise.all([getProjectPage(slug), getProjects(), getProjectPages()])
  if (!page) notFound()

  const theme = projects.themes.find((t) => t.id === page.theme)
  const period = formatPeriod(page.start, page.end)
  // Other case studies in the same theme, so a reader can keep going without the index.
  const siblings = allPages.filter((other) => other.theme === page.theme && other.slug !== page.slug)
  const gallery = page.archive.filter((asset) => asset.src !== page.hero)

  const facts: { label: string; value: string }[] = [
    { label: 'Status', value: STATUS_LABEL[page.status] },
    ...(period ? [{ label: 'Period', value: period }] : []),
    ...(page.role ? [{ label: 'Role', value: page.role }] : []),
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
            {page.heroFigure ? (
              <div dangerouslySetInnerHTML={{ __html: figureHtml(page.heroFigure, { hero: true }) }} />
            ) : (
              page.hero && (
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

            {page.links.length > 0 && (
              <section className="mt-14" aria-labelledby="sources-heading">
                <h2 id="sources-heading" className="text-2xl font-semibold text-text-primary mb-1">
                  Sources
                </h2>
                <p className="text-sm text-text-secondary mb-5">
                  The public material this page is based on. Each source also has a saved copy on the
                  Internet Archive, in case the original changes or disappears.
                </p>
                <ol className="source-list">
                  {page.links.map((link) => {
                    const archivedOn = waybackDate(link.archived)
                    return (
                      <li key={link.url} className="source-item">
                        <div className="min-w-0">
                          <p className="source-publisher">{publisherOf(link.url)}</p>
                          <p className="source-title">{link.label}</p>
                        </div>
                        <div className="source-actions">
                          {link.offline ? (
                            <span className="source-btn source-btn-disabled">Original offline</span>
                          ) : (
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="source-btn">
                              Read original<span className="sr-only">: {link.label}</span>
                              <ExternalIcon />
                              <NewTabHint />
                            </a>
                          )}
                          {link.archived && (
                            <a
                              href={link.archived}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="source-btn source-btn-archive"
                              title="Saved copy on the Internet Archive (web.archive.org)"
                            >
                              <ArchiveIcon />
                              {archivedOn ? `Archived ${archivedOn}` : 'Archived copy'}
                              <span className="sr-only"> of {link.label} on the Internet Archive</span>
                              <NewTabHint />
                            </a>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </section>
            )}

            {gallery.length > 0 && (
              <section className="mt-12" aria-labelledby="archive-heading">
                <h2 id="archive-heading" className="text-xl font-semibold text-text-primary mb-1">
                  Archive
                </h2>
                <p className="text-sm text-text-secondary mb-4">
                  Images and screenshots captured into this site, so they outlive the original source.
                </p>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {gallery.map((asset) => (
                    <li key={asset.sha256}>
                      <figure className="h-full overflow-hidden rounded-xl border border-border bg-bg-secondary flex flex-col">
                        <a href={asset.src} target="_blank" rel="noopener noreferrer" className="block bg-bg-primary">
                          <NewTabHint />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.src}
                            alt={asset.caption || `${asset.kind} of ${page.title}`}
                            loading="lazy"
                            className="w-full aspect-video object-contain"
                          />
                        </a>
                        <figcaption className="p-3 text-sm text-text-secondary border-t border-border">
                          {asset.caption && <span className="block text-text-primary">{asset.caption}</span>}
                          <span className="font-mono text-xs">
                            {asset.kind === 'screenshot' ? 'Screenshot' : 'Image'} · captured{' '}
                            {formatContentDate(asset.capturedAt, 'short')}
                            {/^https?:/.test(asset.sourceUrl) && <> · from {hostOf(asset.sourceUrl)}</>}
                          </span>
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 self-start space-y-6 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
            <dl className="glass-card rounded-xl p-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="font-mono text-xs uppercase tracking-wider text-text-secondary pt-0.5">{fact.label}</dt>
                  <dd className="text-text-primary">{fact.value}</dd>
                </div>
              ))}
            </dl>

            {page.stack.length > 0 && (
              <div className="glass-card rounded-xl p-5">
                <h2 className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-3">Stack</h2>
                <ul className="flex flex-wrap gap-2">
                  {page.stack.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-text-primary"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {siblings.length > 0 && (
              <nav className="glass-card rounded-xl p-5" aria-labelledby="siblings-heading">
                <h2 id="siblings-heading" className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-3">
                  More in {theme?.title ?? 'this theme'}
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
                {page.links.length > 0 && (
                  <a
                    href="#sources-heading"
                    className="mt-4 block border-t border-border pt-3 text-sm text-text-secondary hover:text-accent-orange transition-colors"
                  >
                    {page.links.length} external source{page.links.length === 1 ? '' : 's'} ↓
                  </a>
                )}
              </nav>
            )}
          </aside>
        </div>
      </article>
    </PageShell>
  )
}
