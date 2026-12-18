'use client'

import { useId, useState } from 'react'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { CopyButton, CopyStatus } from '@/components/ui/CopyButton'
import { textFieldClass } from '@/components/ui/buttonStyles'
import { RECIPIENT_MAX_LENGTH, RECIPIENT_RULES, greetingUrl, readRecipient } from '@/lib/greetingName'
import { copyFailedMessage, shareMessages } from '@/lib/shareMessages'
import { SITE } from '@/lib/site'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'

/** Pass it on: a link to this card, made out to someone if you like. */
export function SendCard() {
  const fieldId = useId()
  const [to, setTo] = useState('')
  const { status, copy } = useCopyToClipboard()
  const recipient = readRecipient(to)
  const link = greetingUrl(SITE.url, recipient)
  const invalid = to.trim() !== '' && !recipient

  return (
    <section aria-labelledby="greeting-send" data-og-hide>
      <SectionHeading id="greeting-send" className="mb-4">
        SEND THIS CARD
      </SectionHeading>
      <p className="mb-4 text-text-secondary">Know someone who’d like it? Add their name and the card opens with it.</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label htmlFor={fieldId} className="flex flex-col gap-1 text-sm font-semibold text-text-primary sm:w-72">
          Who’s it for? (optional)
          <input
            id={fieldId}
            type="text"
            value={to}
            maxLength={RECIPIENT_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-describedby={`${fieldId}-hint ${fieldId}-link`}
            aria-invalid={invalid || undefined}
            onChange={(event) => setTo(event.target.value)}
            className={`${textFieldClass} font-normal`}
          />
        </label>
        <CopyButton
          status={status}
          onCopy={() => copy(link)}
          label={shareMessages.copyLabel}
          copiedLabel={shareMessages.copiedLabel}
        />
      </div>
      <p id={`${fieldId}-hint`} aria-live="polite" className="mt-2 text-sm text-text-secondary">
        {invalid ? RECIPIENT_RULES : ''}
      </p>
      <p id={`${fieldId}-link`} className="break-all font-mono text-xs text-text-secondary">
        {link}
      </p>
      <CopyStatus
        status={status}
        copied={invalid ? 'Link copied, without a name.' : shareMessages.copiedLabel}
        failed={copyFailedMessage('Select the link above to copy it.')}
        className="mt-2 block text-sm text-text-secondary"
      />
    </section>
  )
}
