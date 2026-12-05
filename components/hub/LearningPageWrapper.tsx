'use client'

import { useMemo, type ReactNode } from 'react'
import { summarizeLearning, type CertificationGroupData, type EducationEntry, type LearningGoal } from '@/lib/hubModel'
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

/** Top-level section: a collapsible panel with its own expand/collapse-all pair (disabled while the panel is closed). */
function LearningPanel({
  id,
  title,
  count,
  isExpanded,
  onToggle,
  items,
  itemLabel,
  children,
}: {
  id: string
  title: string
  count: string
  isExpanded: boolean
  onToggle: () => void
  /** The panel's own items, for its expand/collapse-all pair. */
  items: { expandAll: () => void; collapseAll: () => void }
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
          <ExpandCollapseControls
            variant="subtle"
            onExpandAll={items.expandAll}
            onCollapseAll={items.collapseAll}
            expandLabel={`Expand all ${itemLabel}`}
            collapseLabel={`Collapse all ${itemLabel}`}
            disabled={!isExpanded}
            disabledReason={`Open ${title} to expand or collapse its ${itemLabel}`}
          />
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

  const { badgeCount, programCount, goalsDone, goalCount, goalYear } = summarizeLearning({ accomplished, planning })
  // One title per section, used by both the panel and the jump bar.
  const titles: Record<(typeof PANELS)[number], string> = {
    education: 'Education',
    accomplished: 'Certifications',
    planning: goalYear ? `${goalYear} goals` : 'This year’s goals',
  }
  const outline: JumpItem[] = PANELS.flatMap((id) =>
    id === 'education' && education.length === 0 ? [] : [{ href: `#${id}`, label: titles[id] }],
  )
  /** Jump links open their section if it was collapsed, so they never land on a closed panel. */
  const openSection = (href: string) => {
    const id = PANELS.find((panel) => `#${panel}` === href)
    if (id) panels.expand(id)
  }

  return (
    <PageShell>
      <PageHeader
        title="LEARNING"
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
              title={titles.education}
              count={plural(education.length, 'degree')}
              isExpanded={panels.isExpanded('education')}
              onToggle={() => panels.toggle('education')}
              items={entries}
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
            title={titles.accomplished}
            count={`${plural(badgeCount, 'badge')} · ${plural(programCount, 'program')}`}
            isExpanded={panels.isExpanded('accomplished')}
            onToggle={() => panels.toggle('accomplished')}
            items={groups}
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
            title={titles.planning}
            count={`${goalsDone}/${goalCount} done`}
            isExpanded={panels.isExpanded('planning')}
            onToggle={() => panels.toggle('planning')}
            items={goals}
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
