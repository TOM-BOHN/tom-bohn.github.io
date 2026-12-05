import Link from 'next/link'
import type { Metadata } from 'next'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ProfilePhoto } from '@/components/ProfilePhoto'
import { ScrollReveal } from '@/components/ScrollReveal'
import { JumpBar } from '@/components/ui/JumpBar'
import { JUMP_BAR_SCROLL_MT, MD_STICKY_BELOW_JUMP_BAR } from '@/components/ui/scrollOffsets'
import { DRIVERS, EXPERTISE, EmojiList, HIGHLIGHTS } from '@/components/about/aboutContent'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { KeyIcon, MailIcon } from '@/components/ui/icons'
import { SmartLink } from '@/components/ui/SmartLink'
import { SITE, VIP_MAILTO, pageMetadata } from '@/lib/site'
import { inlineLinkClass } from '@/components/ui/buttonStyles'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  path: '/about/',
  description:
    'About Thomas Bohn, Senior Manager of AI Products at Salesforce: background, what drives him, technical expertise, and how this site is built with Next.js and AI coding agents.',
})

/** Shared width for the page's two calls to action (Request VIP Access and
 *  Contact Me), which sit close together, so they read as a matched pair. */
const ABOUT_CTA_CLASS = 'w-full justify-center sm:w-60'
const SUBHEAD_CLASS = 'text-lg font-semibold text-text-primary font-mono mb-3'

function StackItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className="text-accent-orange" aria-hidden="true">→</span>
      <span>
        <strong className="text-text-primary">{label}:</strong> {children}
      </span>
    </li>
  )
}

/** The page's four top-level headings, shown in the sticky "On this page" bar. */
const OUTLINE = [
  { href: '#about-me', label: 'About Me' },
  { href: '#about-this-page', label: 'About This Page' },
  { href: '#vip-beta', label: 'VIP + Beta Program' },
  { href: '#get-in-touch', label: 'Get in Touch' },
]

