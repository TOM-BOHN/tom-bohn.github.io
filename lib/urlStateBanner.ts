/**
 * Tiny pub/sub for the dismissible URL-state banner. Client modules call
 * `showUrlStateBanner` after validate/apply; `UrlStateBanner` subscribes.
 * No React imports so hooks and pure helpers can both use it.
 */

import type { UrlStateBannerKind } from '@/lib/shareMessages'

export type UrlStateBannerEvent = {
  kind: UrlStateBannerKind
  /** Bumps so the same kind can re-show after dismiss. */
  id: number
}

type Listener = (event: UrlStateBannerEvent | null) => void

let current: UrlStateBannerEvent | null = null
let nextId = 1
const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) listener(current)
}

/** Show a banner (success, conflict, or default-applied). */
export function showUrlStateBanner(kind: UrlStateBannerKind) {
  current = { kind, id: nextId++ }
  emit()
}

/** Dismiss the current banner. */
export function dismissUrlStateBanner() {
  if (!current) return
  current = null
  emit()
}

export function getUrlStateBanner(): UrlStateBannerEvent | null {
  return current
}

export function subscribeUrlStateBanner(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Map a Share-only validate/apply result onto banner copy.
 * Conflict uses `conflictTitle` + `conflictBody` (could not apply + defaults
 * loaded). Successful apply uses the setup/settings success strings. Callers
 * that leave defaults without a Share bundle can pass `defaultApplied`.
 */
export function announceShareValidation(
  result:
    | { ok: true; kind: 'none' | 'setup' | 'settings' }
    | { ok: false; reason: 'conflict' }
    | { ok: true; kind: 'defaultApplied' },
) {
  if (!result.ok) {
    showUrlStateBanner('conflict')
    return
  }
  if (result.kind === 'setup') showUrlStateBanner('successSetup')
  if (result.kind === 'settings') showUrlStateBanner('successSettings')
  if (result.kind === 'defaultApplied') showUrlStateBanner('defaultApplied')
}
