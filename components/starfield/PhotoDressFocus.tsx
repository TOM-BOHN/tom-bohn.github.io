'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CloseIcon, ExpandIcon } from '@/components/ui/icons'
import { headerIconButtonClass, secondaryIconButtonClass } from '@/components/ui/buttonStyles'
import { eyebrowClass } from '@/components/ui/textStyles'

/** Marks the history entry focus mode adds, so Back closes it rather than leaving the page. */
const FOCUS_ENTRY = 'dressUpFocus'

/**
 * Focus mode for the dress-up on phones and tablets: a Full screen (expand icon) button that opens the
 * photo and the dials in a full-screen modal dialog (native `<dialog>`, `showModal`), so
 * nothing else of the page shows and nothing scrolls (app/winter-hat.css). Picks apply live,
 * so leaving only closes it: the X, Escape, or the phone's Back. Opening adds one history
 * entry so Back has something to close; closing any other way takes that entry back off.
 * Focus goes back to the button.
 * Plan: docs/plans/dress-up-dial-picker.md → "Subplan: focus mode".
 */
export function PhotoDressFocus({ title, photo, children }: { title: string; photo: ReactNode; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const titleId = useId()

  // Shown once its photo and rows have rendered, so the dials measure the full-screen room.
  useEffect(() => {
    if (!open || dialog.current?.open) return
    dialog.current?.showModal()
    closeButton.current?.focus()
    const onBack = () => dialog.current?.close()
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [open])

  const enter = () => {
    window.history.pushState({ [FOCUS_ENTRY]: true }, '')
    setOpen(true)
  }

  // However it closed, drop the entry opening added (unless Back already did), and hand focus
  // back to the button (a tap on a phone doesn't focus it, so the dialog alone wouldn't).
  const closed = () => {
    setOpen(false)
    if (window.history.state?.[FOCUS_ENTRY]) window.history.back()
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
        className="dress-focus"
        onClose={closed}
      >
        {open && (
          <div className="dress-focus-body">
            <div className="dress-focus-bar">
              <h2 id={titleId} className={`${eyebrowClass} font-bold text-text-secondary`}>
                {title}
              </h2>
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
