import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProjectPage, getProjectPages } from '@/lib/projectPages'
import {
  figureHtml,
  projectStatusLabel,
  projectThemePath,
  projectPath,
  projectSlugFromPath,
  stackKeywords,
  type ProjectHero,
} from '@/lib/projectModel'
import { getProjects } from '@/lib/projects'
import { relatedProjects } from '@/lib/relatedProjects'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { formatPeriod } from '@/lib/dates'
import { plural } from '@/lib/format'
import { absoluteUrl, pageMetadata, PERSON_JSON_LD } from '@/lib/site'
import { FigureFallback } from '@/components/projects/FigureFallback'
import { JsonLd } from '@/components/seo/JsonLd'
import { focusRingClass, secondaryButtonClass, textLinkSmClass } from '@/components/ui/buttonStyles'
import { ShareButton } from '@/components/share/ShareButton'
import { DetailColumns, DetailHeader, DetailMetaBar, HeroFigure, RelatedLinkList } from '@/components/ui/DetailPage'
import { TitledCard } from '@/components/ui/TitledCard'
import { eyebrowClass } from '@/components/ui/textStyles'
import { ArchiveGallery } from '@/components/projects/ArchiveGallery'
import { ProjectFacts, type ProjectFact } from '@/components/projects/ProjectFacts'
import { SourceList } from '@/components/projects/SourceList'

export const dynamicParams = false

type Params = Promise<{ slug: string }> | { slug: string }

export function generateStaticParams() {
  const pages = getProjectPages()
  return pages.map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await Promise.resolve(params)
  const page = getProjectPage(slug)
  if (!page) return {}
  return pageMetadata({
    title: page.title,
    description: page.summary,
    path: projectPath(page.slug),
    type: 'article',
    ...(page.hero ? { image: { url: page.hero.src, alt: page.hero.alt || page.title } } : {}),
  })
}

/**
 * The lead image: a publisher figure carries its own credit; a plain hero shows
 * its description as the caption; the generated title card isn't shown here.
 */
function ProjectHeroFigure({ hero }: { hero: ProjectHero }) {
  switch (hero.kind) {
    case 'figure':
      return <div dangerouslySetInnerHTML={{ __html: figureHtml(hero.figure, { hero: true }) }} />
    case 'image':
      return <HeroFigure src={hero.src} caption={hero.alt} />
    case 'card':
      return null
  }
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await Promise.resolve(params)
  const page = getProjectPage(slug)
  const projects = getProjects()
  const allPages = getProjectPages()
  if (!page) notFound()

  const theme = projects.themes.find((t) => t.id === page.theme)
  const period = formatPeriod(page.start, page.end)
  // The most similar case studies (TF-IDF over title, summary, stack and body), so a reader can keep
  // going without the index. Pages already linked under "On this site" are left out.
  const linkedSlugs = page.related.flatMap((link) => projectSlugFromPath(link.href) ?? [])
  const siblings = relatedProjects(page, allPages, { limit: 5, exclude: linkedSlugs })
  const gallery = page.archive.filter((asset) => asset.src !== page.hero?.src)
  // Stack chips link to /projects/ filtered by that item, when the filter offers it.
  const linkedStack = new Set(stackKeywords(allPages).map(([keyword]) => keyword))

  const facts: ProjectFact[] = [
    { label: 'Status', value: projectStatusLabel(page.status) },
    ...(period ? [{ label: 'Period', value: period }] : []),
    ...(page.role ? [{ label: 'Role', value: page.role }] : []),
    ...(page.course ? [{ label: 'Course', value: page.course }] : []),
    ...(theme ? [{ label: 'Theme', value: theme.title, href: projectThemePath(theme.id) }] : []),
  ]

  return (
    <PageShell>
      <FigureFallback />
      <JsonLd
        data={{
          '@type': 'CreativeWork',
          name: page.title,
          description: page.summary,
          url: absoluteUrl(projectPath(page.slug)),
          ...(page.hero ? { image: absoluteUrl(page.hero.src) } : {}),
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
          eyebrow={
            theme && (
              <p className={`${eyebrowClass} text-accent-orange-text`}>
                <Link href={projectThemePath(theme.id)} className={`rounded-sm hover:underline ${focusRingClass}`}>
                  {theme.title}
                </Link>
              </p>
            )
          }
        >
          <DetailMetaBar>
            <ShareButton title={page.title} />
          </DetailMetaBar>
        </DetailHeader>

        <DetailColumns
          sidebarLabel="Project sidebar"
          sidebar={
            <>
              <ProjectFacts
                facts={facts}
                stack={page.stack}
                stackKeywords={linkedStack}
                repo={page.repo}
                className="hidden lg:block"
              />

              {siblings.length > 0 && (
                <TitledCard id="siblings-heading" title="Related projects">
                  <RelatedLinkList
                    links={siblings.map((other) => ({
                      href: projectPath(other.slug),
                      label: other.title,
                      meta: formatPeriod(other.start, other.end),
                    }))}
                  />
                </TitledCard>
              )}

              {page.related.length > 0 && (
                <TitledCard id="related-heading" title="On this site">
                  <RelatedLinkList links={page.related} />
                </TitledCard>
              )}
              {page.links.length > 0 && (
                // Wide screens only: on phones the sidebar comes after the Sources.
                <a href="#sources-heading" className={`${textLinkSmClass} hidden px-1 lg:inline-flex`}>
                  <span>
                    {plural(page.links.length, 'external source')}
                    {page.links.some((link) => link.archived) ? ', with archived copies' : ''}
                  </span>
                  <span aria-hidden="true">↓</span>
                </a>
              )}
            </>
          }
        >
          {/* On small screens the sidebar falls below the whole write-up, so show the key facts up front. */}
          <ProjectFacts
            facts={facts}
            stack={page.stack}
            stackKeywords={linkedStack}
            repo={page.repo}
            className="mb-8 lg:hidden"
          />

          {page.hero && <ProjectHeroFigure hero={page.hero} />}

          <div className="blog-content text-text-primary" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />

          <SourceList links={page.links} />
          <ArchiveGallery assets={gallery} title={page.title} />
        </DetailColumns>
      </article>
    </PageShell>
  )
}
