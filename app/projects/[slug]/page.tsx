import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProjectPage, getProjectPages, type ProjectPage } from '@/lib/projectPages'
import { getProjects } from '@/lib/projects'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { formatContentDate } from '@/lib/dates'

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
            {page.hero && (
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
            )}

            <div
              className="blog-content text-text-primary"
              dangerouslySetInnerHTML={{ __html: page.contentHtml }}
            />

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

            {(page.links.length > 0 || page.related.length > 0) && (
              <div className="glass-card rounded-xl p-5">
                <h2 className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-3">Links</h2>
                <ul className="space-y-2 text-sm">
                  {page.links.map((link) => (
                    <li key={link.url}>
                      {link.offline ? (
                        <span className="text-text-secondary">
                          <span className="line-through">{link.label}</span>{' '}
                          <span className="text-xs">(offline{link.archived ? '' : '; see Archive'})</span>
                        </span>
                      ) : (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link hover:text-link-hover font-medium"
                        >
                          {link.label} <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      {link.archived && (
                        <a
                          href={link.archived}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 block font-mono text-xs text-text-secondary hover:text-accent-orange transition-colors"
                        >
                          ⟩ archived copy<span className="sr-only"> of {link.label}</span>
                        </a>
                      )}
                    </li>
                  ))}
                  {page.related.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-link hover:text-link-hover font-medium">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </article>
    </PageShell>
  )
}
