import type { ReactNode, Ref } from 'react'
import { SITE } from '@/lib/site'
import { glassStaticFrameClass } from './cardStyles'

type TerminalStatusCardProps = {
  /** Shell prompt line after `$ `. */
  command: string
  /** Next line (e.g. `cd: no such file` / `error: render failed`). */
  result: string
  title: ReactNode
  /** Extra classes on the `<h1>` (size differs for 404 vs recovery). */
  titleClassName?: string
  /** Optional ref on the heading (error recovery focuses it on mount). */
  titleRef?: Ref<HTMLHeadingElement>
  children?: ReactNode
}

/**
 * Glass “terminal” status card used by 404 and error recovery: chrome dots,
 * `~/domain` path, mono prompt, then a title and optional body.
 */
export function TerminalStatusCard({
  command,
  result,
  title,
  titleClassName = 'text-3xl sm:text-4xl',
  titleRef,
  children,
}: TerminalStatusCardProps) {
  return (
    <div className={`${glassStaticFrameClass} overflow-hidden`}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-2" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-accent-orange/70" />
        <span className="h-3 w-3 rounded-full bg-text-secondary/40" />
        <span className="h-3 w-3 rounded-full bg-text-secondary/40" />
        <span className="ml-2 font-mono text-xs text-text-secondary">~/{SITE.domain}</span>
      </div>
      <div className="p-6 sm:p-8 font-mono">
        <p className="text-sm text-text-secondary">
          <span className="text-accent-orange-text">$</span> {command}
        </p>
        <p className="mt-1 text-sm text-text-secondary">{result}</p>
        <h1
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className={`mt-6 font-bold text-text-primary font-sans outline-hidden ${titleClassName}`}
        >
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}
