'use client'

import { useState, useEffect, useRef } from 'react'
import { ToggleIcon } from '@/components/ui/icons'
import { V2MeSection } from './V2MeSection'
import ReactMarkdown from 'react-markdown'
import { FaEdit } from 'react-icons/fa'
import type { V2MeVision } from '@/lib/v2meModel'

interface VisionSectionProps {
  vision: V2MeVision
  isExpanded: boolean
  onToggle: () => void
  onUpdate: (vision: V2MeVision) => void
  expandItemsToken?: number
  collapseItemsToken?: number
}

export function VisionSection({
  vision,
  isExpanded,
  onToggle,
  onUpdate,
  expandItemsToken,
  collapseItemsToken,
}: VisionSectionProps) {
  const [isItemExpanded, setIsItemExpanded] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(vision.title)
  const [editDescription, setEditDescription] = useState(vision.description)
  const prevExpandToken = useRef(expandItemsToken)
  const prevCollapseToken = useRef(collapseItemsToken)

  // Keep the edit fields in sync when the vision changes from outside
  // (adjusted during render rather than in an effect).
  const [syncedTitle, setSyncedTitle] = useState(vision.title)
  const [syncedDescription, setSyncedDescription] = useState(vision.description)
  if (vision.title !== syncedTitle || vision.description !== syncedDescription) {
    setSyncedTitle(vision.title)
    setSyncedDescription(vision.description)
    setEditTitle(vision.title)
    setEditDescription(vision.description)
  }

  useEffect(() => {
    if (expandItemsToken !== undefined && expandItemsToken !== prevExpandToken.current) {
      prevExpandToken.current = expandItemsToken
      setIsItemExpanded(true)
    }
  }, [expandItemsToken])

  useEffect(() => {
    if (collapseItemsToken !== undefined && collapseItemsToken !== prevCollapseToken.current) {
      prevCollapseToken.current = collapseItemsToken
      setIsItemExpanded(false)
    }
  }, [collapseItemsToken])

  const handleSave = () => {
    onUpdate({ id: vision.id, title: editTitle, description: editDescription })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditTitle(vision.title)
    setEditDescription(vision.description)
    setIsEditing(false)
  }

  const label = vision.title || 'Untitled vision'

  return (
    <V2MeSection
      title="Vision"
      subtitle="Defines what you want to do or achieve"
      isExpanded={isExpanded}
      onToggle={onToggle}
    >
      <div className="border border-border/60 rounded-sm bg-bg-primary p-3">
        {isItemExpanded ? (
          <div className="space-y-2 min-w-0">
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Vision title..."
                  aria-label="Vision title"
                  className="w-full px-2 py-1 border border-border rounded-sm bg-bg-secondary text-text-primary placeholder-text-secondary/50 focus:outline-hidden focus:ring-2 focus:ring-accent focus:border-transparent text-sm font-medium"
                />
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Vision description (Markdown supported)..."
                  aria-label="Vision description (Markdown supported)"
                  className="w-full min-h-[120px] px-2 py-1 border border-border rounded-sm bg-bg-secondary text-text-primary placeholder-text-secondary/50 focus:outline-hidden focus:ring-2 focus:ring-accent focus:border-transparent resize-y text-sm font-mono"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 border border-border rounded-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="text-xs text-accent hover:text-accent-hover px-2 py-1 border border-accent rounded-sm bg-accent/10"
                  >
                    Apply
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-text-primary">{label}</h3>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="text-accent hover:text-accent-hover p-1.5 rounded-sm transition-colors"
                    title="Edit"
                    aria-label="Edit vision"
                  >
                    <FaEdit className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="prose prose-sm max-w-none text-text-primary text-sm">
                  <ReactMarkdown>{vision.description || '*No description*'}</ReactMarkdown>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsItemExpanded(false)}
                    aria-expanded
                    className="text-xs text-text-secondary hover:text-text-primary"
                  >
                    Collapse<span className="sr-only"> vision</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsItemExpanded(true)}
              aria-expanded={false}
              className="flex flex-1 items-center gap-2 text-left"
            >
              <span className="text-sm text-text-primary">{label}</span>
              <ToggleIcon expanded={false} className="w-4 h-4 text-accent shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(true)
                setIsItemExpanded(true)
              }}
              className="text-accent hover:text-accent-hover p-1.5 rounded-sm transition-colors shrink-0"
              title="Edit"
              aria-label="Edit vision"
            >
              <FaEdit className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </V2MeSection>
  )
}
