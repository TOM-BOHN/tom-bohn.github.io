import Link from 'next/link'
import type { Metadata } from 'next'
import { FaChartLine, FaGithub, FaMedium } from 'react-icons/fa'
import mediumHomepage from '@/data/medium-homepage.json'
import featuredRepos from '@/data/featured-repos.json'
import { getBlogPosts } from '@/lib/blog'
import { blogPostPath, splitTitle } from '@/lib/blogModel'
import { navItems } from '@/lib/nav'
import { projectPath, repoKey, repoSlugFromUrl } from '@/lib/projectModel'
import { getProjectPages } from '@/lib/projectPages'
import { SITE, pageMetadata } from '@/lib/site'
import { PageShell } from '@/components/PageShell'
import { ScrollReveal } from '@/components/ScrollReveal'
import { DiscoModeCard } from '@/components/home/DiscoModeCard'
import { ProfileHero } from '@/components/home/ProfileHero'
import { ThemeModeCard } from '@/components/home/ThemeModeCard'
import { WorkCard } from '@/components/home/WorkCard'
import { AccentCard } from '@/components/ui/AccentCard'
import { LabeledList, type LabeledItem } from '@/components/ui/LabeledList'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { IconHeading } from '@/components/ui/IconBadge'
import { textLinkClass } from '@/components/ui/buttonStyles'
import { JoinVipButton } from '@/components/ui/ctaButtons'
import { ArrowRightIcon, CodeIcon, LockIcon, LockOpenIcon } from '@/components/ui/icons'

export const metadata: Metadata = pageMetadata({ description: SITE.description, path: '/' })

