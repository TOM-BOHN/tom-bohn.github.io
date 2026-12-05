import { FaGithub } from 'react-icons/fa'
import { secondaryButtonClass } from '@/components/ui/buttonStyles'
import { SmartLink } from '@/components/ui/SmartLink'
import { eyebrowClass } from '@/components/ui/textStyles'
import { glassCardClass } from '@/components/ui/TitledCard'

/** Status / Period / Role / Theme facts, the Stack, and a link to the code, for a project page. */
export function ProjectFacts({
  facts,
  stack,
  repo,
  className = '',
}: {
  facts: { label: string; value: string }[]
  stack: string[]
  /** "owner/name" of the GitHub repository, when the project's code is public. */
  repo?: string
  className?: string
}) {
  return (
    <div className={`${glassCardClass} space-y-4 ${className}`}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {facts.map((fact) => (
          <div key={fact.label} className="contents">
            <dt className={`${eyebrowClass} text-text-secondary pt-0.5`}>{fact.label}</dt>
            <dd className="text-text-primary">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {stack.length > 0 && (
        <div className="border-t border-border pt-4">
          <h2 className={`${eyebrowClass} text-text-secondary mb-2`}>Stack</h2>
          <p className="text-sm text-text-primary leading-relaxed">{stack.join(', ')}</p>
        </div>
      )}
      {repo && (
        <SmartLink href={`https://github.com/${repo}`} className={`${secondaryButtonClass} w-full justify-center`}>
          <FaGithub className="w-4 h-4" aria-hidden="true" />
          View the code on GitHub
        </SmartLink>
      )}
    </div>
  )
}
