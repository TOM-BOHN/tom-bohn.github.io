'use client'

/**
 * SoundCloud's Widget API (https://developers.soundcloud.com/docs/api/html5-widget),
 * loaded on demand: only the DJ stand needs play/pause events, so normal page
 * views never fetch it. Allowed by script-src https://w.soundcloud.com in the
 * CSP (app/layout.tsx).
 */

const API_SRC = 'https://w.soundcloud.com/player/api.js'

/** The parts of the widget the site uses. */
export interface SoundCloudWidget {
  bind(event: string, listener: () => void): void
  play(): void
  toggle(): void
}

interface SoundCloudApi {
  Widget: ((iframe: HTMLIFrameElement) => SoundCloudWidget) & {
    Events: { READY: string; PLAY: string; PAUSE: string; FINISH: string }
  }
}

declare global {
  interface Window {
    SC?: SoundCloudApi
  }
}

let loading: Promise<SoundCloudApi> | null = null

/** Loads the API script once (later calls share the same promise). */
export function loadSoundCloudApi(): Promise<SoundCloudApi> {
  if (window.SC) return Promise.resolve(window.SC)
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = API_SRC
    script.async = true
    script.onload = () => (window.SC ? resolve(window.SC) : reject(new Error('SoundCloud Widget API missing')))
    script.onerror = () => {
      loading = null
      reject(new Error('SoundCloud Widget API failed to load'))
    }
    document.head.appendChild(script)
  })
  return loading
}
