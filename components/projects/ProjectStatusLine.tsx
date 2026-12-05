import { projectStatusLabel } from '@/lib/projectStatus'
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge'

/** Active work in orange, shipped in the accent (as learning goals: in progress / done). */
const STATUS_TONE: Record<string, StatusTone> = {
  active: 'orange',
  shipped: 'accent',
}

/** A project card's first line: its status badge, then when it ran. */
export function ProjectStatusLine({ status, period }: { status: string; period?: string }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
      <StatusBadge tone={STATUS_TONE[status] ?? 'neutral'}>{projectStatusLabel(status)}</StatusBadge>
      {period}
    </span>
  )
}
