'use client'

import { CopyButton, CopyStatus } from '@/components/ui/CopyButton'
import { copyFailedMessage } from '@/lib/shareMessages'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'

/**
 * Copies the address and announces the result to screen readers. If the
 * Clipboard API is blocked, it says so, so the visitor knows to copy by hand.
 */
export function CopyEmailButton({ email }: { email: string }) {
  const { status, copy } = useCopyToClipboard()

  return (
    <>
      <CopyButton
        status={status}
        onCopy={() => copy(email)}
        label="Copy"
        copiedLabel="Copied"
        srLabel=" email address"
        icon="copy"
        className="theme-quiet"
      />
      <CopyStatus
        status={status}
        copied="Email address copied to clipboard."
        failed={copyFailedMessage('Select the address to copy it.')}
      />
    </>
  )
}
