import type { LearningGoal } from '@/lib/hub'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'

function StatusPill({ goal }: { goal: LearningGoal }) {
  if (goal.completed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-accent/60 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent whitespace-nowrap">
        <span aria-hidden="true">✓</span> Done
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-accent-orange/60 bg-accent-orange/10 px-2.5 py-0.5 text-xs font-semibold text-accent-orange whitespace-nowrap">
      In progress
    </span>
  )
}

function ProgressBar({ value, label, className = 'h-1.5 w-32' }: { value: number; label: string; className?: string }) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      className={`${className} overflow-hidden rounded-full bg-bg-secondary`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full bg-accent transition-all duration-300" style={{ width: `${clamped}%` }} />
    </div>
  )
}

interface LearningGoalsProps {
  goals: LearningGoal[]
  isExpanded: (id: string) => boolean
  onToggle: (id: string) => void
}

/**
 * This year's goals with an overall progress bar. Goal status comes from
 * data/learning/learning.json and is read-only here: visitors see where each
 * goal stands, they don't tick boxes that reset on reload.
 */
export function LearningGoals({ goals, isExpanded, onToggle }: LearningGoalsProps) {
  const completedCount = goals.filter((goal) => goal.completed).length
  const percent = goals.length > 0 ? (completedCount / goals.length) * 100 : 0

  return (
    <div className="border border-border/60 rounded-lg p-4 bg-bg-primary">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-accent">Progress</h3>
          <span className="text-text-secondary">
            {completedCount} of {goals.length} done
          </span>
        </div>
        <ProgressBar value={percent} label="Learning goals completed" className="h-3 w-full" />
      </div>

      <div className="space-y-3">
        {goals.map((goal) => (
          <CollapsiblePanel
            key={goal.id}
            headingLevel={4}
            title={<span className={goal.completed ? 'text-text-secondary' : undefined}>{goal.title}</span>}
            isExpanded={isExpanded(goal.id)}
            onToggle={() => onToggle(goal.id)}
            actions={<StatusPill goal={goal} />}
            className={`border rounded-lg overflow-hidden ${goal.completed ? 'border-accent/40 bg-bg-secondary' : 'border-border/60 bg-bg-primary'}`}
            headingClassName="text-lg font-semibold text-text-primary"
            bodyClassName="pr-4 pb-4 pl-12"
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
