'use client'

import { useId, useState } from 'react'
import { CopyButton, CopyStatus } from '@/components/ui/CopyButton'
import { textFieldClass } from '@/components/ui/buttonStyles'
import { glassStaticCardClass } from '@/components/ui/TitledCard'
import { GREETING, GREETING_PATH } from '@/lib/greetingModel'
import { RECIPIENT_MAX_LENGTH, RECIPIENT_RULES, greetingUrl, readRecipient } from '@/lib/greetingName'
import { copyFailedMessage, shareMessages } from '@/lib/shareMessages'
import { GREETING_SCENE, lookParams } from '@/lib/sceneModel'
import { SITE } from '@/lib/site'
import { useCopyToClipboard } from '@/lib/useCopyToClipboard'
import { usePhotoAccessories } from '@/lib/usePhotoAccessories'
import { useWinterHat } from '@/lib/useWinterHat'
import { GreetingSection } from './GreetingSection'

const COPY = GREETING.copy.send

/** Pass it on: a link to this card, made out to someone if you like, with the photo in the outfit the sender picked. */
export function SendCard() {
  const fieldId = useId()
  const [to, setTo] = useState('')
  const { status, copy } = useCopyToClipboard()
  const [hat] = useWinterHat()
  const { worn } = usePhotoAccessories()
  const recipient = readRecipient(to)
  const link = greetingUrl(SITE.url, recipient, lookParams(GREETING_SCENE, { hat, accessories: worn }))
  const invalid = to.trim() !== '' && !recipient

  return (
    <GreetingSection id="greeting-send" heading={COPY.heading}>
      <div className={glassStaticCardClass}>
        <p className="mb-4 text-text-secondary">{COPY.intro}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label htmlFor={fieldId} className="flex flex-col gap-1 text-sm font-semibold text-text-primary sm:w-72">
            {COPY.label}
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
        <p id={`${fieldId}-link`} className="mt-1 break-all font-mono text-xs text-text-secondary">
          {link}
        </p>
        <CopyStatus
          status={status}
          copied={invalid ? COPY.copiedWithoutName : shareMessages.copiedLabel}
          failed={copyFailedMessage(COPY.howToCopy)}
          className="mt-2 block text-sm text-text-secondary"
        />
      </div>
    </GreetingSection>
  )
}
