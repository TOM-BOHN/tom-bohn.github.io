'use client'

import { useCallback, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { headerIconButtonClass } from './buttonStyles'

interface HeaderPopoverProps {
  /** Trigger content, usually an 18px icon. */
  icon: ReactNode
  /** Accessible name for the trigger. */
  label: string
  /** Hover tooltip; defaults to `label`. */
  title?: string
  /** `menu` for a list of choices, `dialog` for controls such as sliders. */
  popupRole: 'menu' | 'dialog'
  popupLabel: string
  /** Extra trigger attributes (e.g. a data hook other components look for, or an `id`, which must be unique on the page). */
  triggerProps?: ButtonHTMLAttributes<HTMLButtonElement> & Record<`data-${string}`, string | boolean>
  popupClassName?: string
  /** Tray content; `close()` closes it and returns focus to the trigger. */
  children: (close: () => void) => ReactNode
}

/**
 * Header icon button that opens a small tray under it. Closes on an outside
 * click or Escape (returning focus to the trigger). Used by the theme menu.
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

  /** Close and hand focus back to the trigger (found by id, so render never reads a ref). */
  const close = useCallback(() => {
    setOpen(false)
    document.getElementById(triggerId)?.focus()
  }, [triggerId])

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, close])

  return (
    <div className="relative" ref={containerRef}>
      <button
        {...triggerProps}
        id={triggerId}
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup={popupRole}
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
