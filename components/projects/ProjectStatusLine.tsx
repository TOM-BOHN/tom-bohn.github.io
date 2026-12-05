import { projectStatusLabel, projectStatusTone } from '@/lib/projectStatus'
import { StatusBadge } from '@/components/ui/StatusBadge'

/** A project card's first line: its status badge, then when it ran. */
export function ProjectStatusLine({ status, period }: { status: string; period?: string }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
      <StatusBadge tone={projectStatusTone(status)}>{projectStatusLabel(status)}</StatusBadge>
      {period}
    </span>
  )
}
