'use client'

import { useId, useState, type ReactNode } from 'react'
import { textButtonClass } from '@/components/ui/buttonStyles'
import { eyebrowClass } from '@/components/ui/textStyles'
import { dividerClass, panelFrameClass } from '@/components/ui/cardStyles'

/*
  The frame every Release Notes chart shares: a card with an eyebrow title, a
  "Show as table" toggle, a live caption (what the pointer is on, or how to
  read the chart), the chart, and its table view. Charts are hand-rolled SVG
  colored with the validated --chart-1 / --chart-2 tokens (see
  app/globals.css); text uses the site's text tokens, never a series color.
*/

interface ChartFigureProps {
  title: string
  /** Live caption; changes as the pointer moves. */
  caption: ReactNode
  /** Reserved caption height, so the chart doesn't jump as the caption changes. */
  captionClassName: string
  children: ReactNode
  /** The table view, built when it's opened: its screen-reader caption, header cells and body rows. */
  table: { caption: string; head: ReactNode; rows: ReactNode }
}

export function ChartFigure({ title, caption, captionClassName, children, table }: ChartFigureProps) {
  const tableId = useId()
  const [open, setOpen] = useState(false)
  return (
    <figure className={`${panelFrameClass} min-w-0 border-border p-3 sm:p-4`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className={`${eyebrowClass} text-text-secondary`}>{title}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={tableId}
          onClick={() => setOpen((v) => !v)}
          className={`text-xs ${textButtonClass}`}
        >
          {open ? 'Hide table' : 'Show as table'}
        </button>
      </figcaption>
      <p className={`mt-1 ${captionClassName} text-xs text-text-secondary`} aria-live="polite">
        {caption}
      </p>
      {children}
      <div id={tableId} hidden={!open} className="mt-4 overflow-x-auto">
        {open && (
          <table className="w-full text-left text-xs">
            <caption className="sr-only">{table.caption}</caption>
            <thead className="text-text-secondary">
              <tr>{table.head}</tr>
            </thead>
            <tbody className="text-text-primary">{table.rows}</tbody>
          </table>
        )}
      </div>
    </figure>
  )
}

/** A header cell and a row of the table view, styled alike in every chart. */
export const HEAD_CELL = 'py-1 pr-3 font-semibold'
export const ROW = `${dividerClass} border-border/60`
export const ROW_HEAD = 'py-1 pr-3 font-normal'
export const CELL = 'py-1 pr-3'
