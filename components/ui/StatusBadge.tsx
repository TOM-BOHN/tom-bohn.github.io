import type { ReactNode } from 'react'

const TONES = {
  /** Done, shipped, on this site. */
  accent: 'border-status-accent/60 bg-status-accent/10 text-status-accent',
  /** In progress, active. */
  /* Text in the hover shade: the plain orange is too light to read at 12px on light backgrounds. */
  orange: 'border-accent-orange/60 bg-accent-orange/10 text-status-orange',
  /** A kind rather than a state (a project phase). */
  neutral: 'theme-control border-text-secondary/40 bg-text-secondary/10 text-text-secondary',
} as const
export type StatusTone = keyof typeof TONES

/** The site's one status / type pill: goal progress, project status, artifact type, "On this site". */
export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 align-middle text-xs font-semibold ${TONES[tone]}`}
    >
      {children}
    </span>
  )
}
