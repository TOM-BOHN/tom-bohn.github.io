import { NEW_TAB_LABEL } from '@/lib/format'

/**
 * Small inline SVG icons that were copy-pasted across pages. All are
 * decorative (aria-hidden); pair them with visible text or an aria-label.
 */
type IconProps = { className?: string }

/** 24px outline glyph (2px rounded stroke). Exported for brands.tsx. */
export function Stroke({ d, className = 'w-4 h-4', strokeWidth = 2 }: IconProps & { d: string; strokeWidth?: number }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} d={d} />
    </svg>
  )
}

/** Filled glyph, 18px by default like the header's theme icons. */
function Filled({ d, className = 'block', size = 18 }: IconProps & { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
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

type StrokeIconProps = IconProps & { strokeWidth?: number }

/** ⌄ chevron for dropdowns and "expand all". */
export function ChevronDownIcon({ className = 'w-4 h-4', strokeWidth }: StrokeIconProps) {
  return <Stroke className={className} strokeWidth={strokeWidth} d="M19 9l-7 7-7-7" />
}

/** ⌃ chevron: back to top, "collapse all". */
export function ChevronUpIcon({ className = 'w-4 h-4', strokeWidth }: StrokeIconProps) {
  return <Stroke className={className} strokeWidth={strokeWidth} d="M5 15l7-7 7 7" />
}

/** ‹ chevron (Xanga sidebar rail). */
export function ChevronLeftIcon({ className = 'w-4 h-4', strokeWidth }: StrokeIconProps) {
  return <Stroke className={className} strokeWidth={strokeWidth} d="M15 6l-6 6 6 6" />
}

/** › chevron (Xanga sidebar rail). */
export function ChevronRightIcon({ className = 'w-4 h-4', strokeWidth }: StrokeIconProps) {
  return <Stroke className={className} strokeWidth={strokeWidth} d="M9 6l6 6-6 6" />
}

/** ⇄ two arrows: move something to the other side. */
export function SwapIcon({ className = 'w-4 h-4', strokeWidth }: StrokeIconProps) {
  return <Stroke className={className} strokeWidth={strokeWidth} d="M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7" />
}

const CROSS = 'M6 18L18 6M6 6l12 12'

/** ☰ menu button; `open` swaps it for ✕. */
export function MenuIcon({ open, className = 'h-5 w-5' }: IconProps & { open: boolean }) {
  return <Stroke className={className} d={open ? CROSS : 'M4 6h16M4 12h16M4 18h16'} />
}

/** ✕ for a close button. */
export function CloseIcon({ className = 'h-5 w-5' }: IconProps) {
  return <Stroke className={className} d={CROSS} />
}

/** Four corners pointing out: open something full screen. */
export function ExpandIcon({ className = 'h-4 w-4' }: IconProps) {
  return <Stroke className={className} d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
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

/** ☀ sun: the light theme. */
export function SunIcon({ className }: IconProps) {
  return (
    <Filled
      className={className}
      d="M12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12Zm0-16a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1Zm0 18a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1ZM2 12a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1Zm18 0a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2h-1a1 1 0 0 1-1-1ZM4.22 4.22a1 1 0 0 1 1.42 0l.7.7a1 1 0 1 1-1.4 1.42l-.72-.7a1 1 0 0 1 0-1.42Zm13.44 13.44a1 1 0 0 1 1.42 0l.7.7a1 1 0 1 1-1.4 1.42l-.72-.7a1 1 0 0 1 0-1.42ZM19.78 4.22a1 1 0 0 1 0 1.42l-.7.7a1 1 0 1 1-1.42-1.4l.7-.72a1 1 0 0 1 1.42 0ZM6.34 17.66a1 1 0 0 1 0 1.42l-.7.7a1 1 0 1 1-1.42-1.4l.72-.72a1 1 0 0 1 1.4 0Z"
    />
  )
}

/** ☾ moon: the dark theme. */
export function MoonIcon({ className }: IconProps) {
  return <Filled className={className} d="M21 14.5A8.5 8.5 0 0 1 9.5 3a.75.75 0 0 0-.86-.98A10 10 0 1 0 21.98 15.36a.75.75 0 0 0-.98-.86Z" />
}

/** ★ star: the Xanga theme. */
export function StarIcon({ className }: IconProps) {
  return <Filled className={className} d="M12 2 9.5 8H3l5.25 3.9L6.5 18 12 14.2 17.5 18l-1.75-6.1L21 8h-6.5L12 2Z" />
}

/** Small filled padlock (14px) marking VIP + Beta pages in the site nav. Unlike LockIcon, an outline card icon. */
export function LockFilledIcon({ className }: IconProps) {
  return (
    <Filled
      size={14}
      className={className}
      d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10z"
    />
  )
}
