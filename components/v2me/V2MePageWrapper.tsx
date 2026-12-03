'use client'

import { useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { normalizeV2Me, type V2MeData } from '@/lib/v2meModel'
import { readStorage, subscribeToStorage, writeStorage } from '@/lib/localStore'
import { useExpandedSet } from '@/lib/useExpandedSet'
import { LearnMoreSection } from './LearnMoreSection'
import { VisionSection } from './VisionSection'
import { ValuesSection } from './ValuesSection'
import { MethodsSection } from './MethodsSection'
import { ObstaclesSection } from './ObstaclesSection'
import { MeasuresSection } from './MeasuresSection'
import { ProgressBar } from './ProgressBar'
import { DownloadUploadControls } from './DownloadUploadControls'
import { ExpandCollapseControls } from '@/components/ExpandCollapseControls'
import { PageShell } from '@/components/PageShell'
import { PageHeader } from '@/components/PageHeader'
import { ScrollReveal } from '@/components/ScrollReveal'

interface V2MePageWrapperProps {
  initialData: V2MeData
}

const SECTIONS = ['vision', 'values', 'methods', 'obstacles', 'measures'] as const
/** Where edits are kept, so a reload doesn't throw the plan away. */
const STORAGE_KEY = 'v2me-plan'

type Notice = { tone: 'info' | 'error'; text: string } | null

function parseSaved(raw: string | null): V2MeData | null {
  if (!raw) return null
  try {
    return normalizeV2Me(JSON.parse(raw))
  } catch {
    return null
  }
}

function progressOf(data: V2MeData): number {
  const items = [...data.methods, ...data.measures]
  if (items.length === 0) return 0
  return Math.round((items.filter((item) => item.completed).length / items.length) * 100)
}

export function V2MePageWrapper({ initialData }: V2MePageWrapperProps) {
  // The plan is the copy saved in this browser, or the template from data/v2me.json.
  const raw = useSyncExternalStore(subscribeToStorage, () => readStorage(STORAGE_KEY), () => null)
  const saved = useMemo(() => parseSaved(raw), [raw])
  const data = saved ?? initialData

  const sections = useExpandedSet(SECTIONS, true)
  const [expandItemsToken, setExpandItemsToken] = useState(0)
  const [collapseItemsToken, setCollapseItemsToken] = useState(0)
  const [showLearnMore, setShowLearnMore] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const save = (next: V2MeData) => {
    if (!writeStorage(STORAGE_KEY, JSON.stringify(next))) {
      setNotice({ tone: 'error', text: 'This browser is blocking storage, so edits will be lost on reload. Download to keep them.' })
    }
  }

  /** Updater for one part of the plan (vision or a list). */
  const update =
    <K extends keyof V2MeData>(key: K) =>
    (value: V2MeData[K]) =>
      save({ ...data, [key]: value })

  const expandAll = () => {
    sections.expandAll()
    setExpandItemsToken((t) => t + 1)
  }

  const collapseAll = () => {
    sections.collapseAll()
    setCollapseItemsToken((t) => t + 1)
  }

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `v2me-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      let parsed: V2MeData | null = null
      try {
        parsed = normalizeV2Me(JSON.parse(String(e.target?.result)))
      } catch {
        setNotice({ tone: 'error', text: `${file.name} isn't valid JSON.` })
        return
      }
      if (!parsed) {
        setNotice({
          tone: 'error',
          text: `${file.name} isn't a V2ME plan: it needs a vision and values, methods, obstacles, and measures lists.`,
        })
        return
      }
      save(parsed)
      sections.expandAll()
      setExpandItemsToken((t) => t + 1)
      setNotice({ tone: 'info', text: `Loaded ${file.name}.` })
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const startOver = () => {
    if (window.confirm('Clear your edits and start from the blank template? Download first if you want a copy.')) {
      writeStorage(STORAGE_KEY, null)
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
            <DownloadUploadControls onDownload={handleDownload} onUpload={() => fileInputRef.current?.click()} />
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
            {saved
              ? 'Your edits are saved in this browser only. Download the plan to keep a copy or move it to another device.'
              : 'Edits are saved in this browser as you make them. Nothing is sent anywhere.'}
          </p>
          {saved && (
            <button type="button" onClick={startOver} className="text-link hover:text-link-hover font-semibold">
              Start over
            </button>
          )}
        </div>

        <p
          role="status"
          className={notice ? `mb-4 text-sm ${notice.tone === 'error' ? 'text-accent-orange' : 'text-text-secondary'}` : 'sr-only'}
        >
          {notice?.text}
        </p>

        <ProgressBar progress={progressOf(data)} />

        <div className="space-y-4">
          <VisionSection
            vision={data.vision}
            isExpanded={sections.isExpanded('vision')}
            onToggle={() => sections.toggle('vision')}
            onUpdate={update('vision')}
            expandItemsToken={expandItemsToken}
            collapseItemsToken={collapseItemsToken}
          />
          <ValuesSection
            values={data.values}
            isExpanded={sections.isExpanded('values')}
            onToggle={() => sections.toggle('values')}
            onUpdate={update('values')}
            expandItemsToken={expandItemsToken}
            collapseItemsToken={collapseItemsToken}
          />
          <MethodsSection
            methods={data.methods}
            isExpanded={sections.isExpanded('methods')}
            onToggle={() => sections.toggle('methods')}
            onUpdate={update('methods')}
            expandItemsToken={expandItemsToken}
            collapseItemsToken={collapseItemsToken}
          />
          <ObstaclesSection
            obstacles={data.obstacles}
            isExpanded={sections.isExpanded('obstacles')}
            onToggle={() => sections.toggle('obstacles')}
            onUpdate={update('obstacles')}
            expandItemsToken={expandItemsToken}
            collapseItemsToken={collapseItemsToken}
          />
          <MeasuresSection
            measures={data.measures}
            isExpanded={sections.isExpanded('measures')}
            onToggle={() => sections.toggle('measures')}
            onUpdate={update('measures')}
            expandItemsToken={expandItemsToken}
            collapseItemsToken={collapseItemsToken}
          />
        </div>
      </ScrollReveal>
    </PageShell>
  )
}
