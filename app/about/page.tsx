import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ProfilePhoto } from '@/components/ProfilePhoto'
import { ScrollReveal } from '@/components/ScrollReveal'
import { AboutJumpBar } from '@/components/about/AboutJumpBar'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { KeyIcon, MailIcon } from '@/components/ui/icons'
import { SmartLink } from '@/components/ui/SmartLink'
import { SITE, VIP_MAILTO, pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  path: '/about/',
  description:
    'About Thomas Bohn, Senior Manager of AI Products at Salesforce: background, what drives him, technical expertise, and how this site is built with Next.js and AI coding agents.',
})

/** Anchored sections land below the sticky header + "On this page" bar. */
const SCROLL_MT = 'scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]'
const LINK_CLASS = 'text-link hover:text-link-hover underline font-semibold'

type EmojiItem = { emoji: string; label: string; body: ReactNode }

const HIGHLIGHTS: EmojiItem[] = [
  {
    emoji: '🎓',
    label: 'Lifelong Learner',
    body: (
      <>
        An MS in Computer Science, 40+ certifications, and hands-on experiments with new tools. See the{' '}
        <Link href="/certifications/" className={LINK_CLASS}>Learning page</Link>.
      </>
    ),
  },
  {
    emoji: '📚',
    label: 'Knowledge Sharing',
    body: (
      <>
        Articles on data governance, technical writing, and engineering leadership, summarized on the{' '}
        <Link href="/blog/" className={LINK_CLASS}>blog</Link>.
      </>
    ),
  },
  { emoji: '🌱', label: 'Growth Mindset', body: 'Always exploring new technologies, methods, and approaches to hard problems.' },
  { emoji: '💡', label: 'Innovation', body: 'Bridging academic research and practical business applications to deliver real-world value.' },
]

const DRIVERS: EmojiItem[] = [
  { emoji: '🧩', label: 'Solving Complex Problems', body: 'Using data to uncover insights that drive business value and inform strategic decisions.' },
  { emoji: '👥', label: 'Building Teams', body: 'Creating environments where data professionals can thrive, grow, and do their best work.' },
  { emoji: '🚀', label: 'Continuous Innovation', body: 'Staying current with AI/ML developments and applying them to real business challenges.' },
  { emoji: '💼', label: 'Making Impact', body: 'Contributing to projects that improve decisions, outcomes, and the effectiveness of data-driven organizations.' },
]

/** Skills per area; parenthesised groups like "SQL (PostgreSQL, …)" stay one skill. */
const EXPERTISE: { emoji: string; label: string; skills: string[] }[] = [
  { emoji: '🤖', label: 'AI & Machine Learning', skills: ['Large Language Models (LLM)', 'Prompt Engineering', 'GenAI', 'Agentforce', 'Metadata AI', 'Model Interpretability'] },
  { emoji: '📊', label: 'Data Management & Analytics', skills: ['Data Management Maturity (DMM)', 'Data Governance', 'Data Architecture', 'Metadata Management', 'Data Quality', 'dbt', 'Spark', 'Trino', 'Snowflake', 'Data Warehousing', 'ETL/ELT Pipelines'] },
  { emoji: '☁️', label: 'Salesforce Platform', skills: ['Sales Cloud', 'Service Cloud', 'CRM Analytics (Einstein Analytics)', 'Platform Development', 'Apex', 'Lightning Web Components', 'Flows', 'Salesforce DX', 'Integration Patterns'] },
  { emoji: '📈', label: 'Data Visualization & BI', skills: ['Tableau', 'Qlikview', 'MicroStrategy', 'Business Intelligence', 'Dashboard Design', 'Analytics Strategy'] },
  { emoji: '💻', label: 'Programming & Languages', skills: ['Python', 'R', 'SQL (PostgreSQL, Teradata, Oracle, HiveQL, SOQL)', 'JavaScript', 'TypeScript', 'Bash', 'Java', 'C++'] },
  { emoji: '⚙️', label: 'Product & Process', skills: ['Product Strategy', 'Program Management', 'Solution Architecture', 'SDLC', 'Agile Methodologies', 'Change Management', 'Organizational Transformation'] },
]

