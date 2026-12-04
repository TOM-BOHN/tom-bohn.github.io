import type { ReactNode, Ref } from 'react'

/*
 * The vertical timeline frame that Release Notes and the Projects timeline
 * share: an axis line down the left edge, and year headings marked on it.
 * What sits on the axis between years (release cards, era labels, project
 * entries, span bars) stays with each timeline.
 */

interface TimelineAxisProps {
  children: ReactNode
  /** Extra classes for the box, e.g. `@container`. */
  className?: string
  ref?: Ref<HTMLDivElement>
}

/** A box with the axis line down its left edge; children draw over it. */
export function TimelineAxis({ children, className = '', ref }: TimelineAxisProps) {
  return (
    <div ref={ref} className={`relative ${className}`}>
      <span aria-hidden="true" className="absolute bottom-0 left-2 top-0 w-0.5 bg-border/70" />
      {children}
    </div>
  )
}

interface TimelineYearProps {
  year: string
  /** Left padding that clears the axis: the same gutter as the timeline's entries. */
  gutter: string
  /** Heading level, from where the timeline sits in the page's outline. */
  level: 2 | 3
  /** A short note beside the year, e.g. "1 work · 6 side". */
  subtitle?: ReactNode
  id?: string
  headingRef?: Ref<HTMLHeadingElement>
  /** Extra classes for the heading, e.g. a scroll margin when it's a jump target. */
  headingClassName?: string
}

/** A year's heading, with its dot on the axis. */
export function TimelineYear({ year, gutter, level, subtitle, id, headingRef, headingClassName = '' }: TimelineYearProps) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return (
    <div className={`relative mb-4 flex items-baseline gap-3 ${gutter}`}>
      <span
        aria-hidden="true"
        className="absolute left-0.5 top-1.5 h-4 w-4 rounded-full bg-accent-orange ring-4 ring-bg-primary"
      />
      <Heading ref={headingRef} id={id} className={`font-mono text-xl font-bold text-text-primary ${headingClassName}`}>
        {year}
      </Heading>
      {subtitle && <p className="text-xs uppercase tracking-wider text-text-secondary">{subtitle}</p>}
    </div>
  )
}
