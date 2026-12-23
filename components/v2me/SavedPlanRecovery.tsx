'use client'

import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { useStoredString } from '@/lib/useStoredString'
import { confirmStartOver, downloadV2MeText } from '@/lib/v2meFile'
import { V2ME_STORAGE_KEY } from '@/lib/v2meModel'

/**
 * For V2ME's error screen: download the plan saved in this browser as it is,
 * unread, or clear it. Renders nothing when no plan is saved.
 */
export function SavedPlanRecovery() {
  const [plan, write] = useStoredString(V2ME_STORAGE_KEY)
  if (!plan) return null

  const startOver = () => {
    if (!confirmStartOver()) return
    write(null)
    window.location.reload()
  }

  return (
    <div className="mt-6 rounded-xl border border-border bg-surface p-4">
      <p className="text-text-secondary">
        Your saved plan may be the cause. The reset above leaves it alone: download a copy, then start over from the
        blank template.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={secondaryButtonClass} onClick={() => downloadV2MeText(plan)}>
          Download the saved plan
        </button>
        <button type="button" className={secondaryButtonClass} onClick={startOver}>
          Start over
        </button>
      </div>
    </div>
  )
}