function EmojiList({ items }: { items: EmojiItem[] }) {
  return (
    <ul className="text-text-secondary leading-loose space-y-4">
      {items.map((item) => (
        <li key={item.label} className="flex items-start gap-2">
          <span className="mt-1" aria-hidden="true">{item.emoji}</span>
          <span>
            <strong className="text-text-primary">{item.label}:</strong> {item.body}
          </span>
        </li>
      ))}
    </ul>
  )
}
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

          <AboutJumpBar items={OUTLINE} />

          {/* Two column layout - Picture beside the About Me bio */}
          <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-8 mb-6">
            {/* Left column - Profile picture */}
            <div className="flex justify-center md:justify-start md:self-start md:sticky md:top-[calc(var(--site-header-h,69px)+4.5rem)] fade-in-up fade-in-up-delay-1">
              <ProfilePhoto />
            </div>

            {/* Right column - About content */}
            <div className="prose prose-lg max-w-none">
              <ScrollReveal>
              <section id="about-me" className={`mb-10 ${SCROLL_MT}`}>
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
                  an MS in Computer Science at CU Boulder, and I write about data governance, product
                  strategy, and technical leadership to help others navigate the intersection of data,
                  AI, and product management.
                </p>
                <p>
                  I&apos;m always interested in connecting with fellow product managers, data 
                  professionals, and technical leaders. Whether it&apos;s discussing data products, 
                  AI strategy, or exploring collaboration opportunities, feel free to reach out!
                </p>
              </div>
            </section>
            </ScrollReveal>
            </div>
          </div>

          {/* Everything after About Me runs full page width - the photo column
              only sits beside the opening bio, so there's no empty strip under it.
              mb-16 keeps Get in Touch (and its button glow) clear of the footer;
              the global .container rule zeroes PageShell's vertical padding. */}
          <div className="prose prose-lg max-w-none mb-16">
            <ScrollReveal>
            <section id="highlights" className={`mb-10 ${SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>Personal highlights</h3>
              <EmojiList items={HIGHLIGHTS} />
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="what-drives-me" className={`mb-10 ${SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>What drives me</h3>
              <EmojiList items={DRIVERS} />
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="expertise" className={`mb-10 ${SCROLL_MT}`}>
              <h3 className={SUBHEAD_CLASS}>Technical expertise</h3>
              <ul className="space-y-5">
                {EXPERTISE.map((area) => (
                  <li key={area.label}>
                    <p className="flex items-center gap-2 font-semibold text-text-primary">
                      <span aria-hidden="true">{area.emoji}</span>
                      {area.label}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${area.label} skills`}>
                      {area.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full border border-border px-3 py-1 text-sm leading-snug text-text-secondary"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="about-this-page" className={`mb-10 ${SCROLL_MT}`}>
              <SectionHeading className="mb-6">ABOUT THIS PAGE</SectionHeading>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  This site is two things at once: my bio, and a working sample of how I build software.
                  I design it myself, build it with AI coding agents, and keep the full source public on{' '}
                  <SmartLink href={SITE.repoUrl} className={LINK_CLASS}>
                    GitHub
                  </SmartLink>.
                </p>

                <div id="site-stack" className={SCROLL_MT}>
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

                <div id="site-ai-workflow" className={SCROLL_MT}>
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

                <div id="site-cicd" className={SCROLL_MT}>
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

                <div id="site-integrations" className={SCROLL_MT}>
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

                <div id="site-history" className={SCROLL_MT}>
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
                      everyone, dark mode as the default, and this expanded write-up
                    </StackItem>
                  </ul>
                </div>
              </div>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="vip-beta" className={`mb-10 ${SCROLL_MT}`}>
              <SectionHeading className="mb-6">VIP + BETA PROGRAM</SectionHeading>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  New pages start in a small VIP + Beta group before they open to everyone, so I can try ideas
                  with a few people and shape them with their feedback.
                </p>

                <div id="vip-whats-in-it" className={SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>What&apos;s in it</h3>
                  <ul className="space-y-2">
                    <StackItem label="V2ME">
                      an interactive planner for my yearly V2MOM (Vision, Values, Methods, Obstacles, Measures)
                    </StackItem>
                    <StackItem label="Projects">
                      my work organized by theme, with the deliverables, artifacts, and phases behind each one
                    </StackItem>
                  </ul>
                </div>

                <div id="vip-what-i-do" className={SCROLL_MT}>
                  <h3 className={SUBHEAD_CLASS}>What I do</h3>
                  <p>
                    I share pages while they&apos;re still taking shape, ask what&apos;s useful and what&apos;s
                    missing, and keep iterating until a page is ready to open to everyone. The Hub, Links, and
                    Learning pages went through the program this way before opening in December 2026.
                  </p>
                </div>

                <div id="vip-access" className={SCROLL_MT}>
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

                <div id="vip-get-added" className={SCROLL_MT}>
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
            <section id="get-in-touch" className={SCROLL_MT}>
              <SectionHeading className="mb-4">GET IN TOUCH</SectionHeading>
              <p className="text-text-secondary leading-relaxed mb-6">
                I&apos;m always open to discussing new opportunities, technical challenges, or potential
                collaborations. The Contact page has my email and LinkedIn, and the{' '}
                <Link href="/hub/" className={LINK_CLASS}>Hub</Link> lists every other profile.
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
