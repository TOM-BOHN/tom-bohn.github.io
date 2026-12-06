'use client'

import { useRef, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { focusRingClass } from '@/components/ui/buttonStyles'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { useExpandCollapseTokens, type ExpandCollapseTokens } from '@/lib/useExpandCollapseTokens'
import { itemLabel, type V2MeListItem, type V2MeListSection } from '@/lib/v2meModel'
import { MarkdownItemCard, itemIconButtonClass } from './MarkdownItemCard'
import { V2MeSection } from './V2MeSection'

interface SortableMarkdownListSectionProps {
  section: V2MeListSection
  items: V2MeListItem[]
  isExpanded: boolean
  onToggle: () => void
  onUpdate: (items: V2MeListItem[]) => void
  /** Page-level expand/collapse all. */
  itemTokens: ExpandCollapseTokens
}

function DragHandleIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
    </svg>
  )
}

const withArticle = (noun: string) => `${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun}`

interface SortableItemProps {
  item: V2MeListItem
  noun: string
  tracked: boolean
  isExpanded: boolean
  onToggle: () => void
  onExpand: () => void
  onChange: (updates: Partial<V2MeListItem>) => void
  onRemove: () => void
  startEditing: boolean
}

/** An item card with a drag handle and, on tracked lists, a done checkbox. */
function SortableItem({ item, noun, tracked, onChange, ...card }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const label = itemLabel(item, noun)
  const done = tracked && Boolean(item.completed)

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}>
      <MarkdownItemCard
        {...card}
        item={item}
        noun={noun}
        done={done}
        onSave={onChange}
        leading={
          <>
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Reorder “${label}”. Press space, then arrow keys to move it.`}
              className={`${itemIconButtonClass} cursor-grab touch-none text-text-secondary hover:text-text-primary active:cursor-grabbing`}
              suppressHydrationWarning
            >
              <DragHandleIcon />
            </button>
            {tracked && (
              // The label is the 32px tap target around the 16px box.
              <label className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center">
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => onChange({ completed: !done })}
                  aria-label={`Mark “${label}” done`}
                  className={`h-4 w-4 cursor-pointer accent-accent ${focusRingClass}`}
                />
              </label>
            )}
          </>
        }
      />
    </div>
  )
}

/**
 * One of the four list sections (values, methods, obstacles, measures):
 * items that can be added, edited, removed, dragged into a new order and,
 * on tracked lists, checked off.
 */
export function SortableMarkdownListSection({
  section,
  items,
  isExpanded,
  onToggle,
  onUpdate,
  itemTokens,
}: SortableMarkdownListSectionProps) {
  const { title, noun, tracked } = section
  const [localItems, setLocalItems] = useState(items)
  const [newItemId, setNewItemId] = useState<string | null>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  // Ids from the `items` prop, not localItems: an upload's "expand all" arrives
  // in the same render as its new items, before localItems catches up.
  const expanded = useExpandedSet(items.map((item) => item.id))
  useExpandCollapseTokens(itemTokens, expanded.expandAll, expanded.collapseAll)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Reset the local (drag-reordered) list whenever the parent passes new items.
  const [syncedItems, setSyncedItems] = useState(items)
  if (items !== syncedItems) {
    setSyncedItems(items)
    setLocalItems(items)
  }

  const commit = (next: V2MeListItem[]) => {
    setLocalItems(next)
    onUpdate(next)
  }

  const titleOf = (id: UniqueIdentifier) => {
    const item = localItems.find((entry) => entry.id === id)
    return item ? itemLabel(item, noun) : ''
  }
  const positionOf = (id: UniqueIdentifier) =>
    `position ${localItems.findIndex((item) => item.id === id) + 1} of ${localItems.length}`
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up “${titleOf(active.id)}”, ${positionOf(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `“${titleOf(active.id)}” moved to ${positionOf(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `“${titleOf(active.id)}” dropped at ${positionOf(over.id)}.` : `“${titleOf(active.id)}” dropped.`,
    onDragCancel: ({ active }) => `Moving “${titleOf(active.id)}” was cancelled.`,
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = localItems.findIndex((item) => item.id === active.id)
    const to = localItems.findIndex((item) => item.id === over.id)
    commit(arrayMove(localItems, from, to))
  }

  const updateItem = (id: string, updates: Partial<V2MeListItem>) =>
    commit(localItems.map((item) => (item.id === id ? { ...item, ...updates } : item)))

  const addItem = () => {
    const item: V2MeListItem = {
      id: `${noun}-${Date.now()}`,
      title: `New ${noun}`,
      description: '',
      ...(tracked ? { completed: false } : {}),
    }
    commit([...localItems, item])
    expanded.expand(item.id)
    setNewItemId(item.id)
  }

  const removeItem = (id: string) => {
    commit(localItems.filter((item) => item.id !== id))
    addButtonRef.current?.focus()
  }

  const completedCount = localItems.filter((item) => item.completed).length

  return (
    <V2MeSection
      title={title}
      subtitle={section.subtitle}
      progress={tracked && localItems.length > 0 ? `${completedCount}/${localItems.length}` : undefined}
      isExpanded={isExpanded}
      onToggle={onToggle}
      actions={
        localItems.length > 0 && (
          <ExpandCollapseControls
            variant="subtle"
            onExpandAll={expanded.expandAll}
            onCollapseAll={expanded.collapseAll}
            expandLabel={`Expand all ${title.toLowerCase()}`}
            collapseLabel={`Collapse all ${title.toLowerCase()}`}
          />
        )
      }
    >
      {localItems.length === 0 ? (
        <p className="text-sm text-text-secondary">No {title.toLowerCase()} yet.</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          accessibility={{ announcements }}
        >
          <SortableContext items={localItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {localItems.map((item) => (
                <SortableItem
                  key={item.id}
                  item={item}
                  noun={noun}
                  tracked={tracked}
                  isExpanded={expanded.isExpanded(item.id)}
                  onToggle={() => expanded.toggle(item.id)}
                  onExpand={() => expanded.expand(item.id)}
                  onChange={(updates) => updateItem(item.id, updates)}
                  onRemove={() => removeItem(item.id)}
                  startEditing={item.id === newItemId}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      <button
        ref={addButtonRef}
        type="button"
        onClick={addItem}
        className={`theme-control theme-well w-full mt-2 min-h-8 px-3 py-2 border border-dashed border-border rounded-sm bg-bg-primary hover:bg-bg-secondary text-text-secondary hover:text-text-primary transition-colors text-sm ${focusRingClass}`}
      >
        <span aria-hidden="true">+ </span>Add {withArticle(noun)}
      </button>
    </V2MeSection>
  )
}
