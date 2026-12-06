import Link from 'next/link'
import { FaGithub } from 'react-icons/fa'
import { githubRepoUrl, projectTopicPath } from '@/lib/projectModel'
import { listLinkClass, secondaryButtonClass } from '@/components/ui/buttonStyles'
import { SmartLink } from '@/components/ui/SmartLink'
import { TagChip } from '@/components/ui/TagChip'
import { eyebrowClass } from '@/components/ui/textStyles'
import { glassCardClass } from '@/components/ui/TitledCard'
import { dividerClass } from '@/components/ui/cardStyles'

export interface ProjectFact {
  label: string
  value: string
  /** Links the value (the Theme fact goes to its section of /projects/). */
  href?: string
}

/** Status / Period / Role / Theme facts, the Stack, and a link to the code, for a project page. */
export function ProjectFacts({
  facts,
  stack,
  stackKeywords,
  repo,
  className = '',
}: {
  facts: ProjectFact[]
  stack: string[]
  /** Stack items /projects/ can filter by: these chips link to that filtered list; the rest are plain labels. */
  stackKeywords: ReadonlySet<string>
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
            <dd className="text-text-primary">
              {fact.href ? (
                <Link href={fact.href} className={listLinkClass}>
                  {fact.value}
                </Link>
              ) : (
                fact.value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {stack.length > 0 && (
        <div className={`${dividerClass} border-border pt-4`}>
          <p className={`${eyebrowClass} text-text-secondary mb-2`}>Stack</p>
          <ul className="flex flex-wrap gap-2" aria-label="Stack">
            {stack.map((item) => (
              <li key={item} className="max-w-full">
                <TagChip tag={item} href={stackKeywords.has(item) ? projectTopicPath(item) : undefined} wrap />
              </li>
            ))}
          </ul>
        </div>
      )}
      {repo && (
        <SmartLink href={githubRepoUrl(repo)} className={`${secondaryButtonClass} w-full justify-center`}>
          <FaGithub className="w-4 h-4" aria-hidden="true" />
          View the code on GitHub
        </SmartLink>
      )}
    </div>
  )
}
