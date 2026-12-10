'use client'

import type { IconType } from 'react-icons'
import { FaCheck, FaEnvelope, FaFileAlt, FaLink, FaShareAlt, FaSlidersH, FaThLarge } from 'react-icons/fa'
import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { secondaryButtonClass, secondaryButtonSmClass } from '@/components/ui/buttonStyles'
import { shareMessages, shareScopeOptions } from '@/lib/shareMessages'
import { useShareLink } from '@/lib/useShareLinks'
import type { ShareScope } from '@/lib/urlState'

const SCOPE_ICON: Record<ShareScope, IconType> = {
  page: FaFileAlt,
  setup: FaThLarge,
  settings: FaSlidersH,
}

const ACTION_ICON_CLASS = 'h-3.5 w-3.5'

/** One scope: what the link carries, and its own copy / share / email buttons. */
function ShareRow({ option, title }: { option: (typeof shareScopeOptions)[number]; title?: string }) {
  const { status, copyLink, shareOrCopy, emailHref, canNativeShare } = useShareLink(option.id, title)
  const Icon = SCOPE_ICON[option.id]
  const copied = status === 'copied'
  const CopyIcon = copied ? FaCheck : FaLink
  // Every row has the same buttons, so each one's name says which link it's for.
  const forScope = <span className="sr-only">: {option.label}</span>

  return (
    <div className="border-b border-border/60 px-3 py-2.5 last:border-b-0">
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-text-primary">
        <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
        <span>{option.label}</span>
      </div>
      <p className="mb-2 text-xs leading-snug text-text-secondary">{option.tooltip}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={secondaryButtonSmClass} onClick={copyLink}>
          <CopyIcon className={ACTION_ICON_CLASS} aria-hidden="true" />
          {copied ? shareMessages.copiedLabel : shareMessages.copyLabel}
          {forScope}
        </button>
        {canNativeShare && (
          <button type="button" className={secondaryButtonSmClass} onClick={shareOrCopy}>
            <FaShareAlt className={ACTION_ICON_CLASS} aria-hidden="true" />
            {shareMessages.nativeShareLabel}
            {forScope}
          </button>
        )}
        <a href={emailHref()} className={secondaryButtonSmClass}>
          <FaEnvelope className={ACTION_ICON_CLASS} aria-hidden="true" />
          {shareMessages.emailLabel}
          {forScope}
        </a>
        <span role="status" className={status === 'failed' ? 'basis-full text-xs text-text-secondary' : 'sr-only'}>
          {status === 'failed' && shareMessages.copyFailedLabel}
          {copied && shareMessages.copiedLabel}
        </span>
      </div>
    </div>
  )
}

const TRIGGERS = {
  /** Icon beside the theme and star buttons. */
  header: { icon: <FaShareAlt className="h-[18px] w-[18px]" aria-hidden="true" /> },
  /** Labeled secondary button on blog posts and project pages (ShareButton). */
  button: {
    trigger: (
      <>
        <FaShareAlt className="h-4 w-4" aria-hidden="true" />
        Share<span className="sr-only">{shareMessages.detailShareSrLabel}</span>
      </>
    ),
    triggerClassName: secondaryButtonClass,
  },
} as const

interface ShareMenuProps {
  variant: keyof typeof TRIGGERS
  /** What's being shared; defaults to the open page's title. */
  title?: string
}

/** Share button and its tray: one row per scope (lib/shareMessages.ts). */
export function ShareMenu({ variant, title }: ShareMenuProps) {
  return (
    <HeaderPopover
      {...TRIGGERS[variant]}
      label={shareMessages.menuTitle}
      popupRole="group"
      popupLabel={shareMessages.menuTitle}
      popupClassName="w-[min(22rem,calc(100vw-1.5rem))]"
    >
      {() => (
        <>
          <div className="border-b border-border px-3 py-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            {shareMessages.menuTitle}
          </div>
          {shareScopeOptions.map((option) => (
            <ShareRow key={option.id} option={option} title={title} />
          ))}
          <p className="px-3 py-2 text-[0.7rem] leading-snug text-text-secondary">{shareMessages.footerHint}</p>
        </>
      )}
    </HeaderPopover>
  )
}
