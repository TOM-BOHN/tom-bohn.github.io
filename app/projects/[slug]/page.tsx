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
import { DetailColumns, DetailHeader, HeroFigure, RelatedLinkList, SidebarCard } from '@/components/ui/DetailPage'
import { eyebrowClass } from '@/components/ui/textStyles'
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
        <DetailHeader
          title={page.title}
          lead={page.summary}
          eyebrow={theme && <p className={`${eyebrowClass} text-accent-orange`}>{theme.title}</p>}
        />

        <DetailColumns
          sidebarLabel="Project sidebar"
          sidebar={
            <>
              <ProjectFacts facts={facts} stack={page.stack} repo={page.repo} className="hidden lg:block" />

              {siblings.length > 0 && (
                <SidebarCard id="siblings-heading" title="Related projects">
                  <RelatedLinkList
                    links={siblings.map((other) => ({
                      href: `/projects/${other.slug}/`,
                      label: other.title,
                      meta: formatPeriod(other.start, other.end),
                    }))}
                  />
                </SidebarCard>
              )}

              {page.related.length > 0 && (
                <SidebarCard id="related-heading" title="On this site">
                  <RelatedLinkList links={page.related} />
                </SidebarCard>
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
            </>
          }
        >
          {/* On small screens the sidebar falls below the whole write-up, so show the key facts up front. */}
          <ProjectFacts facts={facts} stack={page.stack} repo={page.repo} className="mb-8 lg:hidden" />

          {/* A publisher figure carries its own credit; a plain hero has none (its alt text is not repeated as a caption). */}
          {page.heroFigure ? (
            <div dangerouslySetInnerHTML={{ __html: figureHtml(page.heroFigure, { hero: true }) }} />
          ) : (
            page.hero && !page.heroIsCard && <HeroFigure src={page.hero} alt={page.heroAlt} />
          )}

          <div className="blog-content text-text-primary" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />

          <SourceList links={page.links} />
          <ArchiveGallery assets={gallery} title={page.title} />
        </DetailColumns>
      </article>
    </PageShell>
  )
}
