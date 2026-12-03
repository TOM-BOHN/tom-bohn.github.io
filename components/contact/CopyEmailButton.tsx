'use client'

import { useEffect, useState } from 'react'
import { FaCheck, FaCopy } from 'react-icons/fa'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'

type Status = 'idle' | 'copied' | 'failed'

/**
 * Copies the address and announces the result to screen readers. If the
 * Clipboard API is blocked, it says so, so the visitor knows to copy by hand.
 */
export function CopyEmailButton({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 2500)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={secondaryButtonClass}
      >
        {status === 'copied' ? (
          <FaCheck className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
        ) : (
          <FaCopy className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        {status === 'copied' ? 'Copied' : 'Copy'}
        <span className="sr-only"> email address</span>
      </button>
      <span role="status" className={status === 'failed' ? 'text-sm text-text-secondary' : 'sr-only'}>
        {status === 'copied' && 'Email address copied to clipboard.'}
        {status === 'failed' && 'Copy is blocked in this browser. Select the address to copy it.'}
      </span>
    </>
  )
}
