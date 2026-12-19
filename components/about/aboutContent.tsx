import Link from 'next/link'
import type { ReactNode } from 'react'
import { inlineLinkClass } from '@/components/ui/buttonStyles'
import type { LabeledItem } from '@/components/ui/LabeledList'
import { navItems } from '@/lib/nav'

/**
 * The About page's lists, kept apart from the page layout in
 * app/about/page.tsx. Each renders through LabeledList: the emoji lists with
 * a marker per item, the rest behind the default arrow.
 */

const code = (text: string): ReactNode => <code className="text-text-primary">{text}</code>

export const HIGHLIGHTS: LabeledItem[] = [
  {
    marker: '🎓',
    label: 'Lifelong learner',
    body: (
      <>
        An MS in Computer Science, 40+ certifications, and hands-on experiments with new tools. See the{' '}
        <Link href="/certifications/" className={inlineLinkClass}>Learning page</Link>.
      </>
    ),
  },
  {
    marker: '📚',
    label: 'Knowledge sharing',
    body: (
      <>
        Articles on data governance, technical writing, and engineering leadership, summarized on the{' '}
        <Link href="/blog/" className={inlineLinkClass}>blog</Link>.
      </>
    ),
  },
  { marker: '🌱', label: 'Growth mindset', body: 'Always exploring new technologies, methods, and approaches to hard problems.' },
  { marker: '💡', label: 'Innovation', body: 'Bridging academic research and practical business applications to deliver real-world value.' },
]

export const DRIVERS: LabeledItem[] = [
  { marker: '🧩', label: 'Solving complex problems', body: 'Using data to uncover insights that drive business value and inform strategic decisions.' },
  { marker: '👥', label: 'Building teams', body: 'Creating environments where data professionals can thrive, grow, and do their best work.' },
  { marker: '🚀', label: 'Continuous innovation', body: 'Staying current with AI/ML developments and applying them to real business challenges.' },
  { marker: '💼', label: 'Making impact', body: 'Contributing to projects that improve decisions, outcomes, and the effectiveness of data-driven organizations.' },
]

export const EXPERTISE: LabeledItem[] = [
  { marker: '🤖', label: 'AI & machine learning', body: 'Large Language Models (LLM), Prompt Engineering, GenAI, Agentforce, Metadata AI, Model Interpretability' },
  { marker: '📊', label: 'Data management & analytics', body: 'Data Management Maturity (DMM), Data Governance, Data Architecture, Metadata Management, Data Quality, dbt, Spark, Trino, Snowflake, Data Warehousing, ETL/ELT Pipelines' },
  { marker: '☁️', label: 'Salesforce platform', body: 'Sales Cloud, Service Cloud, CRM Analytics (Einstein Analytics), Platform Development, Apex, Lightning Web Components, Flows, Salesforce DX, Integration Patterns' },
  { marker: '📈', label: 'Data visualization & BI', body: 'Tableau, Qlikview, MicroStrategy, Business Intelligence, Dashboard Design, Analytics Strategy' },
  { marker: '💻', label: 'Programming & languages', body: 'Python, R, SQL (PostgreSQL, Teradata, Oracle, HiveQL, SOQL), JavaScript, TypeScript, Bash, Java, C++' },
  { marker: '⚙️', label: 'Product & process', body: 'Product Strategy, Program Management, Solution Architecture, SDLC, Agile Methodologies, Change Management, Organizational Transformation' },
]

export const STACK: LabeledItem[] = [
  { label: 'Framework', body: 'Next.js 16 (App Router) and React 19, statically exported and served from GitHub Pages' },
  { label: 'Language', body: 'TypeScript 6 across components, data loaders, and build scripts' },
  { label: 'Design', body: 'Tailwind CSS 4 with a token-based design system and three themes: light, dark, and Xanga' },
  {
    label: 'Content',
    body: 'Markdown blog posts and project case studies (gray-matter and remark), and JSON data files for the Hub, Links, Learning, Projects, V2ME, music, and Release Notes',
  },
  {
    label: 'UI libraries',
    body: 'react-icons for brand logos, dnd-kit and react-markdown for the V2ME editor, sanitize-html for safe rendering, and obscenity to screen names on the holiday card',
  },
]

export const CICD: LabeledItem[] = [
  {
    label: 'Pull requests',
    body: (
      <>
        every change lands on a {code('sandbox')} branch through a pull request, which must pass the build, lint, unit
        tests, and a docs check, with GitHub CodeQL scanning each one
      </>
    ),
  },
  {
    label: 'Promotion',
    body: (
      <>
        merging to {code('sandbox')} runs a GitHub Actions workflow that builds the site and opens a sandbox → main pull
        request for review
      </>
    ),
  },
  { label: 'Deploy', body: <>merging to {code('main')} builds and deploys to GitHub Pages</> },
  {
    label: 'Dependabot',
    body: 'checks npm packages weekly and GitHub Actions monthly, opening grouped upgrade pull requests; an upgrade that breaks gets a tracking issue and a dedicated fix instead of being ignored',
  },
]

export const INTEGRATIONS: LabeledItem[] = [
  { label: 'Medium', body: 'a sync script turns my Medium posts into Markdown and features recent articles on the home page' },
  {
    label: 'Credentials',
    body: 'badge pipelines for Credly, Accredible, and Trailhead collect the images and metadata on the Learning page',
  },
  {
    label: 'Xanga sidebar',
    body: 'live weather from Open-Meteo, a SoundCloud player, recent podcast episodes from RSS feeds, and a retro hit counter',
  },
  {
    label: 'Images',
    body: 'sharp composes the social preview image and the favicon set, and Playwright takes the before-and-after screenshots on the Release Notes',
  },
  {
    label: 'Domain',
    body: 'Cloudflare DNS for thomaslbohn.com, with a Content Security Policy that limits scripts and connections to the services above',
  },
]

export const HISTORY: LabeledItem[] = [
  {
    label: 'January 2026',
    body: 'launched as a Next.js 16 site on GitHub Pages with a custom domain. Xanga mode, the Hub, Learning, and Projects were in the first build; Cursor agents added the Xanga sidebar applets and VIP navigation that first week, and the V2ME planner followed on January 20',
  },
  {
    label: 'July 2026',
    body: 'the sandbox → main promotion workflow and Dependabot turned releases and upgrades into reviewed pull requests',
  },
  { label: 'November 2026', body: 'moved to Tailwind CSS 4 and TypeScript 6 as part of keeping the stack current' },
  {
    label: 'December 2026',
    body: 'Claude Code joined the workflow: a reworked Xanga layout, Hub, Links, and Learning opened to everyone, dark mode as the default, this expanded write-up, and a Data Science group of project pages generated from my MS repositories by a rerunnable capture script',
  },
]

/** The VIP + Beta pages, named and described as in the site nav. */
export const VIP_PAGES: LabeledItem[] = navItems('vip').map(({ label, blurb }) => ({ label, body: blurb }))

/** The VIP + Beta page names as a phrase ("V2ME or Projects"), so the steps follow the nav. */
const vipPageNames = new Intl.ListFormat('en', { type: 'disjunction' }).format(VIP_PAGES.map(({ label }) => label))

export const VIP_ACCESS_STEPS: LabeledItem[] = [
  { label: 'Sign in', body: `opening ${vipPageNames} sends you to a Cloudflare sign-in page instead of the page itself` },
  { label: 'Verify', body: 'you confirm your identity with your Google or GitHub account' },
  {
    label: 'Allow list',
    body: "if that account's email is on the permitted list, you're let through; otherwise access is denied",
  },
]
