'use client'

import { useId, useState } from 'react'
import { FaCheck, FaLink } from 'react-icons/fa'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { fieldFocusClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { RECIPIENT_MAX_LENGTH, greetingUrl, readRecipient } from '@/lib/greetingModel'
import { shareMessages } from '@/lib/shareMessages'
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
  const Icon = status === 'copied' ? FaCheck : FaLink

  return (
    <section aria-labelledby="greeting-send">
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
            aria-describedby={`${fieldId}-hint ${fieldId}-link`}
            aria-invalid={invalid || undefined}
            onChange={(event) => setTo(event.target.value)}
            className={`w-full rounded-md border border-border bg-bg-secondary px-3 py-2 text-sm font-normal text-text-primary aria-invalid:border-accent-orange ${fieldFocusClass}`}
          />
        </label>
        <button type="button" onClick={() => copy(link)} className={secondaryButtonClass}>
          <Icon aria-hidden="true" />
          {status === 'copied' ? shareMessages.copiedLabel : shareMessages.copyLabel}
        </button>
      </div>
      <p id={`${fieldId}-hint`} className="mt-2 text-sm text-text-secondary">
        {invalid ? 'Use just a name: letters, spaces and ’ - . & , starting with a letter.' : ''}
      </p>
      <p id={`${fieldId}-link`} className="break-all font-mono text-xs text-text-secondary">
        {link}
      </p>
      <p role="status" className={status === 'failed' ? 'mt-2 text-sm text-text-secondary' : 'sr-only'}>
        {status === 'copied'
          ? shareMessages.copiedLabel
          : status === 'failed'
            ? 'Copy is blocked in this browser. Select the link above to copy it.'
            : ''}
      </p>
    </section>
  )
}
