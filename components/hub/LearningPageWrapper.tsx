'use client'

import { useMemo, type ReactNode } from 'react'
import { countCertifications, goalsByYear, type CertificationGroupData, type EducationEntry, type LearningGoal } from '@/lib/hubModel'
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

const ids = (items: { id: string }[]) => items.map((item) => item.id)

interface LearningPanelProps {
  id: string
  title: string
  count: string
  isExpanded: boolean
  onToggle: () => void
  /** The panel's own items, for its expand/collapse-all pair. */
  items: { expandAll: () => void; collapseAll: () => void }
  itemLabel: string
  children: ReactNode
}

/** Top-level section: a collapsible panel with its own expand/collapse-all pair (disabled while the panel is closed). */
function LearningPanel({ id, title, count, isExpanded, onToggle, items, itemLabel, children }: LearningPanelProps) {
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
            disabledReason={`Open this section to expand or collapse its ${itemLabel}`}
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
  const years = useMemo(() => goalsByYear(planning).map((entry) => ({ ...entry, id: `goals-${entry.year ?? 'undated'}` })), [planning])
  const panelIds = useMemo(() => ['education', 'accomplished', ...ids(years)], [years])
  // Earlier years' goals start closed: on the page, but out of the way.
  const panels = useExpandedSet(panelIds, panelIds.slice(0, 3))
  const educationIds = useMemo(() => ids(education), [education])
  const groupIds = useMemo(() => ids(accomplished), [accomplished])
  const goalIds = useMemo(() => ids(planning), [planning])
  const entries = useExpandedSet(educationIds)
  const groups = useExpandedSet(groupIds)
  const goals = useExpandedSet(goalIds)

  const expandEverything = () => [panels, entries, groups, goals].forEach((set) => set.expandAll())
  const collapseEverything = () => [panels, entries, groups, goals].forEach((set) => set.collapseAll())

  const { badgeCount, programCount } = countCertifications(accomplished)
  // One entry per section: its title names both the panel and its jump link.
  const sections: (Omit<LearningPanelProps, 'isExpanded' | 'onToggle'> & { hidden?: boolean })[] = [
    {
      id: 'education',
      hidden: education.length === 0,
      title: 'Education',
      count: plural(education.length, 'degree'),
      items: entries,
      itemLabel: 'education entries',
      children: education.map((entry) => (
        <EducationCard key={entry.id} entry={entry} isExpanded={entries.isExpanded(entry.id)} onToggle={() => entries.toggle(entry.id)} />
      )),
    },
    {
      id: 'accomplished',
      title: 'Certifications',
      count: `${plural(badgeCount, 'badge')} · ${plural(programCount, 'program')}`,
      items: groups,
      itemLabel: 'certification groups',
      children:
        accomplished.length > 0 ? (
          accomplished.map((group) => (
            <CertificationGroup key={group.id} group={group} isExpanded={groups.isExpanded(group.id)} onToggle={() => groups.toggle(group.id)} />
          ))
        ) : (
          <EmptyState variant="inline" title="No certifications to show yet." />
        ),
    },
    ...years.map(({ id, title, goals: yearGoals, doneCount }) => ({
      id,
      title,
      count: `${doneCount}/${yearGoals.length} done`,
      items: {
        expandAll: () => yearGoals.forEach((goal) => goals.expand(goal.id)),
        collapseAll: () => yearGoals.forEach((goal) => goals.collapse(goal.id)),
      },
      itemLabel: title,
      children: <LearningGoals title={title} goals={yearGoals} doneCount={doneCount} isExpanded={goals.isExpanded} onToggle={goals.toggle} />,
    })),
  ]
  const shown = sections.filter((section) => !section.hidden)
  const outline: JumpItem[] = shown.map(({ id, title }) => ({ href: `#${id}`, label: title }))
  /** Jump links open their section if it was collapsed, so they never land on a closed panel. */
  const openSection = (href: string) => {
    panels.expand(href.slice(1))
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
        description={`My degrees, certifications, and learning goals for ${years[0]?.year ?? 'this year'}. Open a program to see its badges, each linking to the issuer's verification page.`}
      />

      <JumpBar items={outline} onNavigate={openSection} />

      <ScrollReveal>
        <div className="space-y-5">
          {shown.map(({ hidden: _hidden, ...section }) => (
            <LearningPanel
              key={section.id}
              {...section}
              isExpanded={panels.isExpanded(section.id)}
              onToggle={() => panels.toggle(section.id)}
            />
          ))}
        </div>
      </ScrollReveal>
    </PageShell>
  )
}
