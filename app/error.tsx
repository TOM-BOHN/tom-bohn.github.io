'use client'

import { ErrorRecovery } from '@/components/ErrorRecovery'
import { PageShell } from '@/components/PageShell'

/**
 * Segment error UI (replaces the bare Next.js “This page couldn’t load”
 * screen). Root-layout crashes still need app/global-error.tsx.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <PageShell>
      <ErrorRecovery error={error} reset={reset} />
    </PageShell>
  )
}
