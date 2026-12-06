'use client'

import { FaCheck, FaCopy } from 'react-icons/fa'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'

/**
 * Copies the address and announces the result to screen readers. If the
 * Clipboard API is blocked, it says so, so the visitor knows to copy by hand.
 */
export function CopyEmailButton({ email }: { email: string }) {
  const { status, copy } = useCopyToClipboard()

  return (
    <>
      <button
        type="button"
        onClick={() => copy(email)}
        className={`theme-quiet ${secondaryButtonClass}`}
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
