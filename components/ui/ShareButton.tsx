'use client'

import { FaCheck, FaLink, FaShareAlt } from 'react-icons/fa'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'

/**
 * Opens the native share sheet where there is one; otherwise copies the
 * post's link. The outcome is announced through a status message, so screen
 * reader users hear "Link copied" (or that copying is blocked).
 */
export function ShareButton({ title }: { title: string }) {
  const { status, copy } = useCopyToClipboard(2000)

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        // Cancelling the share sheet is not a failure; don't fall back to copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copy(url)
  }

  return (
    <>
      <button type="button" onClick={handleShare} className={secondaryButtonClass}>
        {status === 'copied' ? (
          <>
            <FaCheck className="w-4 h-4" aria-hidden="true" />
            Link copied
          </>
        ) : (
          <>
            <FaShareAlt className="w-4 h-4 hidden sm:block" aria-hidden="true" />
            <FaLink className="w-4 h-4 sm:hidden" aria-hidden="true" />
            Share<span className="sr-only"> this post</span>
          </>
        )}
      </button>
      <span role="status" className={status === 'failed' ? 'text-sm text-text-secondary' : 'sr-only'}>
        {status === 'copied' && 'Link to this post copied to clipboard.'}
        {status === 'failed' && 'Copy is blocked in this browser. Copy the address bar instead.'}
      </span>
    </>
  )
}
