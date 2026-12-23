'use client'

import { ErrorRecovery, type ErrorRecoveryProps } from '@/components/ErrorRecovery'
import { PageShell } from '@/components/PageShell'
import { SavedPlanRecovery } from '@/components/v2me/SavedPlanRecovery'

/** V2ME's error UI: the shared one, plus a way to keep or clear the saved plan, which its reset never touches. */
export default function V2MeError({ error, reset }: ErrorRecoveryProps) {
  return (
    <PageShell>
      <ErrorRecovery error={error} reset={reset}>
        <SavedPlanRecovery />
      </ErrorRecovery>
    </PageShell>
  )
}
