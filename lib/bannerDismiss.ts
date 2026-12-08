/**
 * Auto-dismiss timing for the URL-state banner. Duration comes from
 * `shareMessages.dismissMs` (10s). Pause while hovered/focused; resume with the
 * remaining time. `dismissMs: 0` means manual only. Reduced motion does not
 * change the budget (the UI skips opacity transitions). Client-safe (no React).
 */

export type BannerDismissOptions = {
  /** Total auto-dismiss budget in ms; 0 = manual only. */
  dismissMs: number
  /** Called when the timer fires. */
  onDismiss: () => void
  /** `Date.now`-compatible clock (injectable for tests). */
  now?: () => number
  /** `setTimeout` / `clearTimeout` (injectable for tests). */
  setTimer?: (fn: () => void, ms: number) => number
  clearTimer?: (id: number) => void
}

/**
 * Controllable auto-dismiss timer: start, pause (hover/focus), resume, stop.
 * Pausing freezes remaining ms; resume schedules that remainder.
 */
export function createBannerDismissTimer(options: BannerDismissOptions) {
  const now = options.now ?? Date.now
  const setTimer = options.setTimer ?? ((fn, ms) => window.setTimeout(fn, ms))
  const clearTimer = options.clearTimer ?? ((id) => window.clearTimeout(id))

  let remaining = Math.max(0, options.dismissMs)
  let deadline = 0
  let timerId: number | null = null
  let paused = false
  let stopped = false

  function clear() {
    if (timerId != null) {
      clearTimer(timerId)
      timerId = null
    }
  }

  function fire() {
    timerId = null
    if (stopped) return
    stopped = true
    options.onDismiss()
  }

  function schedule(ms: number) {
    clear()
    if (stopped || ms <= 0 || options.dismissMs <= 0) {
      if (!stopped && options.dismissMs > 0 && ms <= 0) fire()
      return
    }
    deadline = now() + ms
    timerId = setTimer(fire, ms)
  }

  function start() {
    if (stopped || options.dismissMs <= 0) return
    remaining = options.dismissMs
    paused = false
    schedule(remaining)
  }

  function pause() {
    if (stopped || paused || options.dismissMs <= 0 || timerId == null) return
    remaining = Math.max(0, deadline - now())
    paused = true
    clear()
  }

  function resume() {
    if (stopped || !paused || options.dismissMs <= 0) return
    paused = false
    schedule(remaining)
  }

  function stop() {
    stopped = true
    clear()
  }

  return {
    start,
    pause,
    resume,
    stop,
    /** Test helper: ms left before dismiss (0 if stopped / manual). */
    getRemaining: () => {
      if (stopped || options.dismissMs <= 0) return 0
      if (paused || timerId == null) return remaining
      return Math.max(0, deadline - now())
    },
    isPaused: () => paused,
  }
}
