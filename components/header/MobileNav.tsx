'use client'

import { Fragment, type Ref } from 'react'
import { PageLink } from '@/components/ui/PageLink'
import { NAV_SECTIONS, VIP_TITLE, isActivePath } from '@/lib/nav'
import { VipSrLabel } from './VipSrLabel'
import { focusRingClass, headerIconButtonClass } from '@/components/ui/buttonStyles'
import { LockFilledIcon, MenuIcon } from '@/components/ui/icons'

const TRAY_ID = 'mobile-nav'

/** Hamburger button that opens and closes the mobile tray (below large screens). */
export function MobileNavToggle({ open, onToggle, ref }: { open: boolean; onToggle: () => void; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={TRAY_ID}
      aria-label={open ? 'Close menu' : 'Open menu'}
      className={`lg:hidden ${headerIconButtonClass} text-text-primary`}
    >
      <MenuIcon open={open} />
    </button>
  )
}

/**
 * The mobile tray: every nav section as a row of buttons under a divider
 * label. Expands and collapses with the grid-rows trick (no JS height
 * measuring needed).
 */
export function MobileNav({ open, pathname, ref }: { open: boolean; pathname: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      id={TRAY_ID}
      // A landmark, but via role: a <nav> here would pick up the `header nav a`
      // link-color rules (`.site-header nav a` in app/globals.css and app/xanga.css) meant for the bar.
      role="navigation"
      aria-label="Site menu"
      // Collapsed to zero height, but its links would still be in the tab
      // order: keep keyboard and screen-reader users out until it opens.
      inert={!open}
      className={`lg:hidden grid overflow-hidden transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
        open ? 'grid-rows-[1fr] mt-4' : 'grid-rows-[0fr]'
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex flex-col gap-3 pb-2">
          {NAV_SECTIONS.map((section, index) => (
            <Fragment key={section.id}>
              {index > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-px bg-border" aria-hidden="true" />
                  <span className="text-xs text-text-secondary px-2">{section.label}</span>
                  <div className="flex-1 h-px bg-border" aria-hidden="true" />
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                {section.items.map((item) => {
                  const isActive = isActivePath(pathname, item.href)
                  return (
                    <PageLink
                      key={item.href}
                      href={item.href}
                      className={`px-3 py-1.5 rounded text-sm transition-colors flex items-center justify-center gap-1.5 flex-1 min-w-[70px] ${focusRingClass} ${
                        isActive
                          ? 'bg-accent text-on-accent'
                          : 'bg-bg-secondary text-text-secondary hover:bg-accent-orange hover:text-on-accent-orange'
                      }`}
                      title={section.vip ? VIP_TITLE : undefined}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {section.vip && <LockFilledIcon className={isActive ? 'opacity-100' : 'opacity-60'} />}
                      <span>{item.label}</span>
                      {section.vip && <VipSrLabel />}
                    </PageLink>
                  )
                })}
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}
