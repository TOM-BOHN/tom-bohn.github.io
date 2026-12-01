'use client'

import { useState, useRef, useEffect } from 'react'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { useCollapsibleHeight } from '@/lib/useCollapsibleHeight'
import { CertificationGroup } from './CertificationGroup'
import { LearningGoals } from './LearningGoals'
import { Education } from './Education'
import type { CertificationGroupData, EducationEntry, LearningGoal } from '@/lib/hub'

interface LearningSectionProps {
  education?: EducationEntry[]
  accomplished: CertificationGroupData[]
  planning: LearningGoal[]
  onGoalToggle?: (id: string) => void
  /** Increment to expand all nested sections/items. */
  expandToken?: number
  /** Increment to collapse all nested sections/items. */
  collapseToken?: number
}

export function LearningSection({
  education,
  accomplished,
  planning,
  onGoalToggle,
  expandToken = 0,
  collapseToken = 0,
}: LearningSectionProps) {
  const [isAccomplishedExpanded, setIsAccomplishedExpanded] = useState(true)
  const [isPlanningExpanded, setIsPlanningExpanded] = useState(true)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [expandedGoals, setExpandedGoals] = useState<Set<string>>(new Set())
  const accomplishedContentRef = useRef<HTMLDivElement>(null)
  const planningContentRef = useRef<HTMLDivElement>(null)
  const accomplishedHeight = useCollapsibleHeight(accomplishedContentRef, isAccomplishedExpanded, 'auto')
  const planningHeight = useCollapsibleHeight(planningContentRef, isPlanningExpanded, 'auto')
  const prevExpandToken = useRef(expandToken)
  const prevCollapseToken = useRef(collapseToken)

  useEffect(() => {
    if (expandToken !== prevExpandToken.current) {
      prevExpandToken.current = expandToken
      setIsAccomplishedExpanded(true)
      setIsPlanningExpanded(true)
      setExpandedGroups(new Set(accomplished.map((g) => g.id)))
      setExpandedGoals(new Set(planning.map((g) => g.id)))
    }
  }, [expandToken, accomplished, planning])

  useEffect(() => {
    if (collapseToken !== prevCollapseToken.current) {
      prevCollapseToken.current = collapseToken
      setIsAccomplishedExpanded(false)
      setIsPlanningExpanded(false)
      setExpandedGroups(new Set())
      setExpandedGoals(new Set())
    }
  }, [collapseToken])

  const expandAllGroups = () => {
    setExpandedGroups(new Set(accomplished.map((g) => g.id)))
  }

  const collapseAllGroups = () => {
    setExpandedGroups(new Set())
  }

  const expandAllGoals = () => {
    setExpandedGoals(new Set(planning.map((g) => g.id)))
  }

  const collapseAllGoals = () => {
    setExpandedGoals(new Set())
  }

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleGoal = (id: string) => {
    setExpandedGoals((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="space-y-5">
      {education && education.length > 0 && (
        <Education
          education={education}
          expandToken={expandToken}
          collapseToken={collapseToken}
        />
      )}

      <div className="border-2 border-border rounded-lg bg-bg-secondary overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setIsAccomplishedExpanded(!isAccomplishedExpanded)}
            className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left"
            aria-expanded={isAccomplishedExpanded}
            aria-controls="learning-accomplished-panel"
          >
            {isAccomplishedExpanded ? (
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
            <h3 className="text-2xl font-bold text-accent">What I&apos;ve Accomplished</h3>
          </button>
          {isAccomplishedExpanded && accomplished.length > 0 && (
            <ExpandCollapseControls
              variant="subtle"
              onExpandAll={expandAllGroups}
              onCollapseAll={collapseAllGroups}
              expandLabel="Expand all certification groups"
              collapseLabel="Collapse all certification groups"
            />
          )}
        </div>
        <div
          id="learning-accomplished-panel"
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            maxHeight:
              typeof accomplishedHeight === 'number' ? `${accomplishedHeight}px` : 'none',
          }}
        >
          <div ref={accomplishedContentRef} className="px-4 pb-4">
            {accomplished.length > 0 ? (
              <div>
                {accomplished.map((group) => (
                  <CertificationGroup
                    key={group.id}
                    group={group}
                    isExpanded={expandedGroups.has(group.id)}
                    onToggle={() => toggleGroup(group.id)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-text-secondary italic">No accomplishments to display yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="border-2 border-border rounded-lg bg-bg-secondary overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setIsPlanningExpanded(!isPlanningExpanded)}
            className="flex items-center gap-3 hover:opacity-90 transition-opacity text-left"
            aria-expanded={isPlanningExpanded}
            aria-controls="learning-planning-panel"
          >
            {isPlanningExpanded ? (
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
            <h3 className="text-2xl font-bold text-accent">What I&apos;m Planning This Year</h3>
          </button>
          {isPlanningExpanded && planning.length > 0 && (
            <ExpandCollapseControls
              variant="subtle"
              onExpandAll={expandAllGoals}
              onCollapseAll={collapseAllGoals}
              expandLabel="Expand all learning goals"
              collapseLabel="Collapse all learning goals"
            />
          )}
        </div>
        <div
          id="learning-planning-panel"
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            maxHeight: typeof planningHeight === 'number' ? `${planningHeight}px` : 'none',
          }}
        >
          <div ref={planningContentRef} className="px-4 pb-4">
            {planning.length > 0 ? (
              <LearningGoals
                goals={planning}
                onToggle={onGoalToggle}
                expandedGoals={expandedGoals}
                onToggleExpanded={toggleGoal}
              />
            ) : (
              <p className="text-text-secondary italic">No learning goals set yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
