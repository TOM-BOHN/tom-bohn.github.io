'use client'

import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import type { EducationEntry } from '@/lib/hub'

interface EducationProps {
  education: EducationEntry[]
  isExpanded?: boolean
  onToggle?: () => void
  expandToken?: number
  collapseToken?: number
}

function EducationCard({
  entry,
  isExpanded,
  onToggle,
}: {
  entry: EducationEntry
  isExpanded: boolean
  onToggle: () => void
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')

  return (
    <div className="border border-border/60 rounded-lg bg-bg-primary mb-3 last:mb-0 overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-start gap-3 hover:bg-bg-secondary transition-colors text-left"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center h-7 pt-1">
          {isExpanded ? (
            <svg
              className="w-5 h-5 text-accent shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 text-accent shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          )}
        </div>
        <div className="flex items-start gap-4 flex-1">
          {entry.logo && (
            <div className="relative w-16 h-16 shrink-0">
              <Image
                src={entry.logo}
                alt={`${entry.institution} logo`}
                fill
                className="object-contain"
              />
            </div>
          )}
          <div className="flex-1">
            <h4 className="text-xl font-semibold text-text-primary mb-1">{entry.institution}</h4>
            <p className="text-text-secondary mb-2">{entry.degree}</p>
            <p className="text-text-secondary text-sm">
              {entry.startDate} – {entry.endDate}
            </p>
          </div>
        </div>
      </button>
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: typeof height === 'number' ? `${height}px` : 'none' }}
      >
        <div ref={contentRef} className="pr-4 pb-4 pl-[48px] space-y-3">
          {entry.specializations && entry.specializations.length > 0 && (
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">Specializations:</p>
              <p className="text-text-secondary text-sm">{entry.specializations.join(', ')}</p>
            </div>
          )}
          {entry.certificates && entry.certificates.length > 0 && (
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">Graduate Certificates:</p>
              <ul className="space-y-0.5">
                {entry.certificates.map((cert) => (
                  <li key={cert.title} className="text-text-secondary text-sm">
                    <span className="text-text-primary font-medium">{cert.title}</span>
                    {' — Completed '}
                    {cert.completed}
                    {cert.credits ? ` (${cert.credits} credits)` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {entry.activities && entry.activities.length > 0 && (
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">Activities and societies:</p>
              <p className="text-text-secondary text-sm">{entry.activities.join(', ')}</p>
            </div>
          )}
          {entry.courses && entry.courses.length > 0 && (
            <div>
              <p className="text-text-secondary text-sm font-medium mb-1">University Courses:</p>
              <p className="text-text-secondary text-sm">{entry.courses.join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function Education({
  education,
  isExpanded: controlledExpanded,
  onToggle,
  expandToken = 0,
  collapseToken = 0,
}: EducationProps) {
  const [internalExpanded, setInternalExpanded] = useState(true)
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set())
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useCollapsibleHeight(contentRef, isExpanded, 'auto')
  const prevExpandToken = useRef(expandToken)
  const prevCollapseToken = useRef(collapseToken)

  const handleToggle = () => {
    if (onToggle) {
      onToggle()
    } else {
      setInternalExpanded(!internalExpanded)
    }
  }

  useEffect(() => {
    if (expandToken !== prevExpandToken.current) {
      prevExpandToken.current = expandToken
      // Page-level "expand all" opens the Education section itself too, not
      // just its entries - same as the Accomplished/Planning sections.
      setInternalExpanded(true)
      setExpandedEntries(new Set(education.map((e) => e.id)))
    }
  }, [expandToken, education])

  useEffect(() => {
    if (collapseToken !== prevCollapseToken.current) {
      prevCollapseToken.current = collapseToken
      setInternalExpanded(false)
      setExpandedEntries(new Set())
    }
  }, [collapseToken])

  const expandAllEntries = () => {
    setExpandedEntries(new Set(education.map((e) => e.id)))
  }

  const collapseAllEntries = () => {
    setExpandedEntries(new Set())
  }

  if (!education || education.length === 0) {
    return null
  }

  return (
    <div className="border-2 border-border rounded-lg bg-bg-secondary overflow-hidden">
      <div className="px-4 py-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleToggle}
          className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left"
          aria-expanded={isExpanded}
          aria-controls="learning-education-panel"
        >
          {isExpanded ? (
            <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          )}
          <h3 className="text-2xl font-bold text-accent">Education</h3>
        </button>
        {isExpanded && education.length > 0 && (
          <ExpandCollapseControls
            variant="subtle"
            onExpandAll={expandAllEntries}
            onCollapseAll={collapseAllEntries}
            expandLabel="Expand all education entries"
            collapseLabel="Collapse all education entries"
          />
        )}
      </div>
      <div
        id="learning-education-panel"
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: typeof height === 'number' ? `${height}px` : 'none' }}
      >
        <div ref={contentRef} className="px-4 pb-4">
          {education.length > 0 ? (
            <div>
              {education.map((entry) => (
                <EducationCard
                  key={entry.id}
                  entry={entry}
                  isExpanded={expandedEntries.has(entry.id)}
                  onToggle={() => {
                    setExpandedEntries((prev) => {
                      const next = new Set(prev)
                      if (next.has(entry.id)) {
                        next.delete(entry.id)
                      } else {
                        next.add(entry.id)
                      }
                      return next
                    })
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="text-text-secondary italic">No education entries to display.</p>
          )}
        </div>
      </div>
    </div>
  )
}