export default function About() {
  return (
    <PageShell>
          {/* Header section with role tag */}
          <div className="mb-6 fade-in-up">
            <p className="text-sm text-accent mb-4 font-mono typewriter-cursor">
              <RoleTypewriter />
            </p>
            <h1 className="text-6xl md:text-7xl font-bold mb-8">
              <span className="gradient-text">
                Thomas Bohn
              </span>
            </h1>
          </div>

          <JumpBar items={OUTLINE} />

          {/* Two column layout - Picture beside the About Me bio */}
          <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-8 mb-6">
            {/* Left column - Profile picture */}
            <div className={`flex justify-center md:justify-start md:self-start ${MD_STICKY_BELOW_JUMP_BAR} fade-in-up fade-in-up-delay-1`}>
              <ProfilePhoto />
            </div>

            {/* Right column - About content */}
            <div className="prose prose-lg max-w-none">
              <ScrollReveal>
              <section id="about-me" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
                <SectionHeading className="mb-6">ABOUT ME</SectionHeading>
              <div className="text-text-secondary leading-loose space-y-5">
                <p>
                  I&apos;m a product manager and software designer with 15+ years of experience 
                  leading data-driven solutions and AI products. At Salesforce, I serve as Senior 
                  Manager of AI Products, where I focus on improving Data Management Maturity (DMM) 
                  to feed AI and Agents with the trusted data, metadata, and context needed for 
                  intelligent automation.
                </p>
                <p>
                  My approach combines product strategy with hands-on technical execution. I use 
                  software engineering tools and large language models to define product requirements, 
                  explore concepts faster, and build proof-of-concepts that directly validate customer 
                  needs. This hybrid approach allows me to understand customer problems deeply and 
                  move quickly from concept to working prototypes.
                </p>
                <p>
                  Throughout my career, I&apos;ve architected enterprise data solutions, led 
                  organizational transformation programs, and built products that drive measurable 
                  business impact. I founded the Data Visualization Center of Excellence, managed 
                  enterprise DMM programs that improved scores by 20% year-over-year, and mentored 
                  over 200 data visualization engineers supporting 30,000+ users.
                </p>
                <p>
                  I&apos;m passionate about data products that power AI, metadata management, and 
                  building context-rich systems that enable trusted automation. My work spans data 
                  architecture, product strategy, and technical implementation—from designing 
                  reference data applications to developing metadata AI products that identify 
                  patterns in data lakes.
                </p>
                <p>
                  When I&apos;m not building products, I&apos;m learning and writing. I recently finished
                  an{' '}
                  <Link href="/certifications/#education" className={inlineLinkClass}>
                    MS in Computer Science at CU Boulder
                  </Link>
                  , and I write about data governance, product
                  strategy, and technical leadership to help others navigate the intersection of data,
                  AI, and product management.
                </p>
              </div>
            </section>
            </ScrollReveal>
            </div>
          </div>

          {/* Everything after About Me runs full page width - the photo column
              only sits beside the opening bio, so there's no empty strip under it.
              PageShell's bottom padding keeps Get in Touch clear of the footer. */}
          <div className="prose prose-lg max-w-none">
            <ScrollReveal>
            <section id="highlights" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>Personal highlights</h3>
              <EmojiList items={HIGHLIGHTS} />
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="what-drives-me" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>What drives me</h3>
              <EmojiList items={DRIVERS} />
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="expertise" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>Technical expertise</h3>
              <EmojiList items={EXPERTISE} />
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="about-this-page" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
              <SectionHeading className="mb-6">ABOUT THIS PAGE</SectionHeading>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  This site is two things at once: my bio, and a working sample of how I build software.
                  I design it myself, build it with AI coding agents, and keep the full source public on{' '}
                  <SmartLink href={SITE.repoUrl} className={inlineLinkClass}>
                    GitHub
                  </SmartLink>.
                </p>

                <div id="site-stack" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>The stack</h3>
                  <ul className="space-y-2">
                    <StackItem label="Framework">
                      Next.js 16 (App Router) and React 19, statically exported and served from GitHub Pages
                    </StackItem>
                    <StackItem label="Language">
                      TypeScript 6 across components, data loaders, and build scripts
                    </StackItem>
                    <StackItem label="Design">
                      Tailwind CSS 4 with a token-based design system and three themes: light, dark, and Xanga
                    </StackItem>
                    <StackItem label="Content">
                      Markdown blog posts (gray-matter and remark) and JSON data files for the Hub, Links,
                      Learning, Projects, and V2ME pages
                    </StackItem>
                    <StackItem label="UI libraries">
                      react-icons for brand logos, dnd-kit for drag-and-drop lists on V2ME, and sanitize-html
                      for safe rendering
                    </StackItem>
                  </ul>
                </div>

                <div id="site-ai-workflow" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>Built with AI agents</h3>
                  <p>
                    Changes start as a conversation with <strong className="text-text-primary">Claude Code</strong> or{' '}
                    <strong className="text-text-primary">Cursor</strong>. The agents follow the repo&apos;s{' '}
                    <code className="text-text-primary">AGENTS.md</code> and project rules, make the change on a
                    branch, run the build, and check the result in a real browser at desktop and mobile sizes
                    (using <strong className="text-text-primary">Playwright</strong> and a built-in preview) before
                    opening a pull request. I review every change before it ships.
                  </p>
                </div>

                <div id="site-cicd" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>CI/CD and staying current</h3>
                  <ul className="space-y-2">
                    <StackItem label="Pull requests">
                      every change lands on a <code className="text-text-primary">sandbox</code> branch through a pull
                      request, with GitHub CodeQL scanning each one
                    </StackItem>
                    <StackItem label="Promotion">
                      merging to <code className="text-text-primary">sandbox</code> runs a GitHub Actions workflow that
                      builds the site and opens a sandbox → main pull request for review
                    </StackItem>
                    <StackItem label="Deploy">
                      merging to <code className="text-text-primary">main</code> builds and deploys to GitHub Pages
                    </StackItem>
                    <StackItem label="Dependabot">
                      checks npm packages weekly and GitHub Actions monthly, opening grouped upgrade pull requests; an
                      upgrade that breaks gets a tracking issue and a dedicated fix instead of being ignored
                    </StackItem>
                  </ul>
                </div>

                <div id="site-integrations" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>Integrations</h3>
                  <ul className="space-y-2">
                    <StackItem label="Medium">
                      a sync script turns my Medium posts into Markdown and features recent articles on the home page
                    </StackItem>
                    <StackItem label="Credentials">
                      badge pipelines for Credly, Accredible, and Trailhead collect the images and metadata on the
                      Learning page
                    </StackItem>
                    <StackItem label="Xanga sidebar">
                      live weather from Open-Meteo, a SoundCloud player, recent podcast episodes from RSS feeds, and a
                      retro hit counter
                    </StackItem>
                    <StackItem label="Images">
                      Puppeteer renders the social preview image and sharp generates the favicon set
                    </StackItem>
                    <StackItem label="Domain">
                      Cloudflare DNS for thomaslbohn.com, with a Content Security Policy that limits scripts and
                      connections to the services above
                    </StackItem>
                  </ul>
                </div>

                <div id="site-history" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>History</h3>
                  <ul className="space-y-2">
                    <StackItem label="January 2026">
                      launched as a Next.js 16 site on GitHub Pages with a custom domain. Xanga mode, the Hub,
                      Learning, and Projects were in the first build; Cursor agents added the Xanga sidebar applets and
                      VIP navigation that first week, and the V2ME planner followed on January 20
                    </StackItem>
                    <StackItem label="July 2026">
                      the sandbox → main promotion workflow and Dependabot turned releases and upgrades into reviewed
                      pull requests
                    </StackItem>
                    <StackItem label="November 2026">
                      moved to Tailwind CSS 4 and TypeScript 6 as part of keeping the stack current
                    </StackItem>
                    <StackItem label="December 2026">
                      Claude Code joined the workflow: a reworked Xanga layout, Hub, Links, and Learning opened to
                      everyone, dark mode as the default, this expanded write-up, and a Data Science group of project pages
                      generated from my MS repositories by a rerunnable capture script
                    </StackItem>
                  </ul>
                  <p className="mt-4">
                    Every release since launch, with the pull requests behind it, is on the{' '}
                    <Link href="/releases/" className={inlineLinkClass}>
                      Release Notes
                    </Link>{' '}
                    timeline.
                  </p>
                </div>
              </div>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="vip-beta" className={`mb-10 ${JUMP_BAR_SCROLL_MT}`}>
              <SectionHeading className="mb-6">VIP + BETA PROGRAM</SectionHeading>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  New pages start in a small VIP + Beta group before they open to everyone, so I can try ideas
                  with a few people and shape them with their feedback.
                </p>

                <div id="vip-whats-in-it" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>What&apos;s in it</h3>
                  <ul className="space-y-2">
                    <StackItem label="V2ME">
                      an interactive planner for my yearly V2MOM (Vision, Values, Methods, Obstacles, Measures)
                    </StackItem>
                    <StackItem label="Projects">
                      case studies of products I&apos;ve led, each covering the problem, how it works, my role,
                      and the public sources behind it
                    </StackItem>
                  </ul>
                </div>

                <div id="vip-what-i-do" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>What I do</h3>
                  <p>
                    I share pages while they&apos;re still taking shape, ask what&apos;s useful and what&apos;s
                    missing, and keep iterating until a page is ready to open to everyone. The Hub, Links, and
                    Learning pages went through the program this way before opening in December 2026.
                  </p>
                </div>

                <div id="vip-access" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>How access works</h3>
                  <p className="mb-4">
                    VIP pages are moving behind <strong className="text-text-primary">Cloudflare Access</strong>,
                    with Cloudflare sitting in front of the site to check who&apos;s asking before a VIP page loads.
                    Once it&apos;s switched on:
                  </p>
                  <ul className="space-y-2">
                    <StackItem label="Sign in">
                      opening V2ME or Projects sends you to a Cloudflare sign-in page instead of the page itself
                    </StackItem>
                    <StackItem label="Verify">
                      you confirm your identity with your Google or GitHub account
                    </StackItem>
                    <StackItem label="Allow list">
                      if that account&apos;s email is on the permitted list, you&apos;re let through; otherwise
                      access is denied
                    </StackItem>
                  </ul>
                </div>

                <div id="vip-get-added" className={JUMP_BAR_SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>How to get added</h3>
                  <p className="mb-6">
                    Send me a short email with who you are, how we know each other, and what you&apos;d like to
                    see. Include the Google or GitHub email you&apos;ll sign in with, and I&apos;ll add it to the
                    permitted list.
                  </p>
                  <a href={VIP_MAILTO} className={`gradient-btn ${ABOUT_CTA_CLASS}`}>
                    <KeyIcon />
                    Request VIP Access
                  </a>
                </div>
              </div>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="get-in-touch" className={JUMP_BAR_SCROLL_MT}>
              <SectionHeading className="mb-4">GET IN TOUCH</SectionHeading>
              <p className="text-text-secondary leading-relaxed mb-6">
                I&apos;m always glad to meet fellow product managers, data professionals, and technical
                leaders, whether it&apos;s about data products, AI strategy, or working together. The Contact page has my email and LinkedIn, and the{' '}
                <Link href="/hub/" className={inlineLinkClass}>Hub</Link> lists every other profile.
              </p>
              <Link href="/contact/" className={`gradient-btn ${ABOUT_CTA_CLASS}`}>
                <MailIcon />
                Contact Me
              </Link>
            </section>
            </ScrollReveal>
          </div>
    </PageShell>
  )
}
