'use client'

import { useEffect, useRef, useState } from 'react'
import { plural } from '@/lib/format'
import { LIST_SECTIONS, V2ME_STORAGE_KEY, normalizeV2Me, progressOf, type V2MeData } from '@/lib/v2meModel'
import { confirmStartOver, downloadV2Me, readV2MeFile } from '@/lib/v2meFile'
import { useStoredJson } from '@/lib/useStoredJson'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { useExpandCollapseSignal } from '@/lib/useExpandCollapseTokens'
import { LearnMoreSection } from './LearnMoreSection'
import { VisionSection } from './VisionSection'
import { SortableMarkdownListSection } from './SortableMarkdownListSection'
import { V2MeProgress } from './V2MeProgress'
import { DownloadUploadControls } from './DownloadUploadControls'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'
import { textButtonClass } from '@/components/ui/buttonStyles'

interface V2MePageWrapperProps {
  initialData: V2MeData
}

const SECTIONS = ['vision', ...LIST_SECTIONS.map((section) => section.key)]
/** How long a confirmation ("Loaded plan.json") stays on screen. */
const INFO_NOTICE_MS = 6000

type Notice = { tone: 'info' | 'error'; text: string } | null

export function V2MePageWrapper({ initialData }: V2MePageWrapperProps) {
  // The plan is the copy saved in this browser, or the template from data/v2me.json.
  const stored = useStoredJson(V2ME_STORAGE_KEY, normalizeV2Me)
  const data = stored.value ?? initialData

  const sections = useExpandedSet(SECTIONS, true)
  const items = useExpandCollapseSignal()
  const [showLearnMore, setShowLearnMore] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Confirmations fade after a few seconds; errors stay until the next save works.
  useEffect(() => {
    if (notice?.tone !== 'info') return
    const timer = setTimeout(() => setNotice(null), INFO_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [notice])

  const save = (next: V2MeData) => {
    if (stored.save(next)) {
      setNotice((current) => (current?.tone === 'error' ? null : current))
    } else {
      setNotice({ tone: 'error', text: 'This browser is blocking storage, so edits will be lost on reload. Download to keep them.' })
    }
  }

  const expandAll = () => {
    sections.expandAll()
    items.expandAll()
  }

  const collapseAll = () => {
    sections.collapseAll()
    items.collapseAll()
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const result = await readV2MeFile(file)
    if (!result.ok) {
      setNotice({ tone: 'error', text: result.error })
      return
    }
    save(result.data)
    expandAll()
    setNotice(
      result.skipped > 0
        ? { tone: 'error', text: `Loaded ${file.name}, but left out ${plural(result.skipped, 'item')} that couldn't be read.` }
        : { tone: 'info', text: `Loaded ${file.name}.` },
    )
  }

  const startOver = () => {
    if (confirmStartOver()) {
      stored.clear()
      setNotice({ tone: 'info', text: 'Started over from the template.' })
    }
  }

  return (
    <PageShell>
      <PageHeader
        title="V2ME"
        spacing="compact"
        actions={
          <div className="flex items-center gap-2">
            <DownloadUploadControls onDownload={() => downloadV2Me(data)} onUpload={() => fileInputRef.current?.click()} />
            <ExpandCollapseControls
              onExpandAll={expandAll}
              onCollapseAll={collapseAll}
              expandLabel="Expand all sections"
              collapseLabel="Collapse all sections"
            />
          </div>
        }
        description="A planner for a yearly V2MOM, Salesforce's framework of Vision, Values, Methods, Obstacles, and Measures. It starts as a blank template: edit any section in place, drag items to reorder them, and check off Methods and Measures as you go."
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload a V2ME plan (JSON)"
      />

      <ScrollReveal>
        <LearnMoreSection isExpanded={showLearnMore} onToggle={() => setShowLearnMore((open) => !open)} />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-text-secondary">
          <p>
            {stored.value
              ? 'Your edits are saved in this browser only. Download the plan to keep a copy or move it to another device.'
              : 'Edits are saved in this browser as you make them. Nothing is sent anywhere.'}
          </p>
          {stored.value && (
            <button type="button" onClick={startOver} className={textButtonClass}>
              Start over
            </button>
          )}
        </div>

        <p
          role="status"
          className={notice ? `mb-4 text-sm ${notice.tone === 'error' ? 'text-danger' : 'text-text-secondary'}` : 'sr-only'}
        >
          {notice?.text}
        </p>

        <V2MeProgress progress={progressOf(data)} />

        <div className="space-y-4">
          <VisionSection
            vision={data.vision}
            isExpanded={sections.isExpanded('vision')}
            onToggle={() => sections.toggle('vision')}
            onUpdate={(vision) => save({ ...data, vision })}
            itemTokens={items.tokens}
          />
          {LIST_SECTIONS.map((section) => (
            <SortableMarkdownListSection
              key={section.key}
              section={section}
              items={data[section.key]}
              isExpanded={sections.isExpanded(section.key)}
              onToggle={() => sections.toggle(section.key)}
              onUpdate={(items) => save({ ...data, [section.key]: items })}
              itemTokens={items.tokens}
            />
          ))}
        </div>
      </ScrollReveal>
    </PageShell>
  )
}
