'use client'

import {
  FaCheck,
  FaEnvelope,
  FaFileAlt,
  FaLink,
  FaShareAlt,
  FaSlidersH,
  FaThLarge,
} from 'react-icons/fa'
import { HeaderPopover } from '@/components/ui/HeaderPopover'
import { secondaryButtonClass, secondaryButtonSmClass } from '@/components/ui/buttonStyles'
import { shareMessages, shareScopeOptions } from '@/lib/shareMessages'
import { useShareLinks, useStandShareLink, type ShareVariant } from '@/lib/useShareLinks'
import type { ShareScope } from '@/lib/urlState'
import { SITE } from '@/lib/site'

type ScopeOption = (typeof shareScopeOptions)[number]

const SCOPE_ICON: Record<ScopeOption['icon'], typeof FaFileAlt> = {
  page: FaFileAlt,
  setup: FaThLarge,
  settings: FaSlidersH,
}

type ShareActions = ReturnType<typeof useShareLinks>

function ScopeActions({
  scope,
  actions,
}: {
  scope: ShareScope
  actions: ShareActions
}) {
  const { status, copyScope, nativeShare, emailHref, canNativeShare, messages } = actions

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        className={secondaryButtonSmClass}
        title={messages.copyLabel}
        onClick={() => {
          void copyScope(scope)
        }}
      >
        {status === 'copied' ? (
          <>
            <FaCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.copiedLabel}
          </>
        ) : (
          <>
            <FaLink className="h-3.5 w-3.5" aria-hidden="true" />
            {messages.copyLabel}
          </>
        )}
      </button>
      {canNativeShare && (
        <button
          type="button"
          className={secondaryButtonSmClass}
          title={messages.nativeShareLabel}
          onClick={() => {
            void nativeShare(scope)
          }}
        >
          <FaShareAlt className="h-3.5 w-3.5" aria-hidden="true" />
          {messages.nativeShareLabel}
        </button>
      )}
      <a href={emailHref(scope)} className={secondaryButtonSmClass} title={messages.emailLabel}>
        <FaEnvelope className="h-3.5 w-3.5" aria-hidden="true" />
        {messages.emailLabel}
      </a>
      {status === 'failed' && (
        <span role="status" className="basis-full text-xs text-text-secondary">
          {messages.copyFailedLabel}
        </span>
      )}
      {status === 'copied' && <span role="status" className="sr-only">{messages.copiedLabel}</span>}
    </div>
  )
}

function MenuChrome({ title, variant }: { title: string; variant: ShareVariant }) {
  const actions = useShareLinks(title, variant)

  return (
    <>
      <div className="border-b border-border px-3 py-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {shareMessages.menuTitle}
      </div>
      <div className="flex flex-col">
        {actions.options.map((option) => {
          const Icon = SCOPE_ICON[option.icon]
          return (
            <div key={option.id} className="border-b border-border/60 px-3 py-2.5 last:border-b-0">
              <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{option.label}</span>
              </div>
              <p className="mb-2 text-xs leading-snug text-text-secondary">{option.tooltip}</p>
              <ScopeActions scope={option.id} actions={actions} />
            </div>
          )
        })}
        <p className="px-3 py-2 text-[0.7rem] leading-snug text-text-secondary">{shareMessages.footerHint}</p>
      </div>
    </>
  )
}

function StandShareButton({ title }: { title: string }) {
  const { status, shareSettings, messages } = useStandShareLink(title)
  return (
    <button
      type="button"
      className={secondaryButtonSmClass}
      title={messages.standTooltip}
      aria-label={messages.standAriaLabel}
      onClick={() => {
        void shareSettings()
      }}
    >
      {status === 'copied' ? (
        <FaCheck className="h-4 w-4" aria-hidden="true" />
      ) : (
        <FaShareAlt className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{status === 'copied' ? messages.copiedLabel : messages.menuTitle}</span>
    </button>
  )
}

/**
 * Reusable Share control.
 * - `header`: icon beside theme / stars (Page scope enabled in PR1).
 * - `button`: secondary button on detail pages; same menu.
 * - `stand`: settings-only one-shot for the DJ stand (PR3); no dropdown.
 */
export function ShareMenu({
  title,
  variant = 'header',
}: {
  title: string
  variant?: ShareVariant
}) {
  if (variant === 'stand') return <StandShareButton title={title} />

  if (variant === 'button') {
    return (
      <HeaderPopover
        trigger={
          <>
            <FaShareAlt className="h-4 w-4" aria-hidden="true" />
            Share<span className="sr-only">{shareMessages.detailShareSrLabel}</span>
          </>
        }
        label={shareMessages.menuTitle}
        title={shareMessages.menuTitle}
        popupRole="group"
        popupLabel={shareMessages.menuTitle}
        triggerClassName={secondaryButtonClass}
        popupClassName="w-[min(22rem,calc(100vw-1.5rem))]"
      >
        {() => <MenuChrome title={title} variant="button" />}
      </HeaderPopover>
    )
  }

  return (
    <HeaderPopover
      icon={<FaShareAlt className="h-[18px] w-[18px]" aria-hidden="true" />}
      label={shareMessages.menuTitle}
      title={shareMessages.menuTitle}
      popupRole="group"
      popupLabel={shareMessages.menuTitle}
      popupClassName="w-[min(22rem,calc(100vw-1.5rem))]"
    >
      {() => <MenuChrome title={title} variant="header" />}
    </HeaderPopover>
  )
}

/** Header Share icon — always visible in the header icon list. */
export function HeaderShareMenu({ title = SITE.name }: { title?: string }) {
  return <ShareMenu title={title} variant="header" />
}
