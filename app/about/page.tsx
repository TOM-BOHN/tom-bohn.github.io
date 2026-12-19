import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { PageShell } from '@/components/PageShell'
import { ProfilePhoto, ProfilePhotoPickers } from '@/components/ProfilePhoto'
import { ScrollReveal } from '@/components/ScrollReveal'
import { JumpBar } from '@/components/ui/JumpBar'
import { JUMP_BAR_SCROLL_MT, MD_STICKY_BELOW_JUMP_BAR } from '@/components/ui/scrollOffsets'
import {
  CICD,
  DRIVERS,
  EXPERTISE,
  HIGHLIGHTS,
  HISTORY,
  INTEGRATIONS,
  STACK,
  VIP_ACCESS_STEPS,
  VIP_PAGES,
} from '@/components/about/aboutContent'
import { LabeledList } from '@/components/ui/LabeledList'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SmartLink } from '@/components/ui/SmartLink'
import { GetInTouchButton, RequestVipButton } from '@/components/ui/ctaButtons'
import { SITE, pageMetadata } from '@/lib/site'
import { inlineLinkClass } from '@/components/ui/buttonStyles'
import { glassPanelClass } from '@/components/ui/TitledCard'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  path: '/about/',
  description:
    'About Thomas Bohn, Senior Manager of AI Products at Salesforce: background, what drives him, technical expertise, and how this site is built with Next.js and AI coding agents.',
})

/** Shared width for the page's two calls to action (Request VIP access and
 *  Get in touch), which sit close together, so they read as a matched pair. */
const ABOUT_CTA_CLASS = 'w-full justify-center sm:w-60'

/** The page's four top-level headings, shown in the sticky "On this page" bar. */
const OUTLINE = [
  { href: '#about-me', label: 'About me' },
  { href: '#about-this-page', label: 'About this page' },
  { href: '#vip-beta', label: 'VIP + Beta program' },
  { href: '#get-in-touch', label: 'Get in touch' },
]

/** The emoji lists under the bio: roomier rows than the arrow lists. */
const EMOJI_SECTIONS = [
  { id: 'highlights', title: 'Personal highlights', items: HIGHLIGHTS },
  { id: 'what-drives-me', title: 'What drives me', items: DRIVERS },
  { id: 'expertise', title: 'Technical expertise', items: EXPERTISE },
]

/** A titled block inside a section, linkable by its id (offset below the jump bar). */
function AboutSubsection({
  id,
  title,
  className = '',
  children,
}: {
  id: string
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={`${JUMP_BAR_SCROLL_MT} ${className}`}>
      <h3 className="text-lg font-semibold text-text-primary font-mono mb-3">{title}</h3>
      {children}
    </section>
  )
}

/** A top-level section (one of the OUTLINE headings) in the site's glass container, like the Home and Blog cards. */
function AboutSection({
  id,
  title,
  className = 'mb-10',
  children,
}: {
  id: string
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={`${glassPanelClass} ${JUMP_BAR_SCROLL_MT} ${className}`}>
      <SectionHeading className="mb-6">{title}</SectionHeading>
      {children}
    </section>
  )
}

