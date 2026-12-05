'use client'

import { useEffect, type RefObject } from 'react'

/**
 * Closes an open tray (popover, mobile menu) the usual ways: a tap or click
 * outside `refs`, Escape, or keyboard focus moving outside them. `onDismiss`
 * gets `true` for Escape, so the caller can hand focus back to its trigger.
 *
 * `pointerdown` rather than `mousedown`, which iOS only fires on clickable
 * elements. Focus leaving counts only when it lands somewhere (Safari doesn't
 * focus clicked buttons, so a click inside can blur to nothing).
 */
export function useDismiss(
  open: boolean,
  refs: RefObject<HTMLElement | null>[],
  onDismiss: (byEscape: boolean) => void
) {
  useEffect(() => {
    if (!open) return
    const inside = (target: EventTarget | null) =>
      target instanceof Node && refs.some((ref) => ref.current?.contains(target))

    function handlePointerDown(event: PointerEvent) {
      if (!inside(event.target)) onDismiss(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss(true)
    }
    function handleFocusIn(event: FocusEvent) {
      if (!inside(event.target)) onDismiss(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
    }
    // `refs` is a fresh array each render; the refs inside it are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onDismiss])
}
