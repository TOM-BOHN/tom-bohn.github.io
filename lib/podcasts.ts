import podcastData from '@/data/podcasts.json'

/**
 * Latest episodes for the Xanga Now Listening applet (browser only: it adds
 * a script tag and parses XML). Shows live in data/podcasts.json.
 */

export type PodcastShow = (typeof podcastData.shows)[number]

export interface PodcastEpisode {
  title?: string
  /** A safe http(s) link: the episode, else the show's site. Undefined when neither is usable. */
  link?: string
  pubDate?: string
}

export interface ShowStatus {
  show: PodcastShow
  /** The latest episode; undefined when none came back. */
  latest?: PodcastEpisode
  /** The show's lookup failed (details went to the console). */
  failed?: boolean
}

export const PODCAST_SHOWS: readonly PodcastShow[] = podcastData.shows

const JSONP_TIMEOUT_MS = 10000

/** Loads a JSONP endpoint (no CORS needed) through a one-off global callback. */
function jsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    // crypto.randomUUID() rather than Math.random(): only to avoid a
    // predictable or colliding global callback name on window.
    const callbackName = `__jsonp_cb_${crypto.randomUUID().replace(/-/g, '_')}`
    const callbacks = window as unknown as Record<string, ((data: T) => void) | undefined>
    const script = document.createElement('script')
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('JSONP timed out'))
    }, JSONP_TIMEOUT_MS)

    function cleanup() {
      window.clearTimeout(timeout)
      delete callbacks[callbackName]
      script.remove()
    }

    callbacks[callbackName] = (data) => {
      cleanup()
      resolve(data)
    }
    const sep = url.includes('?') ? '&' : '?'
    script.src = `${url}${sep}callback=${encodeURIComponent(callbackName)}`
    script.onerror = () => {
      cleanup()
      reject(new Error('JSONP failed to load'))
    }
    document.body.appendChild(script)
  })
}

/**
 * Episode links come from third-party responses (the RSS fallback through a
 * public proxy), so they're untrusted: only http(s) URLs reach an href, never
 * a javascript: or data: URL from a compromised feed.
 */
export function toSafeHttpUrl(url: string | undefined): string | undefined {
  if (!url) return undefined
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.toString()
  } catch {
    // Not a valid absolute URL.
  }
  return undefined
}

type ItunesLookup = {
  results?: Array<{
    wrapperType?: string
    kind?: string
    trackName?: string
    releaseDate?: string
    episodeUrl?: string
    trackViewUrl?: string
  }>
}

/** iTunes lookup over JSONP: fast and CORS-free. Undefined when it fails or has no episode. */
async function fromItunes(show: PodcastShow): Promise<PodcastEpisode | undefined> {
  try {
    const url = `https://itunes.apple.com/lookup?id=${show.collectionId}&entity=podcastEpisode&limit=1`
    const { results } = await jsonp<ItunesLookup>(url)
    const episode = (Array.isArray(results) ? results : []).find(
      (r) => r.wrapperType === 'podcastEpisode' || r.kind === 'podcast-episode'
    )
    if (!episode) return undefined
    return { title: episode.trackName, link: episode.episodeUrl ?? episode.trackViewUrl, pubDate: episode.releaseDate }
  } catch {
    return undefined
  }
}

/** The RSS feed's first item through AllOrigins, for when JSONP is blocked (extensions, CSP). */
async function fromRss(show: PodcastShow, signal: AbortSignal): Promise<PodcastEpisode | undefined> {
  const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(show.feedUrl)}`, { signal })
  if (!res.ok) return undefined
  const item = new DOMParser().parseFromString(await res.text(), 'text/xml').querySelector('item')
  const text = (tag: string) => item?.querySelector(tag)?.textContent ?? undefined
  const episode = { title: text('title'), link: text('link'), pubDate: text('pubDate') }
  return episode.title || episode.link || episode.pubDate ? episode : undefined
}

async function latestFor(show: PodcastShow, signal: AbortSignal): Promise<ShowStatus> {
  try {
    const episode = (await fromItunes(show)) ?? (await fromRss(show, signal))
    if (!episode) return { show }
    return { show, latest: { ...episode, link: toSafeHttpUrl(episode.link) ?? toSafeHttpUrl(show.siteUrl) } }
  } catch (error) {
    if (signal.aborted) throw error
    console.error(`${show.name}:`, error)
    return { show, failed: true }
  }
}

/** Every show's latest episode, plus when they were fetched (ISO). One show failing never fails the rest. */
export async function loadPodcasts(signal: AbortSignal) {
  const shows = await Promise.all(PODCAST_SHOWS.map((show) => latestFor(show, signal)))
  return { shows, updatedAt: new Date().toISOString() }
}
