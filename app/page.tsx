import Link from 'next/link'
import type { Metadata } from 'next'
import { FaGithub, FaMedium } from 'react-icons/fa'
import mediumHomepage from '@/data/medium-homepage.json'
import featuredRepos from '@/data/featured-repos.json'
import { getBlogPosts } from '@/lib/blog'
import { SITE, VIP_MAILTO, pageMetadata } from '@/lib/site'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ProfilePhoto } from '@/components/ProfilePhoto'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ThemeModeCard } from '@/components/home/ThemeModeCard'
import { WorkCard, type WorkCardItem } from '@/components/home/WorkCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { ArrowRightIcon, KeyIcon, MailIcon } from '@/components/ui/icons'

export const metadata: Metadata = pageMetadata({ description: SITE.description, path: '/' })

/** Pages that graduated from the VIP + Beta program, listed in Dig Deeper. */
const OPEN_PAGES = [
  { href: '/hub/', label: 'Hub', blurb: 'every profile and credential in one place' },
  { href: '/links/', label: 'Links', blurb: 'the tools and docs I use, grouped by workflow' },
  { href: '/certifications/', label: 'Learning', blurb: 'degrees, certifications, and this year’s goals' },
]

export default async function Home() {
  // Featured Medium articles link to their on-site summary when the post has
  // been synced into content/blog, so visitors stay on the site to skim first.
  const syncedSlugs = new Set((await getBlogPosts()).map((post) => post.slug))
  const articles: WorkCardItem[] = (mediumHomepage.featuredArticles ?? []).slice(0, 3).map((article) => ({
    href: syncedSlugs.has(article.slug) ? `/blog/${article.slug}/` : article.url,
    label: article.title,
  }))
  const mediumProfileUrl = mediumHomepage.profileUrl || SITE.mediumUrl
  const repos: WorkCardItem[] = featuredRepos.repos.map((repo) => ({
    href: repo.url,
    label: repo.title,
    hint: repo.description,
  }))

  return (
    <PageShell>
          {/* Role tag with fade-in animation */}
          <p className="text-sm text-accent mb-4 font-mono fade-in-up typewriter-cursor">
            <RoleTypewriter />
          </p>
          
          {/* Main content area - two column layout */}
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            {/* Left column - Name and bio */}
            <div className="fade-in-up fade-in-up-delay-1">
              <h1 className="text-6xl md:text-7xl font-bold mb-6">
                <span className="gradient-text">
                  Thomas Bohn
                </span>
              </h1>
              <p className="text-lg text-text-secondary leading-loose mb-5">
              Product manager and software designer specializing in AI products, data management, 
              and analytics. I bridge product strategy with hands-on development, using software 
              engineering tools and LLMs to define product details, explore ideas faster, and build 
              proof-of-concepts that directly address customer needs.
            </p>
            <p className="text-lg text-text-secondary leading-loose mb-8">
              Currently leading AI product initiatives at Salesforce, focusing on data management 
              maturity and metadata AI solutions. Passionate about building data products that 
              power trusted AI, and sharing insights on product strategy, data governance, and 
              technical leadership.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/contact/" className="gradient-btn">
                <MailIcon />
                Get in touch
              </Link>
              <Link
                href="/about/"
                className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
              >
                More about me
                <ArrowRightIcon />
              </Link>
            </div>
            </div>
          
            {/* Right column - Profile picture with floating animation. Centered in
                its column both ways so it lines up with the middle of the text
                block (name → button) instead of hugging the top-right corner. */}
          <div className="flex items-center justify-center fade-in-up fade-in-up-delay-2">
            <ProfilePhoto />
          </div>
          </div>

        {/* Gradient Divider */}
        <hr className="gradient-divider fade-in-up fade-in-up-delay-2" />

        {/* Project Cards Section */}
        <ScrollReveal className="mb-12">
          <SectionHeading className="mb-10">MY WORK</SectionHeading>

          <div className="grid md:grid-cols-2 gap-8">
            <WorkCard
              icon={<FaMedium className="w-8 h-8 text-btn-primary-text" aria-hidden="true" />}
              iconClassName="bg-linear-to-br from-btn-primary to-btn-primary-hover"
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
              iconClassName="bg-linear-to-br from-gray-700 to-gray-900"
              title="GitHub"
              blurb="Deep learning projects from my MS in Computer Science, prototypes, and the full source of this site."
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

        {/* Gradient Divider */}
        <hr className="gradient-divider" />

        {/* Dig Deeper Section */}
        <ScrollReveal className="mb-8">
          <SectionHeading>DIG DEEPER</SectionHeading>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Now open: pages that graduated from the VIP + Beta program */}
            <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent flex flex-col">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-linear-to-br from-accent/30 to-accent-orange/30 rounded-xl flex items-center justify-center icon-bounce">
                  <svg className="w-7 h-7 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 117.75-1.4M6 21h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm6-5v2" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-text-primary">Now Open: Hub, Links &amp; Learning</h3>
              </div>
              <p className="text-text-secondary mb-5 leading-relaxed">
                Three pages from the VIP + Beta program are now open to everyone.
              </p>
              <ul className="space-y-3 text-text-secondary">
                {OPEN_PAGES.map((page) => (
                  <li key={page.href} className="flex items-start gap-2">
                    <span className="text-accent-orange mt-0.5">→</span>
                    <span>
                      <Link href={page.href} className="text-link hover:text-link-hover font-semibold">
                        {page.label}
                      </Link>
                      {': '}
                      {page.blurb}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* VIP + Beta: the pages still in limited release */}
            <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent-orange flex flex-col">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-linear-to-br from-accent-orange/30 to-accent/30 rounded-xl flex items-center justify-center icon-bounce">
                  <svg className="w-7 h-7 text-accent-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-text-primary">VIP + Beta Program</h3>
              </div>
              <p className="text-text-secondary mb-4 leading-relaxed">
                <span className="font-semibold text-text-primary">V2ME</span> and{' '}
                <span className="font-semibold text-text-primary">Projects</span> remain in the{' '}
                <span className="font-semibold text-accent-orange">VIP + Beta program</span>, shared with a limited set of people.
              </p>
              <p className="text-text-secondary leading-relaxed mb-6">
                Interested in early access? Email me with the Google or GitHub address you&apos;ll sign in with.
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-4">
                <a href={VIP_MAILTO} className="gradient-btn">
                  <KeyIcon />
                  Request VIP Access
                </a>
                <Link href="/about/#vip-beta" className="text-link hover:text-link-hover font-semibold">
                  How it works
                </Link>
              </div>
            </div>

            {/* Behind the site: points to the About page's "About This Page" write-up */}
            <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent-orange md:col-span-2">
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-linear-to-br from-accent-orange/30 to-accent/30 rounded-xl flex items-center justify-center icon-bounce">
                      <svg className="w-7 h-7 text-accent-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-text-primary">Behind This Site</h3>
                  </div>
                  <p className="text-text-secondary leading-relaxed">
                    This site is a bio and a working sample of how I build. Read how it&apos;s made with Next.js and
                    AI agents like Claude Code and Cursor, how CI/CD and Dependabot keep it current, the
                    integrations behind it, and how it has grown since January 2026.
                  </p>
                </div>
                <Link
                  href="/about/#about-this-page"
                  className={`${secondaryButtonClass} self-start md:self-center`}
                >
                  Read About This Page
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Theme modes: intro to Xanga mode + a switcher that also points at the header toggle */}
            <ThemeModeCard />
          </div>
        </ScrollReveal>
    </PageShell>
  )
}
