'use client'

/**
 * Tiny localStorage store for useSyncExternalStore. Same-tab writes don't
 * fire the `storage` event, so writes notify subscribers directly.
 *
 * A page scene (lib/sceneModel.ts, entered by components/scene/SceneHost.tsx)
 * lays values over some keys: while it's on, those keys read and write the
 * scene, never localStorage, so a page can show a look without saving it.
 */
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

/** The active page scene's values, or null when no scene is on. */
let scene: Map<string, string | null> | null = null

/** Values written while the browser blocks storage (e.g. Safari's "Block all cookies"), so a choice still holds for the visit. */
const memory = new Map<string, string | null>()

export function subscribeToStorage(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function readStorage(key: string): string | null {
  if (scene?.has(key)) return scene.get(key) ?? null
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Write (or with `null`, remove) a value and notify subscribers. Returns false if storage is unavailable. */
export function writeStorage(key: string, value: string | null): boolean {
  if (scene?.has(key)) {
    scene.set(key, value)
    notify()
    return true
  }
  const ok = persist(key, value)
  notify()
  return ok
}

function persist(key: string, value: string | null): boolean {
  let ok = true
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    memory.delete(key)
  } catch {
    // Private mode or quota: nothing persisted, so keep it in memory for this visit.
    memory.set(key, value)
    ok = false
  }
  return ok
}

/** Show `values` in place of the saved ones for their keys, until leaveScene or keepScene. */
export function enterScene(values: Readonly<Record<string, string | null>>) {
  scene = new Map(Object.entries(values))
  notify()
}

/** Back to the visitor's own saved values; nothing the scene showed is kept. */
export function leaveScene() {
  if (!scene) return
  scene = null
  notify()
}

/** Save what the scene shows now (with any changes made in it), then leave it. */
export function keepScene() {
  if (!scene) return
  const kept = scene
  scene = null
  kept.forEach((value, key) => persist(key, value))
  notify()
}
