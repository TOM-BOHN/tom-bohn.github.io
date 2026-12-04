'use client'

import { useState } from 'react'
import type { ReleaseScreenshot } from '@/lib/releaseModel'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'

const percent = (share: number) => `${Math.max(1, Math.round(share * 100))}%`

const FRAME = 'aspect-[8/5] w-full rounded-md border border-border'
const CAPTION = 'mt-1 font-mono text-[0.65rem] uppercase tracking-widest text-text-secondary'

function Shot({ src, label, caption }: { src: string | null; label: string; caption: string }) {
  return (
    <figure className="min-w-0">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${label}, ${caption.toLowerCase()} this release`}
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          className={`${FRAME} bg-bg-primary object-cover object-top`}
        />
      ) : (
        <div className={`${FRAME} flex items-center justify-center border-dashed text-xs text-text-secondary`}>
          Didn&apos;t exist yet
        </div>
      )}
      <figcaption className={CAPTION}>{caption}</figcaption>
    </figure>
  )
}

/**
 * The site before and after a release, from `npm run releases:shots`, all in
 * dark mode except Xanga-mode shots. Every card follows the same pattern
 * (spec: "Screenshot display rules"), whether its pages are all new, some
 * new, or none:
 * - one collapsed row, "Before & after (N pages[, K new])";
 * - a page button for every shot, even a single one; new pages' buttons are
 *   tagged "new"; new pages first, then biggest change;
 * - Before | After side by side; a new page's Before is the dashed
 *   "Didn't exist yet" box.
 * Only new pages and pages that changed by 5% or more are listed.
 */
export function BeforeAfter({ shots }: { shots: ReleaseScreenshot[] }) {
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState(0)
  const shot = shots[pick] ?? shots[0]
  if (!shot) return null
  const added = shots.filter((s) => s.new).length
  const count = `${shots.length} page${shots.length === 1 ? '' : 's'}`
  return (
    <CollapsiblePanel
      title={`Before & after (${count}${added ? `, ${added} new` : ''})`}
      isExpanded={open}
      onToggle={() => setOpen((v) => !v)}
      headingLevel={5}
      headingClassName="text-sm font-semibold text-text-secondary"
      className="mt-3 border-t border-border/70"
      headerClassName="pt-2"
      bodyClassName="pb-1"
    >
      <div className="rounded-md border border-border bg-bg-primary/40 p-2.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-text-secondary">
            <span className="font-semibold text-text-primary">{shot.label}</span>:{' '}
            {shot.new ? 'new in this release' : `${percent(shot.change)} of the page changed`}
          </p>
          <div role="group" aria-label="Page" className="flex flex-wrap gap-0.5 rounded-md border border-border bg-bg-secondary p-0.5">
            {shots.map((s, i) => (
              <button
                key={s.after}
                type="button"
                aria-pressed={i === pick}
                onClick={() => setPick(i)}
                className={`rounded px-2 py-0.5 text-[0.7rem] font-semibold transition-colors ${
                  i === pick ? 'bg-accent-orange/15 text-accent-orange' : 'text-text-secondary hover:text-accent-orange'
                }`}
              >
                {s.label}
                {s.new && <span className="ml-1 font-mono text-[0.6rem] uppercase text-accent">new</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Shot src={shot.new ? null : shot.before} label={shot.label} caption="Before" />
          <Shot src={shot.after} label={shot.label} caption="After" />
        </div>
      </div>
    </CollapsiblePanel>
  )
}
