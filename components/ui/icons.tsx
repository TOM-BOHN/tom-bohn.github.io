/**
 * Small inline SVG icons that were copy-pasted across pages. All are
 * decorative (aria-hidden); pair them with visible text or an aria-label.
 */
type IconProps = { className?: string }

function Stroke({ d, className = 'w-4 h-4' }: IconProps & { d: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  )
}

/** → arrow used on "read more" style links; nudges right on group hover. */
export function ArrowRightIcon({ className = 'w-4 h-4 transition-transform group-hover:translate-x-1' }: IconProps) {
  return <Stroke className={className} d="M17 8l4 4m0 0l-4 4m4-4H3" />
}

/** Plus / minus glyph for collapsible section headers. */
export function ToggleIcon({ expanded, className = 'w-5 h-5 text-accent shrink-0' }: IconProps & { expanded: boolean }) {
  return <Stroke className={className} d={expanded ? 'M20 12H4' : 'M12 4v16m8-8H4'} />
}

export function MailIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <Stroke
      className={className}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  )
}

export function KeyIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <Stroke
      className={className}
      d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
    />
  )
}

/** Screen-reader hint for links that open in a new tab. */
export function NewTabHint() {
  return <span className="sr-only"> (opens in a new tab)</span>
}
