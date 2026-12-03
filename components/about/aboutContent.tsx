import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * About page copy for the Personal highlights, What drives me, and Technical
 * expertise lists, kept apart from the page layout in app/about/page.tsx.
 */
export const LINK_CLASS = 'text-link hover:text-link-hover underline font-semibold'

export type EmojiItem = { emoji: string; label: string; body: ReactNode }

export const HIGHLIGHTS: EmojiItem[] = [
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

export const DRIVERS: EmojiItem[] = [
  { emoji: '🧩', label: 'Solving Complex Problems', body: 'Using data to uncover insights that drive business value and inform strategic decisions.' },
  { emoji: '👥', label: 'Building Teams', body: 'Creating environments where data professionals can thrive, grow, and do their best work.' },
  { emoji: '🚀', label: 'Continuous Innovation', body: 'Staying current with AI/ML developments and applying them to real business challenges.' },
  { emoji: '💼', label: 'Making Impact', body: 'Contributing to projects that improve decisions, outcomes, and the effectiveness of data-driven organizations.' },
]

export const EXPERTISE: EmojiItem[] = [
  { emoji: '🤖', label: 'AI & Machine Learning', body: 'Large Language Models (LLM), Prompt Engineering, GenAI, Agentforce, Metadata AI, Model Interpretability' },
  { emoji: '📊', label: 'Data Management & Analytics', body: 'Data Management Maturity (DMM), Data Governance, Data Architecture, Metadata Management, Data Quality, dbt, Spark, Trino, Snowflake, Data Warehousing, ETL/ELT Pipelines' },
  { emoji: '☁️', label: 'Salesforce Platform', body: 'Sales Cloud, Service Cloud, CRM Analytics (Einstein Analytics), Platform Development, Apex, Lightning Web Components, Flows, Salesforce DX, Integration Patterns' },
  { emoji: '📈', label: 'Data Visualization & BI', body: 'Tableau, Qlikview, MicroStrategy, Business Intelligence, Dashboard Design, Analytics Strategy' },
  { emoji: '💻', label: 'Programming & Languages', body: 'Python, R, SQL (PostgreSQL, Teradata, Oracle, HiveQL, SOQL), JavaScript, TypeScript, Bash, Java, C++' },
  { emoji: '⚙️', label: 'Product & Process', body: 'Product Strategy, Program Management, Solution Architecture, SDLC, Agile Methodologies, Change Management, Organizational Transformation' },
]

export function EmojiList({ items }: { items: EmojiItem[] }) {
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
