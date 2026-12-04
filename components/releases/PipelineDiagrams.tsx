import type { ReactNode } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'

/*
  "How the site ships": three process flows drawn as wrapping lists of steps
  rather than fixed SVG, so they reflow at phone width and read as ordered
  lists to screen readers. They describe the process, not who does each
  step; the one human review gate is marked because it is a real control.
*/

interface Step {
  label: string
  detail?: string
  /** A step a person must approve. */
  gate?: boolean
  /** A step that only runs automatically (checks, builds, deploys). */
  auto?: boolean
}

function Arrow() {
  return (
    <span aria-hidden="true" className="px-1 text-text-secondary">
      →
    </span>
  )
}

/** Box height for a flow whose steps have a detail line: label + detail, so every box matches. */
const TALL = 'min-h-[3.25rem]'

function StepBox({ step, tall }: { step: Step; tall: boolean }) {
  const style = step.gate
    ? 'border-accent-orange bg-accent-orange/10'
    : step.auto
      ? 'border-dashed border-border'
      : 'border-border bg-bg-secondary/70'
  return (
    <span className={`inline-flex flex-col justify-center rounded-md border px-2.5 py-1.5 ${tall ? TALL : ''} ${style}`}>
      <span className="text-sm font-semibold text-text-primary">
        {step.gate && <span className="sr-only">Approval step: </span>}
        {step.label}
      </span>
      {step.detail && <span className="text-xs text-text-secondary">{step.detail}</span>}
    </span>
  )
}

function Flow({ label, steps }: { label?: string; steps: Step[] }) {
  // Every box in a flow is the same height, even on wrapped rows.
  const tall = steps.some((step) => step.detail)
  return (
    <div>
      {label && <p className="mb-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-text-secondary">{label}</p>}
      <ol className="flex flex-wrap items-center gap-y-2">
        {steps.map((step, i) => (
          <li key={step.label} className="inline-flex items-center">
            {i > 0 && <Arrow />}
            <StepBox step={step} tall={tall} />
          </li>
        ))}
      </ol>
    </div>
  )
}

function Diagram({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-bg-secondary/40 p-3 sm:p-4">
      <h3 className="text-base font-semibold text-text-primary">{title}</h3>
      <p className="mb-3 mt-0.5 text-sm text-text-secondary">{intro}</p>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

export function PipelineDiagrams() {
  return (
    <section aria-labelledby="how-it-ships" className="mt-14">
      <SectionHeading id="how-it-ships" className="mb-3">
        HOW THE SITE SHIPS
      </SectionHeading>
      <ul className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary" aria-label="Legend">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-5 rounded-sm border border-border bg-bg-secondary/70" /> Step
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-5 rounded-sm border border-dashed border-border" /> Automatic
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-5 rounded-sm border border-accent-orange bg-accent-orange/10" /> Needs my approval
        </li>
      </ul>
      <div className="grid gap-4">
        <Diagram title="How code ships" intro="Every change, from a typo to a new page, takes the same path to the live site.">
          <Flow
            steps={[
              { label: 'Idea or issue' },
              { label: 'Branch', detail: 'one change per branch' },
              { label: 'Pull request', detail: 'into sandbox' },
              { label: 'Checks', detail: 'CodeQL, project pages', auto: true },
              { label: 'Merge to sandbox' },
              { label: 'Build + promotion PR', detail: 'sandbox → main', auto: true },
              { label: 'Review', gate: true },
              { label: 'Deploy', detail: 'GitHub Pages', auto: true },
            ]}
          />
          <Flow
            label="Dependency upgrades join at the pull request"
            steps={[
              { label: 'Dependabot', detail: 'weekly npm, monthly Actions', auto: true },
              { label: 'Grouped PR' },
              { label: 'Breaks?', detail: 'migrate issue + fix PR' },
            ]}
          />
        </Diagram>

        <Diagram title="How content gets in" intro="Content comes from rerunnable scripts, not copy and paste, so it can be refreshed any time.">
          <Flow
            label="Blog"
            steps={[
              { label: 'Medium posts' },
              { label: 'npm run sync:medium', auto: true },
              { label: 'Markdown + images' },
              { label: 'Blog and home page' },
            ]}
          />
          <Flow
            label="Project pages"
            steps={[
              { label: 'Public sources' },
              { label: 'npm run projects:sources', detail: 'private backup + Internet Archive', auto: true },
              { label: 'Written page' },
              { label: 'projects:check', auto: true },
            ]}
          />
          <Flow
            label="Data Science pages"
            steps={[
              { label: 'MsDS repositories' },
              { label: 'npm run projects:ds', auto: true },
              { label: 'Brief + figures' },
              { label: 'Project page' },
            ]}
          />
          <Flow
            label="Learning"
            steps={[
              { label: 'Credly, Accredible, Trailhead' },
              { label: 'Badge pipelines', auto: true },
              { label: 'Learning page' },
            ]}
          />
        </Diagram>

        <Diagram title="How these release notes are made" intro="This page is generated from the site's own git history, then curated.">
          <Flow
            steps={[
              { label: 'Merged PRs' },
              { label: 'Bursts', detail: 'split on quiet gaps', auto: true },
              { label: 'Initiatives', detail: 'grouped by branch and area', auto: true },
              { label: 'Releases', detail: 'split on scope', auto: true },
              { label: 'Scores', detail: 'effort and visible change', auto: true },
              { label: 'Curate', detail: 'titles, tiers, eras', gate: true },
              { label: 'This page' },
            ]}
          />
        </Diagram>
      </div>
    </section>
  )
}
