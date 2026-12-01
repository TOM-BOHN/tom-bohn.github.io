import Image from 'next/image'
import Link from 'next/link'
import { FaMedium } from 'react-icons/fa'
import mediumHomepage from '@/data/medium-homepage.json'
import { RoleTypewriter } from '@/components/RoleTypewriter'
import { PageShell } from '@/components/PageShell'
import { ScrollReveal } from '@/components/ScrollReveal'
import { ThemeModeCard } from '@/components/home/ThemeModeCard'

export default function Home() {
  const featuredMediumArticles = Array.isArray(mediumHomepage.featuredArticles)
    ? mediumHomepage.featuredArticles.slice(0, 3)
    : []
  const mediumProfileUrl =
    typeof mediumHomepage.profileUrl === 'string' && mediumHomepage.profileUrl.length > 0
      ? mediumHomepage.profileUrl
      : 'https://medium.com/@ThomasLBohn'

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
            <a 
              href="/contact" 
              className="gradient-btn"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Get in touch
            </a>
            </div>
          
            {/* Right column - Profile picture with floating animation. Centered in
                its column both ways so it lines up with the middle of the text
                block (name → button) instead of hugging the top-right corner. */}
          <div className="flex items-center justify-center fade-in-up fade-in-up-delay-2">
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
          </div>

        {/* Gradient Divider */}
        <hr className="gradient-divider fade-in-up fade-in-up-delay-2" />

        {/* Project Cards Section */}
        <ScrollReveal className="mb-12">
          <h2 className="text-2xl font-bold mb-10 text-text-primary font-mono flex items-center gap-3">
            <span className="text-accent-orange">{'⟩'}</span>
            {'MY WORK'}
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Medium Card */}
            <div className="glass-card rounded-xl p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-linear-to-br from-btn-primary to-btn-primary-hover rounded-xl flex items-center justify-center icon-bounce shadow-lg">
                  <FaMedium className="w-8 h-8 text-btn-primary-text" aria-hidden="true" />
                </div>
                <h3 className="text-3xl font-bold text-text-primary">Medium</h3>
              </div>
              <p className="text-text-secondary mb-6 leading-loose">
                Writing about software engineering, Salesforce development, data engineering, 
                and technical leadership. Sharing insights, tutorials, and experiences from 
                building enterprise solutions.
              </p>
              <div className="mb-6">
                <p className="text-sm font-semibold text-text-primary mb-3 font-mono">RECENT ARTICLES:</p>
                <ul className="space-y-2 text-text-secondary">
                  {featuredMediumArticles.length > 0 ? (
                    featuredMediumArticles.map((article) => (
                      <li key={article.url} className="flex items-start gap-2">
                        <span className="text-accent-orange mt-1">→</span>
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link hover:text-link-hover underline"
                        >
                          {article.title}
                        </a>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-text-secondary">Run the Medium sync to populate articles.</li>
                  )}
                </ul>
              </div>
              <a
                href={mediumProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
              >
                READ ON MEDIUM 
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>

            {/* GitHub Card */}
            <div className="glass-card rounded-xl p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-linear-to-br from-gray-700 to-gray-900 rounded-xl flex items-center justify-center icon-bounce shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.197 22 16.442 22 12.017 22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-text-primary">GitHub</h3>
              </div>
              <p className="text-text-secondary mb-6 leading-loose">
                Open source projects, code samples, and contributions. Exploring new 
                technologies, building tools, and sharing code with the developer community.
              </p>
              <div className="mb-6">
                <p className="text-sm font-semibold text-text-primary mb-3 font-mono">FEATURED REPOS:</p>
                <ul className="space-y-2 text-text-secondary">
                  <li className="flex items-start gap-2">
                    <span className="text-accent-orange mt-1">→</span>
                    <a
                      href="https://github.com/TOM-BOHN/MsDS-deep-learing-gan-monet-painting/tree/main"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:text-link-hover underline"
                    >
                      deep-learing-gan-monet-painting
                    </a>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-orange mt-1">→</span>
                    <a
                      href="https://github.com/TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:text-link-hover underline"
                    >
                      deep-learing-cnn-cancer-detection
                    </a>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-orange mt-1">→</span>
                    <a
                      href="https://github.com/TOM-BOHN/MsDS-deep-learning-llm-classification-finetuning"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:text-link-hover underline"
                    >
                      deep-learning-llm-classification-finetuning
                    </a>
                  </li>
                </ul>
              </div>
              <a
                href="https://github.com/TOM-BOHN"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-link hover:text-link-hover font-semibold group"
              >
                VIEW ON GITHUB
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          </div>
        </ScrollReveal>

        {/* Gradient Divider */}
        <hr className="gradient-divider" />

        {/* Dig Deeper Section */}
        <ScrollReveal className="mb-8">
          <h2 className="text-2xl font-bold mb-8 text-text-primary font-mono flex items-center gap-3">
            <span className="text-accent-orange">{'⟩'}</span>
            {'DIG DEEPER'}
          </h2>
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
                {[
                  { href: '/hub', label: 'Hub', blurb: 'every profile and credential in one place' },
                  { href: '/links', label: 'Links', blurb: 'the tools and docs I use, grouped by workflow' },
                  { href: '/certifications', label: 'Learning', blurb: 'degrees, certifications, and 2026 goals' },
                ].map((page) => (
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
                Interested in early access? Reach out to request it.
              </p>
              <a
                href="mailto:hello@thomaslbohn.com"
                className="gradient-btn mt-auto self-start"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Request VIP Access
              </a>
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
                  href="/about#about-this-page"
                  className="inline-flex h-10 items-center gap-2 self-start rounded-sm border border-btn-secondary-border bg-btn-secondary px-4 text-sm font-semibold text-btn-secondary-text transition-colors hover:border-btn-secondary-hover hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text md:self-center"
                >
                  Read About This Page
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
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
