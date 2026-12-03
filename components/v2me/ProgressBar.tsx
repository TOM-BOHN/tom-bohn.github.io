interface ProgressBarProps {
  progress: number
}

/** Share of Methods and Measures checked off. */
export function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span id="v2me-progress-label" className="text-sm font-medium text-text-primary">
          Overall progress
        </span>
        <span className="text-sm font-semibold text-accent-orange" aria-hidden="true">
          {progress}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby="v2me-progress-label"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full bg-bg-secondary rounded-full h-3 overflow-hidden border border-border"
      >
        <div
          className="h-full bg-linear-to-r from-accent to-accent-orange transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-text-secondary mt-1">Based on completed Methods and Measures</p>
    </div>
  )
}
