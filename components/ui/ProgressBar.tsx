interface ProgressBarProps {
  /** 0–100; clamped. */
  value: number
  /** Accessible name; or name it with labelledBy. */
  label?: string
  labelledBy?: string
  /** Track size and frame, e.g. 'h-3 w-full border border-border'. */
  className?: string
  fillClassName?: string
}

/** A horizontal progress bar with the progressbar role. */
export function ProgressBar({
  value,
  label,
  labelledBy,
  className = 'h-1.5 w-32',
  fillClassName = 'bg-accent',
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      className={`${className} overflow-hidden rounded-full bg-bg-secondary`}
      role="progressbar"
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={`h-full transition-all duration-300 ease-out ${fillClassName}`} style={{ width: `${clamped}%` }} />
    </div>
  )
}
