import podcastData from '@/data/podcasts.json'

/**
 * Latest episodes for the Xanga Now Listening applet (browser only: it adds
 * a script tag and parses XML). Shows live in data/podcasts.json.
 */

export type PodcastShow = (typeof podcastData.shows)[number]

/** An episode as a feed returned it: every field untrusted, the link unchecked. */
interface RawEpisode {
  title?: string
  link?: string
  pubDate?: string
}

export interface ShowStatus {
  show: PodcastShow
  /** The latest episode; undefined when none came back. */
  latest?: { title?: string; pubDate?: string }
  /** A safe http(s) link: the latest episode's, else the show's site. Undefined when neither is usable. */
  link?: string
  /** The show's lookup failed (details went to the console). */
  failed?: boolean
}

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
function toSafeHttpUrl(url: string | undefined): string | undefined {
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
async function fromItunes(show: PodcastShow): Promise<RawEpisode | undefined> {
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
async function fromRss(show: PodcastShow, signal: AbortSignal): Promise<RawEpisode | undefined> {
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
    const link = toSafeHttpUrl(episode?.link) ?? toSafeHttpUrl(show.siteUrl)
    return { show, link, latest: episode && { title: episode.title, pubDate: episode.pubDate } }
  } catch (error) {
    if (signal.aborted) throw error
    console.error(`${show.name}:`, error)
    return { show, failed: true }
  }
}

/**
 * Every show's latest episode, plus when they were fetched (ISO). One show
 * failing never fails the rest; every show failing (offline, both sources
 * blocked) rejects, so the applet shows one message instead of one per show.
 */
export async function loadPodcasts(signal: AbortSignal) {
  const shows = await Promise.all(podcastData.shows.map((show) => latestFor(show, signal)))
  if (shows.every((status) => status.failed)) throw new Error('Every podcast lookup failed')
  return { shows, updatedAt: new Date().toISOString() }
}
