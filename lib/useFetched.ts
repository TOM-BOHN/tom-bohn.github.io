'use client'

import { useEffect, useState } from 'react'

/**
 * Runs `load` once on mount (client only: the site is a static export) and
 * returns what it resolves to. `data` is null while it loads; `failed` turns
 * true if it throws, and the error goes to the console, so the view can show
 * a plain message. Unmounting aborts the request through `signal`. Pass a
 * stable function (module level), or it reloads on every render.
 */
export function useFetched<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error(error)
        setFailed(true)
      })
    return () => controller.abort()
  }, [load])

  return { data, failed }
}
