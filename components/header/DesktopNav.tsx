'use client'

import { Fragment } from 'react'
import { PageLink } from '@/components/ui/PageLink'
import { NAV_SECTIONS, VIP_TITLE, isActivePath } from '@/lib/nav'
import { VipSrLabel } from './VipSrLabel'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { LockFilledIcon } from '@/components/ui/icons'

// Desktop nav link with an animated underline indicator that grows in from
// the center on hover, and stays put (in the accent color) on the active page.
function DesktopNavLink({
  href,
  label,
  isActive,
  vip,
}: {
  href: string
  label: string
  isActive: boolean
  vip?: boolean
}) {
  return (
    <PageLink
      href={href}
      className={`group relative flex items-center gap-1.5 pb-1 rounded transition-colors ${focusRingClass} ${
        isActive ? 'text-accent font-semibold' : 'text-text-secondary hover:text-accent-orange-text'
      }`}
      title={vip ? VIP_TITLE : undefined}
      aria-current={isActive ? 'page' : undefined}
    >
      {vip && (
        <LockFilledIcon className="opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity motion-reduce:transition-none" />
      )}
      <span>{label}</span>
      {vip && <VipSrLabel />}
      {vip && (
        <span aria-hidden="true" className="absolute -top-1 -right-1 text-[9px] font-bold text-accent-orange-text opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity motion-reduce:transition-none">
          VIP
        </span>
      )}
      <span
        aria-hidden="true"
        className={`absolute -bottom-0.5 left-0 h-0.5 w-full origin-center scale-x-0 bg-accent-orange transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:scale-x-100 ${
          isActive ? 'scale-x-100 bg-accent' : ''
        }`}
      />
    </PageLink>
  )
}

/** The header's page links on large screens, one bar-separated group per nav section. */
export function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <div className="hidden lg:flex items-center space-x-3 xl:space-x-6">
      {NAV_SECTIONS.map((section, index) => (
        <Fragment key={section.id}>
          {index > 0 && <div className="h-4 w-px bg-border" aria-hidden="true" />}
          {section.items.map((item) => (
            <DesktopNavLink
              key={item.href}
              href={item.href}
              label={item.label}
              isActive={isActivePath(pathname, item.href)}
              vip={section.vip}
            />
          ))}
        </Fragment>
      ))}
    </div>
  )
}
