import Image from 'next/image'
import type { Metadata } from 'next'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ScrollReveal } from '@/components/ScrollReveal'

export const metadata: Metadata = {
  title: 'About',
}

const REPO_URL = 'https://github.com/TOM-BOHN/tom-bohn.github.io'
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

const JUMP_LINK_CLASS = 'text-link hover:text-link-hover font-semibold'

/**
 * "On this page" bar: the four top-level headings. Sticky just under the site
 * header (whose height Header publishes as --site-header-h), so it stays on
 * screen for quick navigation while the title scrolls away.
 */
function AboutJumpMenu() {
  return (
    <nav
      aria-label="On this page"
      className="about-jump-bar sticky top-[var(--site-header-h,69px)] z-40 -mx-2 mb-10 flex items-center gap-x-5 gap-y-2 overflow-x-auto whitespace-nowrap border-b border-border/60 bg-bg-primary/90 px-2 py-3 text-sm font-mono backdrop-blur-xs md:flex-wrap md:overflow-visible md:whitespace-normal"
    >
      <span className="hidden sm:inline text-text-secondary uppercase tracking-wider text-xs">On this page</span>
      {OUTLINE.map((item) => (
        <a key={item.href} href={item.href} className={JUMP_LINK_CLASS}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}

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

          <AboutJumpMenu />

          {/* Two column layout - Picture beside the About Me bio */}
          <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-8 mb-6">
            {/* Left column - Profile picture */}
            <div className="flex justify-center md:justify-start md:self-start md:sticky md:top-[calc(var(--site-header-h,69px)+4.5rem)] fade-in-up fade-in-up-delay-1">
              <div className="w-64 md:w-80 float-animation">
                <div className="relative h-80 md:h-96 glow-orange">
                  <div
                    className="absolute inset-0 border-2 border-accent-orange/40 rounded-lg"
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
                      borderTopLeftRadius: '0.5rem',
                      borderTopRightRadius: '0.5rem',
                    }}
                  />
                  <div className="relative w-full h-full rounded-lg overflow-hidden bg-bg-secondary shadow-2xl">
                    <Image
                      src="/images/profile.jpg"
                      alt="Thomas Bohn"
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>
                </div>
                {/* Bottom border accent with gradient */}
                <div className="h-1.5 bg-linear-to-r from-accent-orange-hover via-accent-orange to-accent rounded-b-lg" />
              </div>
            </div>

            {/* Right column - About content */}
            <div className="prose prose-lg max-w-none">
              <ScrollReveal>
              <section id="about-me" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
                <h2 className="text-2xl font-semibold mb-6 text-text-primary font-mono flex items-center gap-3">
                  <span className="text-accent-orange">{'⟩'}</span>
                  {'ABOUT ME'}
                </h2>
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
                  When I&apos;m not building products, I&apos;m writing about data governance, 
                  product strategy, and technical leadership. I believe in sharing knowledge 
                  through publications, open source contributions, and thought leadership that 
                  helps others navigate the intersection of data, AI, and product management.
                </p>
                <p>
                  I&apos;m passionate about continuous learning and community engagement. 
                  I believe in sharing knowledge through publications, open source contributions, 
                  and thought leadership that helps others navigate the intersection of data, AI, 
                  and product management.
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
            <section id="highlights" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h3 className={SUBHEAD_CLASS}>Personal highlights</h3>
              <div className="text-text-secondary leading-loose space-y-4">
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">🎓</span>
                  <span>
                    <strong className="text-text-primary">Lifelong Learner:</strong> Continuously expanding my knowledge 
                    through formal education, certifications, and hands-on experimentation with emerging technologies.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">📚</span>
                  <span>
                    <strong className="text-text-primary">Knowledge Sharing:</strong> Published articles on data governance, 
                    technical leadership, and best practices to help others in the field.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">🌱</span>
                  <span>
                    <strong className="text-text-primary">Growth Mindset:</strong> Always exploring new technologies, 
                    methodologies, and approaches to solve complex problems.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">💡</span>
                  <span>
                    <strong className="text-text-primary">Innovation:</strong> Bridging the gap between academic research 
                    and practical business applications to deliver real-world value.
                  </span>
                </p>
              </div>
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="what-drives-me" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h3 className={SUBHEAD_CLASS}>What drives me</h3>
              <div className="text-text-secondary leading-loose space-y-4">
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">🧩</span>
                  <span>
                    <strong className="text-text-primary">Solving Complex Problems:</strong> Using data to uncover insights 
                    that drive business value and inform strategic decision-making.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">👥</span>
                  <span>
                    <strong className="text-text-primary">Building Teams:</strong> Creating environments where data professionals 
                    can thrive, grow, and deliver their best work.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">🚀</span>
                  <span>
                    <strong className="text-text-primary">Continuous Innovation:</strong> Staying at the forefront of AI/ML 
                    developments and applying cutting-edge techniques to solve real business challenges.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">💼</span>
                  <span>
                    <strong className="text-text-primary">Making Impact:</strong> Contributing to projects that improve 
                    decision-making, outcomes, and the overall effectiveness of data-driven organizations.
                  </span>
                </p>
              </div>
            </section>
            </ScrollReveal>

            <ScrollReveal>
            <section id="expertise" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h3 className={SUBHEAD_CLASS}>Technical expertise</h3>
              <div className="text-text-secondary space-y-4">
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">🤖</span>
                  <span>
                    <strong className="text-text-primary">AI & Machine Learning:</strong> Large Language Models (LLM), 
                    Prompt Engineering, GenAI, Agentforce, Metadata AI, Model Interpretability
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">📊</span>
                  <span>
                    <strong className="text-text-primary">Data Management & Analytics:</strong> Data Management Maturity (DMM), 
                    Data Governance, Data Architecture, Metadata Management, Data Quality, dbt, Spark, Trino, 
                    Snowflake, Data Warehousing, ETL/ELT Pipelines
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">☁️</span>
                  <span>
                    <strong className="text-text-primary">Salesforce Platform:</strong> Sales Cloud, Service Cloud, 
                    CRM Analytics (Einstein Analytics), Platform Development, Apex, Lightning Web Components, 
                    Flows, Salesforce DX, Integration Patterns
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">📈</span>
                  <span>
                    <strong className="text-text-primary">Data Visualization & BI:</strong> Tableau, Qlikview, 
                    MicroStrategy, Business Intelligence, Dashboard Design, Analytics Strategy
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">💻</span>
                  <span>
                    <strong className="text-text-primary">Programming & Languages:</strong> Python, R, SQL (PostgreSQL, 
                    Teradata, Oracle, HiveQL, SOQL), JavaScript, TypeScript, Bash, Java, C++
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-accent mt-1">⚙️</span>
                  <span>
                    <strong className="text-text-primary">Product & Process:</strong> Product Strategy, Program Management, 
                    Solution Architecture, SDLC, Agile Methodologies, Change Management, Organizational Transformation
                  </span>
                </p>
              </div>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="about-this-page" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h2 className="text-2xl font-semibold mb-6 text-text-primary font-mono flex items-center gap-3">
                <span className="text-accent-orange">{'⟩'}</span>
                {'ABOUT THIS PAGE'}
              </h2>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  This site is two things at once: my bio, and a working sample of how I build software.
                  I design it myself, build it with AI coding agents, and keep the full source public on{' '}
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link hover:text-link-hover underline font-semibold"
                  >
                    GitHub
                  </a>.
                </p>

                <div id="site-stack" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="site-ai-workflow" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="site-cicd" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="site-integrations" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="site-history" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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
            <section id="vip-beta" className="mb-10 scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h2 className="text-2xl font-semibold mb-6 text-text-primary font-mono flex items-center gap-3">
                <span className="text-accent-orange">{'⟩'}</span>
                {'VIP + BETA PROGRAM'}
              </h2>
              <div className="text-text-secondary leading-loose space-y-8">
                <p>
                  New pages start in a small VIP + Beta group before they open to everyone, so I can try ideas
                  with a few people and shape them with their feedback.
                </p>

                <div id="vip-whats-in-it" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="vip-what-i-do" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
                  <h3 className={SUBHEAD_CLASS}>What I do</h3>
                  <p>
                    I share pages while they&apos;re still taking shape, ask what&apos;s useful and what&apos;s
                    missing, and keep iterating until a page is ready to open to everyone. The Hub, Links, and
                    Learning pages went through the program this way before opening in December 2026.
                  </p>
                </div>

                <div id="vip-access" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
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

                <div id="vip-get-added" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
                  <h3 className={SUBHEAD_CLASS}>How to get added</h3>
                  <p className="mb-6">
                    Send me a short email with who you are, how we know each other, and what you&apos;d like to
                    see. Include the Google or GitHub email you&apos;ll sign in with, and I&apos;ll add it to the
                    permitted list.
                  </p>
                  <a href="mailto:hello@thomaslbohn.com?subject=VIP%20%2B%20Beta%20access" className={`gradient-btn ${ABOUT_CTA_CLASS}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    Request VIP Access
                  </a>
                </div>
              </div>
            </section>
            </ScrollReveal>

            <hr className="gradient-divider" />

            <ScrollReveal>
            <section id="get-in-touch" className="scroll-mt-[calc(var(--site-header-h,69px)+4.5rem)]">
              <h2 className="text-2xl font-semibold mb-4 text-text-primary font-mono flex items-center gap-3">
                <span className="text-accent-orange">{'⟩'}</span>
                {'GET IN TOUCH'}
              </h2>
              <p className="text-text-secondary leading-relaxed mb-6">
                I&apos;m always open to discussing new opportunities, technical challenges, 
                or potential collaborations. Feel free to reach out through any of the 
                channels below.
              </p>
              <a
                href="/contact"
                className={`gradient-btn ${ABOUT_CTA_CLASS}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Contact Me
              </a>
            </section>
            </ScrollReveal>
          </div>
    </PageShell>
  )
}
