/** Status / Period / Role / Theme facts, plus the Stack, for a project page. */
export function ProjectFacts({
  facts,
  stack,
  className = '',
}: {
  facts: { label: string; value: string }[]
  stack: string[]
  className?: string
}) {
  return (
    <div className={`glass-card rounded-xl p-5 space-y-4 ${className}`}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {facts.map((fact) => (
          <div key={fact.label} className="contents">
            <dt className="font-mono text-xs uppercase tracking-wider text-text-secondary pt-0.5">{fact.label}</dt>
            <dd className="text-text-primary">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {stack.length > 0 && (
        <div className="border-t border-border pt-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-text-secondary mb-2">Stack</h2>
          <p className="text-sm text-text-primary leading-relaxed">{stack.join(', ')}</p>
        </div>
      )}
    </div>
  )
}
