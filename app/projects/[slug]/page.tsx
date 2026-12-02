import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProjectPage, getProjectPages, type ProjectPage } from '@/lib/projectPages'
import { getProjects } from '@/lib/projects'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { formatContentDate } from '@/lib/dates'
import { FigureFallback } from '@/components/projects/FigureFallback'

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
  return {
    title: page.title,
    description: page.summary,
    alternates: { canonical: `/projects/${page.slug}/` },
    openGraph: {
      title: page.title,
      description: page.summary,
      url: `/projects/${page.slug}/`,
      ...(page.hero ? { images: [{ url: page.hero, alt: page.heroAlt || page.title }] } : {}),
    },
  }
}

const STATUS_LABEL: Record<ProjectPage['status'], string> = {
  active: 'Active',
  shipped: 'Shipped',
  archived: 'Archived',
  retired: 'Retired',
}

function formatMonth(value?: string): string | undefined {
  if (!value) return undefined
  // Accept YYYY-MM or YYYY-MM-DD.
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value
  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'this site'
  }
}

const PUBLISHERS: Record<string, string> = {
  'trailhead.salesforce.com': 'Trailhead',
  'help.salesforce.com': 'Salesforce Help',
  'engineering.salesforce.com': 'Salesforce Engineering',
  'tsia.com': 'TSIA',
  'youtube.com': 'YouTube',
  'medium.com': 'Medium',
  'salesforce.com': 'Salesforce',
  'salesforce.vidyard.com': 'Salesforce Video',
}

function publisherOf(url: string): string {
  const host = hostOf(url)
  return PUBLISHERS[host] || host
}

/** "Dec 2, 2026" from a web.archive.org/web/<YYYYMMDDhhmmss>/ URL. */
function waybackDate(url?: string): string | undefined {
  const stamp = /web\.archive\.org\/web\/(\d{4})(\d{2})(\d{2})/.exec(url || '')
  return stamp ? formatContentDate(`${stamp[1]}-${stamp[2]}-${stamp[3]}`, 'short') : undefined
}

function ExternalIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
    </svg>
  )
}

function ArchiveIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M5 7l1 12a1 1 0 001 1h10a1 1 0 001-1l1-12M9 11h6M6 4h12l2 3H4l2-3z" />
    </svg>
  )
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await Promise.resolve(params)
  const [page, projects] = await Promise.all([getProjectPage(slug), getProjects()])
  if (!page) notFound()

  const theme = projects.themes.find((t) => t.id === page.theme)
  const period = [formatMonth(page.start), page.end ? formatMonth(page.end) : page.start ? 'Present' : undefined]
    .filter(Boolean)
    .join(' – ')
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
      <PageHeader
        title="PROJECTS"
        spacing="compact"
        titleAsLabel
        actions={
          <Link
            href="/projects/"
            className="inline-flex h-9 items-center gap-2 px-3 whitespace-nowrap bg-btn-secondary text-btn-secondary-text border border-btn-secondary-border rounded-sm hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover transition-colors text-sm font-semibold"
          >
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
              <figure
                data-figure
                className="project-figure project-figure-hero mb-8 overflow-hidden rounded-xl border border-border bg-bg-secondary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.heroFigure.src}
                  alt={page.heroFigure.alt}
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  className="mx-auto w-full h-auto max-h-120 object-contain"
                />
                <p className="project-figure-missing">
                  This image is no longer available from {page.heroFigure.credit}.
                  {page.heroFigure.archived && (
                    <>
                      {' '}
                      <a href={page.heroFigure.archived} target="_blank" rel="noopener noreferrer">
                        See the archived source
                      </a>
                      .
                    </>
                  )}
                </p>
                <figcaption>
                  {page.heroFigure.caption && <span>{page.heroFigure.caption}</span>}
                  <span className="project-figure-credit">
                    Image:{' '}
                    {page.heroFigure.source ? (
                      <a href={page.heroFigure.source} target="_blank" rel="noopener noreferrer">
                        {page.heroFigure.credit}
                      </a>
                    ) : (
                      page.heroFigure.credit
                    )}
                  </span>
                </figcaption>
              </figure>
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
