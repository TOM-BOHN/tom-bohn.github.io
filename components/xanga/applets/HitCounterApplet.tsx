'use client'

import { useEffect, useState } from 'react'

// Abacus is a free, keyless, CORS-enabled drop-in replacement for CountAPI
// (api.countapi.xyz shut down, which broke this counter). Same API shape:
// /hit/<namespace>/<key> increments, /get/<namespace>/<key> reads, both
// return { value }. Its origin must stay in the CSP connect-src (app/layout.tsx).
const COUNTER_ORIGIN = 'https://abacus.jasoncameron.dev'
const NAMESPACE = 'thomaslbohn.com'
// Local dev counts separately so testing doesn't inflate the real number.
const KEY = process.env.NODE_ENV === 'production' ? 'site-hits' : 'site-hits-dev'

type CounterResponse = {
  value: number
}

function padCounter(n: number, digits = 7): string {
  const s = String(Math.max(0, Math.floor(n)))
  return s.length >= digits ? s : '0'.repeat(digits - s.length) + s
}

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

export function HitCounterApplet() {
  const [count, setCount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const sessionKey = `xanga-hit:${NAMESPACE}:${KEY}`
    const shouldIncrement = !readSessionFlag(sessionKey)
    const action = shouldIncrement ? 'hit' : 'get'
    const url = `${COUNTER_ORIGIN}/${action}/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Counter request failed (${res.status})`)
        const json = (await res.json()) as CounterResponse
        if (typeof json.value !== 'number') throw new Error('Unexpected counter response')
        if (shouldIncrement) writeSessionFlag(sessionKey)
        setCount(json.value)
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : 'Counter failed')
      })

    return () => controller.abort()
  }, [])

  return (
    <div className="space-y-2">
      <div className="border border-border bg-black px-3 py-2">
        <p className="font-mono text-lg tracking-widest text-[#39ff14]">
          {count === null ? '-------' : padCounter(count)}
        </p>
      </div>
      <p className="text-[11px] text-text-secondary">
        {error ? 'Counter unavailable right now.' : 'Real hits (per session).'}
      </p>
    </div>
  )
}
