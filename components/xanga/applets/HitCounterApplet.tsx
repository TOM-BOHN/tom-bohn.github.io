'use client'

import { useFetched } from '@/lib/useFetched'
import { APPLET_NOTE_CLASS, couldNotLoad } from './appletStyles'

// Abacus is a free, keyless, CORS-enabled drop-in replacement for CountAPI
// (api.countapi.xyz shut down, which broke this counter). Same API shape:
// /hit/<namespace>/<key> increments, /get/<namespace>/<key> reads, both
// return { value }. Its origin must stay in the CSP connect-src (app/layout.tsx).
const COUNTER_ORIGIN = 'https://abacus.jasoncameron.dev'
const NAMESPACE = 'thomaslbohn.com'
// Local dev counts separately so testing doesn't inflate the real number.
const KEY = process.env.NODE_ENV === 'production' ? 'site-hits' : 'site-hits-dev'

/** Odometer width: the count is zero-padded to this many digits. */
const DIGITS = 7

type CounterResponse = {
  value: number
}

const padCounter = (n: number) => String(Math.max(0, Math.floor(n))).padStart(DIGITS, '0')

function readSessionFlag(key: string): boolean {
  try {
    return sessionStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function writeSessionFlag(key: string): void {
  try {
    sessionStorage.setItem(key, '1')
  } catch {
    // Storage blocked (private mode etc.) - worst case we count a reload twice.
  }
}

/** Counts this visit once per browser session (later page loads only read), and returns the total. */
async function loadCount(signal: AbortSignal): Promise<number> {
  const sessionKey = `xanga-hit:${NAMESPACE}:${KEY}`
  const shouldIncrement = !readSessionFlag(sessionKey)
  const action = shouldIncrement ? 'hit' : 'get'
  const url = `${COUNTER_ORIGIN}/${action}/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Counter request failed (${res.status})`)
  const json = (await res.json()) as CounterResponse
  if (typeof json.value !== 'number') throw new Error('Unexpected counter response')
  if (shouldIncrement) writeSessionFlag(sessionKey)
  return json.value
}

export function HitCounterApplet() {
  const { data: count, failed } = useFetched(loadCount)
  const label = count === null ? (failed ? 'Hit count unavailable' : 'Loading hit count') : `${count.toLocaleString('en-US')} hits`

  return (
    <div className="space-y-2">
      <div className="border border-border bg-black px-3 py-2">
        <p role="img" aria-label={label} className="font-mono text-lg tracking-widest text-[#39ff14]">
          <span aria-hidden="true">{count === null ? '-'.repeat(DIGITS) : padCounter(count)}</span>
        </p>
      </div>
      <p role="status" className={APPLET_NOTE_CLASS}>
        {failed ? couldNotLoad('the hit count') : 'Real hits (per session).'}
      </p>
    </div>
  )
}
