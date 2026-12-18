'use client'

import { useCallback, useEffect, useState } from 'react'

export type CopyStatus = 'idle' | 'copied' | 'failed'

/**
 * Copy text with the Clipboard API and report the outcome for a moment
 * (copied / failed), so the button and a role="status" message can say so.
 */
export function useCopyToClipboard(resetMs = 2500) {
  const [status, setStatus] = useState<CopyStatus>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), resetMs)
    return () => clearTimeout(timer)
  }, [status, resetMs])

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }, [])

  return { status, copy }
}
