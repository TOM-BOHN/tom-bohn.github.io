/**
 * User-facing Share / URL-state copy, menu chrome, and banner placement
 * knobs. Edit here — not in React components. Spec:
 * docs/specs/url-deep-link-state.md.
 */

import type { ShareScope } from '@/lib/urlState'

export type ShareVariant = 'header' | 'button' | 'stand'

export type BannerTone = 'success' | 'conflict' | 'info'

export type UrlStateBannerKind =
  | 'conflict'
  | 'successSetup'
  | 'successSettings'
  | 'defaultApplied'

/** Sticky banner placement under the site header. */
export type BannerPlacement = 'under-header'

/**
 * All dismissible banner strings and placement knobs. `dismissMs: 0` means
 * manual dismiss only.
 */
export const shareMessages = {
  conflictTitle: "This link's settings could not be applied.",
  conflictBody: 'Shared settings in this link were skipped. The page opened with your usual theme and setup.',
  successSetupTitle: 'Page & layout applied.',
  successSetupBody: 'Theme, filters, and layout from the link are now active.',
  successSettingsTitle: 'Your shared look was applied.',
  successSettingsBody: 'Layout, theme, and display settings from the link are now active.',
  /** Shown when defaults replace a rejected or absent Share bundle without a hard conflict. */
  defaultAppliedTitle: 'Defaults loaded.',
  defaultAppliedBody: 'Shared settings were skipped; the site opened with its usual look.',
  placement: 'under-header' as BannerPlacement,
  /**
   * Gap below the live header bottom (`--site-header-h`) before the banner.
   * Edit this number to nudge the banner; it tracks real header height. When
   * a JumpBar is stuck, CSS also clears lights clearance + the bar height
   * (see `.url-state-banner` in `app/globals.css`).
   */
  bannerGapBelowHeaderPx: 20,
  /** Auto-dismiss after this many ms; 0 = manual only. Pauses while the banner is hovered or focused. */
  dismissMs: 10000,
  footerHint: 'Recipients get this view; private plans (V2ME) are never included.',
  menuTitle: 'Share',
  copyLabel: 'Copy link',
  copiedLabel: 'Link copied',
  copyFailedLabel: 'Copy is blocked in this browser. Copy the address bar instead.',
  nativeShareLabel: 'Share…',
  emailLabel: 'Email',
  emailSubjectPrefix: 'Link from',
  dismissLabel: 'Dismiss',
  standTooltip: 'Copy a link with this page and your full Disco setup.',
  standAriaLabel: 'Share this page and Disco setup',
  detailShareSrLabel: ' this page',
} as const

const BANNER_COPY: Record<UrlStateBannerKind, { title: string; body: string; tone: BannerTone }> = {
  conflict: {
    title: shareMessages.conflictTitle,
    body: shareMessages.conflictBody,
    tone: 'conflict',
  },
  successSetup: {
    title: shareMessages.successSetupTitle,
    body: shareMessages.successSetupBody,
    tone: 'success',
  },
  successSettings: {
    title: shareMessages.successSettingsTitle,
    body: shareMessages.successSettingsBody,
    tone: 'success',
  },
  defaultApplied: {
    title: shareMessages.defaultAppliedTitle,
    body: shareMessages.defaultAppliedBody,
    tone: 'info',
  },
}

/** Resolved title/body for a banner kind (from `shareMessages`). */
export function bannerCopy(kind: UrlStateBannerKind) {
  return BANNER_COPY[kind]
}

/**
 * Header / button Share menu rows. Flip `enabled` when a later PR wires that
 * scope; disabled rows stay out of the menu (config-driven, not hardcoded).
 * `variants` lists which Share UI variants may show the row (stand is settings-only).
 */
export const shareScopeOptions: readonly {
  id: ShareScope
  label: string
  tooltip: string
  /** Concept for the row icon (page / layout / sparkles). */
  icon: 'page' | 'setup' | 'settings'
  enabled: boolean
  variants: readonly ShareVariant[]
}[] = [
  {
    id: 'page',
    label: 'This page',
    tooltip: 'Copy a clean link to this page only—no filters, theme, or extras.',
    icon: 'page',
    enabled: true,
    variants: ['header', 'button'],
  },
  {
    id: 'setup',
    label: 'Page & layout',
    tooltip:
      'Include theme, filters, section, and layout toggles (timeline, Xanga panel)—not Disco or party lights.',
    icon: 'setup',
    enabled: true,
    variants: ['header', 'button'],
  },
  {
    id: 'settings',
    label: 'Everything you see',
    tooltip:
      'Include your full look: layout plus dark-mode stars, Disco, lights, hide text, hat, and track.',
    icon: 'settings',
    enabled: true,
    variants: ['header', 'button', 'stand'],
  },
] as const

/** Scopes the Share menu should show for a given variant. */
export function enabledShareScopes(variant: ShareVariant): ShareScope[] {
  return shareScopeOptions
    .filter((option) => option.variants.includes(variant) && (variant === 'stand' || option.enabled))
    .map((option) => option.id)
}
