const HIGHLIGHT_CLASS = 'theme-toggle-highlight'
const HIGHLIGHT_MS = 2400

/**
 * Briefly pulses a header control (the theme toggle, the ✨ star button) so
 * visitors learn where it lives. No-op if it isn't on the page.
 */
export function highlightHeaderControl(selector: string) {
  const control = document.querySelector<HTMLElement>(selector)
  if (!control) return
  control.classList.remove(HIGHLIGHT_CLASS)
  // Restart the animation if it's already running.
  void control.offsetWidth
  control.classList.add(HIGHLIGHT_CLASS)
  window.setTimeout(() => control.classList.remove(HIGHLIGHT_CLASS), HIGHLIGHT_MS)
}