export default function Home() {
  // Featured Medium articles link to their on-site summary when the post has
  // been synced into content/blog, so visitors stay on the site to skim first.
  // Like the repos below: a short name as the link, the rest as its description.
  const postsBySlug = new Map(getBlogPosts().map((post) => [post.slug, post]))
  const articles: LabeledItem[] = (mediumHomepage.featuredArticles ?? []).map((article) => {
    const post = postsBySlug.get(article.slug)
    const { title, subtitle } = splitTitle(article.title)
    return { href: post ? blogPostPath(article.slug) : article.url, label: title, body: subtitle ?? post?.subtitle }
  })
  const mediumProfileUrl = mediumHomepage.profileUrl || SITE.mediumUrl
  // Featured repos link to their project write-up when one exists, the same way.
  const projectPages = getProjectPages()
  const pageByRepo = new Map(
    projectPages.flatMap((page) => (page.repo ? [[repoKey(page.repo), projectPath(page.slug)] as const] : [])),
  )
  const repos: LabeledItem[] = featuredRepos.repos.map((repo) => {
    const slug = repoSlugFromUrl(repo.url)
    return {
      href: (slug && pageByRepo.get(repoKey(slug))) || repo.url,
      label: repo.title,
      body: repo.description,
    }
  })
  // Case studies with a `featured` result line in their frontmatter, newest first.
  const caseStudies: LabeledItem[] = projectPages.flatMap((page) =>
    page.featured ? [{ href: projectPath(page.slug), label: splitTitle(page.title).title, body: page.featured }] : [],
  )

  return (
    <PageShell>
      <ProfileHero />

      <hr className="gradient-divider fade-in-up fade-in-up-delay-2" />

      <ScrollReveal className="mb-12">
        <SectionHeading className="mb-10">MY WORK</SectionHeading>

        <div className="grid md:grid-cols-2 gap-8">
          <WorkCard
            wide
            icon={<FaChartLine className="w-8 h-8 text-btn-primary-text" aria-hidden="true" />}
            iconTone="primary"
            title="Case studies"
            blurb="Products I’ve led at Salesforce, and the data science projects from my MS. Each page covers the problem, how it works, my role, and the public sources behind it."
            listLabel="Featured work"
            items={caseStudies}
            emptyItem={{ href: '/projects/', label: 'Browse all projects' }}
            ctas={[{ href: '/projects/', label: 'All projects' }]}
          />
          <WorkCard
            icon={<FaMedium className="w-8 h-8 text-btn-primary-text" aria-hidden="true" />}
            iconTone="primary"
            title="Writing"
            blurb="Long-form articles on data products, data governance, technical writing, and engineering leadership. Each post has a short summary here and the full article on Medium."
            listLabel="Recent articles"
            items={articles}
            emptyItem={{ href: '/blog/', label: 'Browse all posts on the blog' }}
            ctas={[
              { href: '/blog/', label: 'All posts' },
              { href: mediumProfileUrl, label: 'Medium profile' },
            ]}
          />
          <WorkCard
            icon={<FaGithub className="w-8 h-8 text-white" aria-hidden="true" />}
            iconTone="dark"
            title="GitHub"
            blurb="Data science and deep learning projects from my MS in Computer Science, each with a project write-up here, plus prototypes and the full source of this site."
            listLabel="Featured repos"
            items={repos}
            emptyItem={{ href: SITE.githubUrl, label: 'Browse repositories on GitHub' }}
            ctas={[
              { href: SITE.githubUrl, label: 'View on GitHub' },
              { href: SITE.repoUrl, label: 'This site’s source' },
            ]}
          />
        </div>
      </ScrollReveal>

      <hr className="gradient-divider" />

      <ScrollReveal className="mb-8">
        <SectionHeading>DIG DEEPER</SectionHeading>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Pages that graduated from the VIP + Beta program */}
          <AccentCard tone="accent" className="flex flex-col">
            <IconHeading icon={<LockOpenIcon className="w-7 h-7 text-accent" />}>Hub, Links &amp; Learning</IconHeading>
            <p className="text-text-secondary mb-5 leading-relaxed">
              Reference pages for finding my profiles, tools, and credentials. Each started in the VIP + Beta program
              and is now open to everyone.
            </p>
            <LabeledList
              items={navItems('explore').map(({ href, label, blurb }) => ({ href, label, body: blurb }))}
              className="space-y-3 text-text-secondary"
              markerClassName="mt-0.5"
            />
          </AccentCard>

          {/* VIP + Beta: what's still taking shape, behind a sign-in. */}
          <AccentCard tone="orange" className="flex flex-col">
            <IconHeading tone="orange" icon={<LockIcon className="w-7 h-7 text-accent-orange" />}>
              VIP + Beta program
            </IconHeading>
            <p className="text-text-secondary mb-5 leading-relaxed">
              Pages that are still taking shape, shared with a small group. Join the VIP list, then sign in with
              your email to try them and help shape them.
            </p>
            <LabeledList
              items={navItems('vip').map(({ href, label, blurb }) => ({ href, label, body: blurb }))}
              className="mb-6 space-y-3 text-text-secondary"
              markerClassName="mt-0.5"
            />
            <div className="mt-auto flex flex-wrap items-center gap-4">
              <JoinVipButton />
              <Link href="/about/#vip-beta" className={textLinkClass}>
                How it works
                <ArrowRightIcon />
              </Link>
            </div>
          </AccentCard>
        </div>
      </ScrollReveal>

      <hr className="gradient-divider" />

      {/* How the site is built, and its two playful modes */}
      <ScrollReveal className="mb-8">
        <SectionHeading>EXPLORE THE SITE AND FEATURES</SectionHeading>
        <div className="grid md:grid-cols-2 gap-8">
          <AccentCard tone="orange" wide>
            <IconHeading tone="orange" icon={<CodeIcon className="w-7 h-7 text-accent-orange" />}>
              Behind this site
            </IconHeading>
            <p className="text-text-secondary leading-relaxed mb-4">
              This site is a bio and a working sample of how I build. Read how it&apos;s made with Next.js and AI
              agents like Claude Code and Cursor, how CI/CD and Dependabot keep it current, the integrations behind
              it, and how it has grown since January 2026.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/about/#about-this-page" className={textLinkClass}>
                Read about this site
                <ArrowRightIcon />
              </Link>
              <Link href="/releases/" className={textLinkClass}>
                See the release notes
                <ArrowRightIcon />
              </Link>
            </div>
          </AccentCard>

          <ThemeModeCard />
          <DiscoModeCard />
        </div>
      </ScrollReveal>
    </PageShell>
  )
}
