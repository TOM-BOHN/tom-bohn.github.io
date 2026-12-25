import type { LearningGoal } from '@/lib/hubModel'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cardFrameClass } from '@/components/ui/cardStyles'

function GoalStatus({ goal }: { goal: LearningGoal }) {
  if (goal.completed) {
    return (
      <StatusBadge tone="accent">
        <span aria-hidden="true">✓</span> Done
      </StatusBadge>
    )
  }
  if (goal.carriedTo) return <StatusBadge tone="neutral">Carried to {goal.carriedTo}</StatusBadge>
  return goal.progress ? <StatusBadge tone="orange">In progress</StatusBadge> : <StatusBadge tone="neutral">Planned</StatusBadge>
}

interface LearningGoalsProps {
  /** Names the overall progress bar: "2027 goals". */
  title: string
  goals: LearningGoal[]
  doneCount: number
  isExpanded: (id: string) => boolean
  onToggle: (id: string) => void
}

/**
 * One year's goals with an overall progress bar. Goal status comes from
 * data/learning/learning.json and is read-only here: visitors see where each
 * goal stands, they don't tick boxes that reset on reload.
 */
export function LearningGoals({ title, goals, doneCount, isExpanded, onToggle }: LearningGoalsProps) {
  const percent = goals.length > 0 ? (doneCount / goals.length) * 100 : 0

  return (
    <div className={`${cardFrameClass} p-4`}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-accent-heading">Progress</h3>
          <span className="text-text-secondary">
            {doneCount} of {goals.length} done
          </span>
        </div>
        <ProgressBar value={percent} label={`${title} completed`} className="h-3 w-full" />
      </div>

      <div className="space-y-3">
        {goals.map((goal) => (
          <CollapsiblePanel
            key={goal.id}
            variant={goal.completed ? 'itemDone' : 'item'}
            headingLevel={4}
            title={<span className={goal.completed ? 'text-text-secondary' : undefined}>{goal.title}</span>}
            isExpanded={isExpanded(goal.id)}
            onToggle={() => onToggle(goal.id)}
            actions={<GoalStatus goal={goal} />}
            subtitle={
              <>
                {goal.targetDate && (
                  <span className="block text-text-secondary text-xs">
                    {goal.completed ? 'Completed' : 'Target'}: {goal.targetDate}
                  </span>
                )}
                {!goal.completed && typeof goal.progress === 'number' && (
                  <span className="mt-2 flex items-center gap-2">
                    <ProgressBar value={goal.progress} label={`${goal.title} progress`} />
                    <span className="text-xs text-text-secondary">{goal.progress}% complete</span>
                  </span>
                )}
              </>
            }
          >
            {goal.description && <p className="text-text-secondary text-sm mb-2">{goal.description}</p>}
            {goal.notes && <p className="text-text-secondary text-sm mt-2 italic">{goal.notes}</p>}
          </CollapsiblePanel>
        ))}
      </div>
    </div>
  )
}