export default function About() {
  return (
    <PageShell>
      <PageHeader
        title="ABOUT"
        spacing="compact"
        description="My background in product, data, and AI, and how I built this site. It runs from my bio, highlights, and expertise to the site's stack, the VIP + Beta program, and how to request access or get in touch."
      />

      <JumpBar items={OUTLINE} />

      {/* The photo sits beside the About me bio only, and stays in view while the bio scrolls (its
          grid holds it). During Winter Disco its dress-up pickers sit right under the photo on phones
          (the grid steps aside, display: contents, so the three can reorder), so the two share the
          screen, and across the page under the bio on desktop. */}
      <div className="flex flex-col gap-6 md:block mb-6">
        <div className="contents md:grid md:grid-cols-[auto_1fr] md:gap-8">
          <div
            className={`flex justify-center md:justify-start md:self-start md:mb-10 ${MD_STICKY_BELOW_JUMP_BAR} fade-in-up fade-in-up-delay-1`}
          >
            <ProfilePhoto />
          </div>

          <ScrollReveal className="order-last md:order-none">
            <AboutSection id="about-me" title="ABOUT ME">
              <div className="text-text-secondary leading-loose space-y-5">
                <p>
                  I&apos;m a product manager and software designer with 15+ years of experience leading data-driven
                  solutions and AI products. At Salesforce, I serve as Senior Manager of AI Products, where I focus on
                  improving Data Management Maturity (DMM) to feed AI and Agents with the trusted data, metadata, and
                  context needed for intelligent automation.
                </p>
                <p>
                  My approach combines product strategy with hands-on technical execution. I use software engineering
                  tools and large language models to define product requirements, explore concepts faster, and build
                  proof-of-concepts that directly validate customer needs. This hybrid approach allows me to understand
                  customer problems deeply and move quickly from concept to working prototypes.
                </p>
                <p>
                  Throughout my career, I&apos;ve architected enterprise data solutions, led organizational transformation
                  programs, and built products that drive measurable business impact. I founded the Data Visualization
                  Center of Excellence, managed enterprise DMM programs that improved scores by 20% year-over-year, and
                  mentored over 200 data visualization engineers supporting 30,000+ users.
                </p>
                <p>
                  I&apos;m passionate about data products that power AI, metadata management, and building context-rich
                  systems that enable trusted automation. My work spans data architecture, product strategy, and technical
                  implementation—from designing reference data applications to developing metadata AI products that
                  identify patterns in data lakes.
                </p>
                <p>
                  When I&apos;m not building products, I&apos;m learning and writing. I recently finished an{' '}
                  <Link href="/certifications/#education" className={inlineLinkClass}>
                    MS in Computer Science at CU Boulder
                  </Link>
                  , and I write about data governance, product strategy, and technical leadership to help others navigate
                  the intersection of data, AI, and product management.
                </p>
              </div>
            </AboutSection>
          </ScrollReveal>
        </div>

        <ProfilePhotoPickers className="md:mb-4 fade-in-up fade-in-up-delay-1" />
      </div>

      {/* Everything after About me runs full page width, so there's no empty
          strip under the photo. PageShell's bottom padding keeps Get in touch
          clear of the footer. */}
      {EMOJI_SECTIONS.map(({ id, title, items }) => (
        <ScrollReveal key={id}>
          <AboutSubsection id={id} title={title} className={`mb-10 ${glassPanelClass}`}>
            <LabeledList items={items} className="text-text-secondary leading-loose space-y-4" markerClassName="mt-1" />
          </AboutSubsection>
        </ScrollReveal>
      ))}

      <hr className="gradient-divider" />

      <ScrollReveal>
        <AboutSection id="about-this-page" title="ABOUT THIS PAGE">
          <div className="text-text-secondary leading-loose space-y-8">
            <p>
              This site is two things at once: my bio, and a working sample of how I build software. I design it
              myself, build it with AI coding agents, and keep the full source public on{' '}
              <SmartLink href={SITE.repoUrl} className={inlineLinkClass}>
                GitHub
              </SmartLink>
              .
            </p>

            <AboutSubsection id="site-stack" title="The stack">
              <LabeledList items={STACK} />
            </AboutSubsection>

            <AboutSubsection id="site-ai-workflow" title="Built with AI agents">
              <p>
                Changes start as a conversation with <strong className="text-text-primary">Claude Code</strong> or{' '}
                <strong className="text-text-primary">Cursor</strong>. The agents follow the repo&apos;s{' '}
                <code className="text-text-primary">AGENTS.md</code> and project rules, make the change on a branch,
                run the build, and check the result in a real browser at desktop and mobile sizes (using{' '}
                <strong className="text-text-primary">Playwright</strong> and a built-in preview) before opening a pull
                request. I review every change before it ships.
              </p>
            </AboutSubsection>

            <AboutSubsection id="site-cicd" title="CI/CD and staying current">
              <LabeledList items={CICD} />
            </AboutSubsection>

            <AboutSubsection id="site-integrations" title="Integrations">
              <LabeledList items={INTEGRATIONS} />
            </AboutSubsection>

            <AboutSubsection id="site-history" title="History">
              <LabeledList items={HISTORY} />
              <p className="mt-4">
                Every release since launch, with the pull requests behind it, is on the{' '}
                <Link href="/releases/" className={inlineLinkClass}>
                  Release Notes
                </Link>{' '}
                timeline.
              </p>
            </AboutSubsection>
          </div>
        </AboutSection>
      </ScrollReveal>

      <hr className="gradient-divider" />

      <ScrollReveal>
        <AboutSection id="vip-beta" title="VIP + BETA PROGRAM">
          <div className="text-text-secondary leading-loose space-y-8">
            <p>
              New pages start in a small VIP + Beta group before they open to everyone, so I can try ideas with a few
              people and shape them with their feedback.
            </p>

            <AboutSubsection id="vip-whats-in-it" title="What's in it">
              <LabeledList items={VIP_PAGES} />
            </AboutSubsection>

            <AboutSubsection id="vip-what-i-do" title="What I do">
              <p>
                I share pages while they&apos;re still taking shape, ask what&apos;s useful and what&apos;s missing, and
                keep iterating until a page is ready to open to everyone. The Hub, Links, and Learning pages went
                through the program this way before opening in December 2026.
              </p>
            </AboutSubsection>

            <AboutSubsection id="vip-access" title="How access works">
              <p className="mb-4">
                VIP pages are moving behind <strong className="text-text-primary">Cloudflare Access</strong>, with
                Cloudflare sitting in front of the site to check who&apos;s asking before a VIP page loads. Once it&apos;s
                switched on:
              </p>
              <LabeledList items={VIP_ACCESS_STEPS} />
            </AboutSubsection>

            <AboutSubsection id="vip-get-added" title="How to get added">
              <p className="mb-6">
                Send me a short email with who you are, how we know each other, and what you&apos;d like to see.
                Include the Google or GitHub email you&apos;ll sign in with, and I&apos;ll add it to the permitted list.
              </p>
              <RequestVipButton className={ABOUT_CTA_CLASS} />
            </AboutSubsection>
          </div>
        </AboutSection>
      </ScrollReveal>

      <hr className="gradient-divider" />

      <ScrollReveal>
        <AboutSection id="get-in-touch" title="GET IN TOUCH" className="">
          <p className="text-text-secondary leading-relaxed mb-6">
            I&apos;m always glad to meet fellow product managers, data professionals, and technical leaders, whether
            it&apos;s about data products, AI strategy, or working together. The Contact page has my email and
            LinkedIn, and the{' '}
            <Link href="/hub/" className={inlineLinkClass}>
              Hub
            </Link>{' '}
            lists every other profile.
          </p>
          <GetInTouchButton className={ABOUT_CTA_CLASS} />
        </AboutSection>
      </ScrollReveal>
    </PageShell>
  )
}
