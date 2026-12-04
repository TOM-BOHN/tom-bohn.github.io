import Link from 'next/link'
import type { Metadata } from 'next'
import { FaGithub, FaMedium } from 'react-icons/fa'
import mediumHomepage from '@/data/medium-homepage.json'
import featuredRepos from '@/data/featured-repos.json'
import { getBlogPosts } from '@/lib/blog'
import { getProjectPages } from '@/lib/projectPages'
import { SITE, VIP_MAILTO, pageMetadata } from '@/lib/site'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ProfilePhoto } from '@/components/ProfilePhoto'
import { ScrollReveal } from '@/components/ScrollReveal'
import { DiscoModeCard } from '@/components/home/DiscoModeCard'
import { ThemeModeCard } from '@/components/home/ThemeModeCard'
import { WorkCard, type WorkCardItem } from '@/components/home/WorkCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { IconHeading } from '@/components/ui/IconBadge'
import { textLinkClass } from '@/components/ui/buttonStyles'
import { ArrowRightIcon, CodeIcon, KeyIcon, LockIcon, LockOpenIcon, MailIcon } from '@/components/ui/icons'

export const metadata: Metadata = pageMetadata({ description: SITE.description, path: '/' })

/** Pages that graduated from the VIP + Beta program, listed in Dig Deeper. */
const OPEN_PAGES = [
  { href: '/hub/', label: 'Hub', blurb: 'every profile and credential in one place' },
  { href: '/links/', label: 'Links', blurb: 'the tools and docs I use, grouped by workflow' },
  { href: '/certifications/', label: 'Learning', blurb: 'degrees, certifications, and this year’s goals' },
]

/**
 * "Short name: longer description" → ["Short name", "Longer description"].
 * Titles with no colon keep their full text and use the subtitle, if any.
 */
function splitTitle(title: string, subtitle?: string): [string, string | undefined] {
  const at = title.indexOf(': ')
  if (at > 0) {
    const rest = title.slice(at + 2)
    return [title.slice(0, at), rest.charAt(0).toUpperCase() + rest.slice(1)]
  }
  return [title, subtitle]
}

export default async function Home() {
  // Featured Medium articles link to their on-site summary when the post has
  // been synced into content/blog, so visitors stay on the site to skim first.
  // Like the repos below: a short name as the link, the rest as its description.
  const postsBySlug = new Map((await getBlogPosts()).map((post) => [post.slug, post]))
  const articles: WorkCardItem[] = (mediumHomepage.featuredArticles ?? []).slice(0, 3).map((article) => {
    const post = postsBySlug.get(article.slug)
    const [label, hint] = splitTitle(article.title, post?.subtitle)
    return { href: post ? `/blog/${article.slug}/` : article.url, label, hint }
  })
  const mediumProfileUrl = mediumHomepage.profileUrl || SITE.mediumUrl
  // Featured repos link to their project write-up when one exists, the same way.
  const pageByRepo = new Map(
    (await getProjectPages()).filter((page) => page.repo).map((page) => [page.repo!.toLowerCase(), `/projects/${page.slug}/`]),
  )
  const repos: WorkCardItem[] = featuredRepos.repos.map((repo) => ({
    href: pageByRepo.get(repo.url.replace('https://github.com/', '').toLowerCase()) ?? repo.url,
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
              <Link href="/about/" className={textLinkClass}>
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

        {/* Gradient Divider */}
        <hr className="gradient-divider" />

        {/* Dig Deeper Section */}
        <ScrollReveal className="mb-8">
          <SectionHeading>DIG DEEPER</SectionHeading>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Pages that graduated from the VIP + Beta program */}
            <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent flex flex-col">
              <IconHeading icon={<LockOpenIcon className="w-7 h-7 text-accent" />}>Hub, Links &amp; Learning</IconHeading>
              <p className="text-text-secondary mb-5 leading-relaxed">
                Reference pages for finding my profiles, tools, and credentials. Each started in the VIP + Beta
                program and is now open to everyone.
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
              <IconHeading tone="orange" icon={<LockIcon className="w-7 h-7 text-accent-orange" />}>
                VIP + Beta Program
              </IconHeading>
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
                <Link href="/about/#vip-beta" className={textLinkClass}>
                  How it works
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Gradient Divider */}
        <hr className="gradient-divider" />

        {/* Explore the Site and Features: how the site is built, and its two playful modes */}
        <ScrollReveal className="mb-8">
          <SectionHeading>EXPLORE THE SITE AND FEATURES</SectionHeading>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Behind the site: points to the About page's "About This Page" write-up and the Release Notes */}
            <div className="glass-card rounded-xl p-8 border-l-4 border-l-accent-orange md:col-span-2">
              <IconHeading tone="orange" icon={<CodeIcon className="w-7 h-7 text-accent-orange" />}>
                Behind This Site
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
            </div>

            {/* Theme modes: intro to Xanga mode + a switcher that also points at the header toggle */}
            <ThemeModeCard />

            {/* Disco mode: what it is, a button to start it, and a pointer to the ✨ header button */}
            <DiscoModeCard />
          </div>
        </ScrollReveal>
    </PageShell>
  )
}
