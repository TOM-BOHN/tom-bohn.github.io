'use client'

import { useCallback, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { headerIconButtonClass } from './buttonStyles'
import { useDismiss } from '@/lib/useDismiss'

interface HeaderPopoverProps {
  /** Trigger content, usually an 18px icon. */
  icon: ReactNode
  /** Accessible name for the trigger. */
  label: string
  /** Hover tooltip; defaults to `label`. */
  title?: string
  /**
   * `group` for a few pressable choices (a disclosure: no arrow-key menu to
   * learn), `dialog` for controls such as sliders.
   */
  popupRole: 'group' | 'dialog'
  popupLabel: string
  /** Extra trigger attributes (e.g. a data hook other components look for, or an `id`, which must be unique on the page). */
  triggerProps?: ButtonHTMLAttributes<HTMLButtonElement> & Record<`data-${string}`, string | boolean>
  popupClassName?: string
  /** Tray content; `close()` closes it and returns focus to the trigger. */
  children: (close: () => void) => ReactNode
}

/**
 * Header icon button that opens a small tray under it. Closes on an outside
 * tap, when focus moves out, or on Escape (returning focus to the trigger).
 * Used by the theme menu and the star settings.
 */
export function HeaderPopover({
  icon,
  label,
  title = label,
  popupRole,
  popupLabel,
  triggerProps,
  popupClassName = '',
  children,
}: HeaderPopoverProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const generatedId = useId()
  /** A caller-supplied id lets other controls hand focus back to this trigger. */
  const triggerId = triggerProps?.id ?? generatedId
  const popupId = useId()

  /** Focus the trigger (found by id, so render never reads a ref). */
  const focusTrigger = useCallback(() => document.getElementById(triggerId)?.focus(), [triggerId])
  const hide = useCallback(() => setOpen(false), [])
  /** Close and hand focus back to the trigger: what the tray's own controls call. */
  const close = useCallback(() => {
    hide()
    focusTrigger()
  }, [hide, focusTrigger])

  useDismiss(open, [containerRef], hide, focusTrigger)

  return (
    <div className="relative" ref={containerRef}>
      <button
        {...triggerProps}
        id={triggerId}
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup={popupRole === 'dialog' ? 'dialog' : undefined}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        aria-label={label}
        title={title}
        className={`${headerIconButtonClass} text-accent`}
      >
        {icon}
      </button>

      {open && (
        <div
          id={popupId}
          role={popupRole}
          aria-label={popupLabel}
          className={`absolute right-0 top-full z-20 mt-2 overflow-hidden rounded-sm border border-border bg-bg-primary shadow-lg ${popupClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
