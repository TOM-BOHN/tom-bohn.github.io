'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { CloseIcon, ExpandIcon } from '@/components/ui/icons'
import { headerIconButtonClass, secondaryIconButtonClass } from '@/components/ui/buttonStyles'
import { eyebrowClass } from '@/components/ui/textStyles'
import { DRESS_UP_FULL, URL_STATE_KEYS, mergeSearchParams } from '@/lib/urlState'
import { notifyUrlChange } from '@/lib/urlHistory'
import { replaceUrlParam, useUrlParam } from '@/lib/useUrlParam'

/** Marks the history entry focus mode adds, so Back closes it rather than leaving the page. */
const FOCUS_ENTRY = 'dressUpFocus'

/** The link key and value for focus mode (`?dress=full`), in the address bar while it's open. */
const LINK_KEY = URL_STATE_KEYS.dress
const LINK_VALUE = DRESS_UP_FULL

/** This page's URL with focus mode's key on it. */
function linkedUrl() {
  const { pathname, search, hash } = window.location
  return `${pathname}${mergeSearchParams(search, { [LINK_KEY]: LINK_VALUE })}${hash}`
}

/**
 * Focus mode for the dress-up on phones and tablets: a Full screen (expand icon) button that opens the
 * photo and the dials in a full-screen modal dialog (native `<dialog>`, `showModal`), so
 * nothing else of the page shows and nothing scrolls (app/winter-hat.css). Picks apply live,
 * so leaving only closes it: the X, Escape, or the phone's Back. Opening adds one history
 * entry so Back has something to close; closing any other way takes that entry back off.
 * Focus goes back to the button. That entry's address carries `?dress=full`, so it can be
 * copied, and a page opened with it starts in focus mode (the page's own entry without the
 * key, then the open one, so Back still lands on the page).
 * Plan: docs/plans/dress-up-dial-picker.md → "Subplan: focus mode".
 */
export function PhotoDressFocus({
  title,
  hint,
  photo,
  children,
}: {
  title: string
  /** How the dials work, shown under the title (and read after it). */
  hint: string
  photo: ReactNode
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const hintId = useId()
  // Open while the address says so: the button pushes an entry with the key, Back pops it.
  const open = useUrlParam(LINK_KEY) === LINK_VALUE

  const enter = () => {
    window.history.pushState({ [FOCUS_ENTRY]: true }, '', linkedUrl())
    notifyUrlChange()
  }

  // The dialog follows the address. Shown once its photo and rows have rendered, so the dials
  // measure the full-screen room. A page opened with the key moves it to an entry of its own
  // first, so Back lands on the page rather than leaving the site.
  useEffect(() => {
    const box = dialog.current
    if (!box) return
    if (!open) {
      if (box.open) box.close()
      return
    }
    if (!window.history.state?.[FOCUS_ENTRY]) {
      replaceUrlParam(LINK_KEY, null)
      enter()
    }
    if (box.open) return
    box.showModal()
    closeButton.current?.focus()
  }, [open])

  // However it closed (X, Escape, Back), take the key off the address: drop the entry opening
  // added (unless Back already did), and hand focus back to the button (a tap on a phone doesn't
  // focus it, so the dialog alone wouldn't).
  const closed = () => {
    if (window.history.state?.[FOCUS_ENTRY]) window.history.back()
    else if (new URLSearchParams(window.location.search).has(LINK_KEY)) replaceUrlParam(LINK_KEY, null)
    openButton.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <button
        ref={openButton}
        type="button"
        aria-haspopup="dialog"
        aria-label="Dress up full screen"
        title="Full screen"
        onClick={enter}
        className={secondaryIconButtonClass}
      >
        <ExpandIcon />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={hintId}
        className="dress-focus"
        onClose={closed}
      >
        {open && (
          <div className="dress-focus-body">
            <div className="dress-focus-bar">
              <div>
                <h2 id={titleId} className={`${eyebrowClass} font-bold text-text-secondary`}>
                  {title}
                </h2>
                <p id={hintId} className="text-xs text-text-secondary">
                  {hint}
                </p>
              </div>
              <button ref={closeButton} type="button" aria-label="Close full screen" onClick={() => dialog.current?.close()} className={`${headerIconButtonClass} dress-focus-close`}>
                <CloseIcon />
              </button>
            </div>
            <div className="dress-focus-photo">{photo}</div>
            <div className="photo-dress-panel-body dress-focus-rows">{children}</div>
          </div>
        )}
      </dialog>
    </>
  )
}
