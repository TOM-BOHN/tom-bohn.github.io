'use client'

import { useMemo, type ReactNode } from 'react'
import type { CertificationGroupData, EducationEntry, LearningGoal } from '@/lib/hubModel'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { plural } from '@/lib/format'
import { EducationCard } from './Education'
import { CertificationGroup } from './CertificationGroup'
import { LearningGoals } from './LearningGoals'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { JumpBar, type JumpItem } from '@/components/ui/JumpBar'
import { JUMP_BAR_SCROLL_MT } from '@/components/ui/scrollOffsets'

interface LearningPageWrapperProps {
  education: EducationEntry[]
  accomplished: CertificationGroupData[]
  planning: LearningGoal[]
}

const PANELS = ['education', 'accomplished', 'planning'] as const
const ids = (items: { id: string }[]) => items.map((item) => item.id)

/** Top-level section: a collapsible panel with its own expand/collapse-all pair. */
function LearningPanel({
  id,
  title,
  count,
  isExpanded,
  onToggle,
  onExpandItems,
  onCollapseItems,
  itemLabel,
  children,
}: {
  id: string
  title: string
  count: string
  isExpanded: boolean
  onToggle: () => void
  onExpandItems: () => void
  onCollapseItems: () => void
  itemLabel: string
  children: ReactNode
}) {
  return (
    <section id={id} className={JUMP_BAR_SCROLL_MT}>
      <CollapsiblePanel
        bodyClassName="space-y-3"
        title={title}
        count={count}
        isExpanded={isExpanded}
        onToggle={onToggle}
        actions={
          isExpanded && (
            <ExpandCollapseControls
              variant="subtle"
              onExpandAll={onExpandItems}
              onCollapseAll={onCollapseItems}
              expandLabel={`Expand all ${itemLabel}`}
              collapseLabel={`Collapse all ${itemLabel}`}
            />
          )
        }
      >
        {children}
      </CollapsiblePanel>
    </section>
  )
}

/**
 * Learning page state lives here: which top-level panels are open, and which
 * degrees, certification groups, and goals inside them are expanded. The
 * child components are presentational.
 */
export function LearningPageWrapper({ education, accomplished, planning }: LearningPageWrapperProps) {
  const panels = useExpandedSet(PANELS, true)
  const educationIds = useMemo(() => ids(education), [education])
  const groupIds = useMemo(() => ids(accomplished), [accomplished])
  const goalIds = useMemo(() => ids(planning), [planning])
  const entries = useExpandedSet(educationIds)
  const groups = useExpandedSet(groupIds)
  const goals = useExpandedSet(goalIds)

  const expandEverything = () => [panels, entries, groups, goals].forEach((set) => set.expandAll())
  const collapseEverything = () => [panels, entries, groups, goals].forEach((set) => set.collapseAll())

  const certCount = accomplished.length
  const badgeCount = accomplished.reduce((sum, group) => sum + group.badgeImages.length, 0)
  const goalsDone = planning.filter((goal) => goal.completed).length
  // Goals carry target dates like "2026-Q3"; name the year instead of "this year".
  const goalYears = [...new Set(planning.map((goal) => goal.targetDate?.slice(0, 4)).filter(Boolean))]
  const goalYear = goalYears.length === 1 ? goalYears[0] : undefined
  const planningTitle = goalYear ? `What I'm Planning in ${goalYear}` : "What I'm Planning This Year"

  const sectionLabels: Record<(typeof PANELS)[number], string | null> = {
    education: education.length > 0 ? `Education (${education.length})` : null,
    accomplished: `Certifications (${badgeCount})`,
    planning: `${goalYear ? `${goalYear} goals` : 'This year’s goals'} (${goalsDone}/${planning.length})`,
  }
  const outline: JumpItem[] = PANELS.flatMap((id) => (sectionLabels[id] ? [{ href: `#${id}`, label: sectionLabels[id] }] : []))
  /** Jump links open their section if it was collapsed, so they never land on a closed panel. */
  const openSection = (href: string) => {
    const id = PANELS.find((panel) => `#${panel}` === href)
    if (id) panels.expand(id)
  }

  return (
    <PageShell>
      <PageHeader
        title="LEARNING & CERTIFICATIONS"
        spacing="compact"
        actions={
          <ExpandCollapseControls
            onExpandAll={expandEverything}
            onCollapseAll={collapseEverything}
            expandLabel="Expand everything"
            collapseLabel="Collapse everything"
          />
        }
        description={
          <p>
            My degrees, certifications, and learning goals for {goalYear ?? 'this year'}. Open a program to see its badges, each
            linking to the issuer&apos;s verification page.
          </p>
        }
      />

      <JumpBar items={outline} onNavigate={openSection} />

      <ScrollReveal>
        <div className="space-y-5">
          {education.length > 0 && (
            <LearningPanel
              id="education"
              title="Education"
              count={plural(education.length, 'degree')}
              isExpanded={panels.isExpanded('education')}
              onToggle={() => panels.toggle('education')}
              onExpandItems={entries.expandAll}
              onCollapseItems={entries.collapseAll}
              itemLabel="education entries"
            >
              {education.map((entry) => (
                <EducationCard
                  key={entry.id}
                  entry={entry}
                  isExpanded={entries.isExpanded(entry.id)}
                  onToggle={() => entries.toggle(entry.id)}
                />
              ))}
            </LearningPanel>
          )}

          <LearningPanel
            id="accomplished"
            title="What I've Accomplished"
            count={`${plural(badgeCount, 'badge')} · ${plural(certCount, 'program')}`}
            isExpanded={panels.isExpanded('accomplished')}
            onToggle={() => panels.toggle('accomplished')}
            onExpandItems={groups.expandAll}
            onCollapseItems={groups.collapseAll}
            itemLabel="certification groups"
          >
            {accomplished.length > 0 ? (
              accomplished.map((group) => (
                <CertificationGroup
                  key={group.id}
                  group={group}
                  isExpanded={groups.isExpanded(group.id)}
                  onToggle={() => groups.toggle(group.id)}
                />
              ))
            ) : (
              <EmptyState variant="inline" title="No certifications to show yet." />
            )}
          </LearningPanel>

          <LearningPanel
            id="planning"
            title={planningTitle}
            count={`${goalsDone}/${planning.length} done`}
            isExpanded={panels.isExpanded('planning')}
            onToggle={() => panels.toggle('planning')}
            onExpandItems={goals.expandAll}
            onCollapseItems={goals.collapseAll}
            itemLabel="learning goals"
          >
            {planning.length > 0 ? (
              <LearningGoals goals={planning} isExpanded={goals.isExpanded} onToggle={goals.toggle} />
            ) : (
              <EmptyState variant="inline" title="No learning goals set yet." />
            )}
          </LearningPanel>
        </div>
      </ScrollReveal>
    </PageShell>
  )
}
