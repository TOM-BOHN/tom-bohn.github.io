'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { headerIconButtonClass } from './buttonStyles'
import { useDismiss } from '@/lib/useDismiss'

const VIEWPORT_PAD = 12
/** Matches Share and similar trays: `w-[min(22rem,…)]`. */
const DEFAULT_TRAY_WIDTH_PX = 22 * 16

interface HeaderPopoverProps {
  /** Trigger content, usually an 18px icon. Ignored when `trigger` is set. */
  icon?: ReactNode
  /** Full trigger contents (e.g. a labeled Share button). Overrides `icon`. */
  trigger?: ReactNode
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
  /** Defaults to the square header icon button. */
  triggerClassName?: string
  popupClassName?: string
  /** Tray content; `close()` closes it and returns focus to the trigger. */
  children: (close: () => void) => ReactNode
}

function clampTrayPlace(triggerBox: DOMRect, trayWidth: number): { top: number; right: number } {
  const width = Math.min(trayWidth, window.innerWidth - VIEWPORT_PAD * 2)
  let right = window.innerWidth - triggerBox.right
  const maxRight = Math.max(VIEWPORT_PAD, window.innerWidth - width - VIEWPORT_PAD)
  right = Math.min(Math.max(right, VIEWPORT_PAD), maxRight)
  return { top: triggerBox.bottom + 8, right }
}

/**
 * Header icon button that opens a small tray under it. Closes on an outside
 * tap, when focus moves out, or on Escape (returning focus to the trigger).
 * Used by the theme menu, star settings, and Share. The tray is a native
 * popover: drawn above the whole page (holiday lights included) while staying
 * next to its trigger in the DOM, so Tab goes from the button into the tray.
 * It stays inside the viewport on narrow screens.
 */
export function HeaderPopover({
  icon,
  trigger,
  label,
  title = label,
  popupRole,
  popupLabel,
  triggerProps,
  triggerClassName = `${headerIconButtonClass} text-accent`,
  popupClassName = '',
  children,
}: HeaderPopoverProps) {
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState<{ top: number; right: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const generatedId = useId()
  /** A caller-supplied id lets other controls hand focus back to this trigger. */
  const triggerId = triggerProps?.id ?? generatedId
  const popupId = useId()

  /** Focus the trigger (found by id, so render never reads a ref). */
  const focusTrigger = useCallback(() => document.getElementById(triggerId)?.focus(), [triggerId])
  const hide = useCallback(() => {
    setOpen(false)
    setPlace(null)
  }, [])
  /** Close and hand focus back to the trigger: what the tray's own controls call. */
  const close = useCallback(() => {
    hide()
    focusTrigger()
  }, [hide, focusTrigger])

  useDismiss(open, [containerRef], hide, focusTrigger)

  const placeFromTrigger = useCallback(() => {
    const el = document.getElementById(triggerId)
    if (!el) return null
    const measured = popupRef.current?.offsetWidth
    const trayWidth = measured && measured > 0 ? measured : DEFAULT_TRAY_WIDTH_PX
    return clampTrayPlace(el.getBoundingClientRect(), trayWidth)
  }, [triggerId])

  // Into the browser's top layer before paint (a plain fixed box where popovers aren't supported).
  useLayoutEffect(() => {
    if (open) popupRef.current?.showPopover?.()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onScrollOrResize = () => {
      const next = placeFromTrigger()
      if (next) setPlace(next)
    }
    // Remeasure after paint so a newly opened tray's real width clamps correctly.
    const raf = window.requestAnimationFrame(onScrollOrResize)
    window.addEventListener('resize', onScrollOrResize)
    window.addEventListener('scroll', onScrollOrResize, true)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
    }
  }, [open, placeFromTrigger])

  return (
    <div className="relative" ref={containerRef}>
      <button
        {...triggerProps}
        id={triggerId}
        type="button"
        onClick={() => {
          if (open) {
            hide()
            return
          }
          const next = placeFromTrigger()
          if (next) setPlace(next)
          setOpen(true)
        }}
        aria-haspopup={popupRole === 'dialog' ? 'dialog' : undefined}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        aria-label={label}
        title={title}
        className={triggerClassName}
      >
        {trigger ?? icon}
      </button>

      {open && place && (
        <div
          ref={popupRef}
          id={popupId}
          popover="manual"
          role={popupRole}
          aria-label={popupLabel}
          data-header-popover=""
          className={`fixed inset-auto overflow-hidden rounded-sm border border-border bg-bg-primary text-text-primary shadow-lg ${popupClassName}`}
          style={{ top: place.top, right: place.right }}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
