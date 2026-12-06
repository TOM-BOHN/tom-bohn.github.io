'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { FaEdit } from 'react-icons/fa'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { SmartLink } from '@/components/ui/SmartLink'
import {
  fieldFocusClass,
  focusRingClass,
  inlineLinkClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/ui/buttonStyles'
import { itemLabel, type V2MeItem } from '@/lib/v2meModel'

/** A 32px square icon button inside an item (edit, drag handle). Add a text color. */
export const itemIconButtonClass = `inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-sm transition-colors ${focusRingClass}`

const fieldClass = `w-full rounded-sm border border-border bg-bg-secondary px-2 py-1 text-sm text-text-primary placeholder:text-text-secondary/70 ${fieldFocusClass}`

/** Compact Markdown for a visitor's own notes: lists keep their markers, headings stay small. */
const markdownClass =
  'space-y-2 text-sm text-text-primary [&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:space-y-0.5 [&_ul,&_ol]:pl-5 [&_code]:font-mono [&_code]:text-xs [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-text-secondary'

function SmallHeading({ children }: { children?: ReactNode }) {
  return <h4 className="font-semibold">{children}</h4>
}

/** A visitor's `#` must not become a second page title, and their links go through SmartLink. */
const MARKDOWN_COMPONENTS: Components = {
  h1: SmallHeading,
  h2: SmallHeading,
  h3: SmallHeading,
  h4: SmallHeading,
  h5: SmallHeading,
  h6: SmallHeading,
  a: ({ href, children }) => (
    <SmartLink href={href ?? ''} className={inlineLinkClass}>
      {children}
    </SmartLink>
  ),
}

interface MarkdownItemCardProps {
  item: V2MeItem
  /** Lowercase, for labels and placeholders ("value", "vision"). */
  noun: string
  isExpanded: boolean
  onToggle: () => void
  /** Opens the item (editing a collapsed item opens it first). */
  onExpand: () => void
  onSave: (fields: Pick<V2MeItem, 'title' | 'description'>) => void
  /** Shows a Remove button while editing. */
  onRemove?: () => void
  /** Controls before the toggle, inside the card (drag handle, checkbox). */
  leading?: ReactNode
  /** Checked off: the title is struck through. */
  done?: boolean
  /** Mount in edit mode (a newly added item). */
  startEditing?: boolean
}

/**
 * One V2ME entry (the vision or a list item): an h3 accordion whose body
 * shows the Markdown description or, while editing, the title and
 * description fields. Focus follows the mode: Edit moves it to the title
 * field, Apply and Cancel move it back to Edit.
 */
export function MarkdownItemCard({
  item,
  noun,
  isExpanded,
  onToggle,
  onExpand,
  onSave,
  onRemove,
  leading,
  done = false,
  startEditing = false,
}: MarkdownItemCardProps) {
  const [isEditing, setIsEditing] = useState(startEditing)
  /** Just added and never applied: Cancel takes it away again. */
  const [isNew, setIsNew] = useState(startEditing)
  const [draft, setDraft] = useState({ title: item.title, description: item.description })
  const titleFieldRef = useRef<HTMLInputElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)

  // When the plan changes from outside (an upload, Start over), an open
  // editor shows the new text, so Apply can't write back the old draft.
  // Adjusted during render; a checkbox toggle leaves the text alone.
  const [synced, setSynced] = useState({ title: item.title, description: item.description })
  if (item.title !== synced.title || item.description !== synced.description) {
    setSynced({ title: item.title, description: item.description })
    setDraft({ title: item.title, description: item.description })
  }

  useEffect(() => {
    if (isEditing) titleFieldRef.current?.focus()
    else if (wasEditing.current) editButtonRef.current?.focus()
    wasEditing.current = isEditing
  }, [isEditing])

  const label = itemLabel(item, noun)

  const startEdit = () => {
    if (!isExpanded) onExpand()
    if (isEditing) {
      // A draft left open in a collapsed item: back to it once the body is no longer inert.
      requestAnimationFrame(() => titleFieldRef.current?.focus())
      return
    }
    setDraft({ title: item.title, description: item.description })
    setIsEditing(true)
  }

  const apply = () => {
    onSave(draft)
    setIsNew(false)
    setIsEditing(false)
  }

  const cancel = () => {
    if (isNew && onRemove) onRemove()
    else setIsEditing(false)
  }

  const remove = () => {
    if (onRemove && window.confirm(`Remove “${label}”? This can't be undone.`)) onRemove()
  }

  return (
    <CollapsiblePanel
      variant="plain"
      title={label}
      headingLevel={3}
      isExpanded={isExpanded}
      onToggle={onToggle}
      actionsPlacement="inline"
      bodyOverflow="visible-when-open"
      className="theme-control theme-well rounded-sm border border-border/60 bg-bg-primary p-3"
      leading={leading}
      headingClassName={`py-1.5 text-sm font-medium ${done ? 'text-text-secondary line-through' : 'text-text-primary'}`}
      bodyClassName="pt-2 sm:pl-8"
      actions={
        // Hidden only while the editor itself is showing; a collapsed draft keeps a way back.
        !(isEditing && isExpanded) && (
          <button
            ref={editButtonRef}
            type="button"
            onClick={startEdit}
            className={`${itemIconButtonClass} -mt-1 text-accent hover:text-accent-hover`}
            title={isEditing ? 'Continue editing' : 'Edit'}
            aria-label={`${isEditing ? 'Continue editing' : 'Edit'} “${label}”`}
          >
            <FaEdit className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )
      }
    >
      {isEditing ? (
        <div className="space-y-2">
          <input
            ref={titleFieldRef}
            type="text"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder={`Title of this ${noun}`}
            aria-label={`Title of this ${noun}`}
            className={`${fieldClass} font-medium`}
          />
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Description (Markdown supported)"
            aria-label={`Description of this ${noun} (Markdown supported)`}
            className={`${fieldClass} min-h-[120px] resize-y font-mono`}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {onRemove ? (
              <button
                type="button"
                onClick={remove}
                className={`inline-flex min-h-8 items-center rounded-sm text-xs font-semibold text-danger hover:underline ${focusRingClass}`}
              >
                Remove<span className="sr-only"> “{label}”</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={cancel} className={secondaryButtonClass}>
                Cancel
              </button>
              <button type="button" onClick={apply} className={primaryButtonClass}>
                Apply
              </button>
            </div>
          </div>
        </div>
      ) : item.description ? (
        <div className={markdownClass}>
          <ReactMarkdown components={MARKDOWN_COMPONENTS}>{item.description}</ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm italic text-text-secondary">No description</p>
      )}
    </CollapsiblePanel>
  )
}
