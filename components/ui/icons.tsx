import { NEW_TAB_LABEL } from '@/lib/format'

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

/** Filled 18px glyph, sized like the header's theme icons. */
function Filled({ d, className = 'block' }: IconProps & { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className={className}>
      <path fill="currentColor" d={d} />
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

/** ⌄ chevron for dropdowns. */
export function ChevronDownIcon({ className = 'w-4 h-4' }: IconProps) {
  return <Stroke className={className} d="M19 9l-7 7-7-7" />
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

export function LockOpenIcon({ className = 'w-7 h-7' }: IconProps) {
  return <Stroke className={className} d="M8 11V7a4 4 0 117.75-1.4M6 21h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm6-5v2" />
}

export function LockIcon({ className = 'w-7 h-7' }: IconProps) {
  return <Stroke className={className} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
}

export function CodeIcon({ className = 'w-7 h-7' }: IconProps) {
  return <Stroke className={className} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
}

/** Arrow leaving a box: an external link. */
export function ExternalIcon({ className = 'h-3.5 w-3.5' }: IconProps) {
  return <Stroke className={className} d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
}

/** Archive box: a saved copy (Internet Archive). */
export function ArchiveIcon({ className = 'h-3.5 w-3.5' }: IconProps) {
  return <Stroke className={className} d="M4 7h16M5 7l1 12a1 1 0 001 1h10a1 1 0 001-1l1-12M9 11h6M6 4h12l2 3H4l2-3z" />
}

/** Screen-reader hint for links that open in a new tab. */
export function NewTabHint() {
  return <span className="sr-only">{NEW_TAB_LABEL}</span>
}

/** ✨ sparkles: the dark theme's star settings button. */
export function SparklesIcon({ className }: IconProps) {
  return (
    <Filled
      className={className}
      d="M10 2.5l1.9 5.1 5.1 1.9-5.1 1.9L10 16.5l-1.9-5.1L3 9.5l5.1-1.9L10 2.5Zm8 10l.95 2.05L21 15.5l-2.05.95L18 18.5l-.95-2.05L15 15.5l2.05-.95L18 12.5Z"
    />
  )
}

/** ⏻ power: ends Disco mode and resets the stars. */
export function PowerIcon({ className = 'block w-[18px] h-[18px]' }: IconProps) {
  return <Stroke className={className} d="M12 3v8M6.34 6.34a8 8 0 1 0 11.32 0" />
}
