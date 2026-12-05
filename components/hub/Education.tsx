import Image from 'next/image'
import Link from 'next/link'
import type { EducationEntry } from '@/lib/hub'
import { CollapsiblePanel } from '@/components/ui/CollapsiblePanel'
import { inlineLinkClass } from '@/components/ui/buttonStyles'

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-text-primary text-sm font-medium mb-1">{label}</p>
      <div className="text-text-secondary text-sm">{children}</div>
    </div>
  )
}

const hasItems = (list?: unknown[]): list is unknown[] => Boolean(list && list.length > 0)

/** One degree: institution, dates, and expandable specializations, certificates, and courses. */
export function EducationCard({
  entry,
  isExpanded,
  onToggle,
}: {
  entry: EducationEntry
  isExpanded: boolean
  onToggle: () => void
}) {
  return (
    <CollapsiblePanel
      variant="item"
      headingLevel={3}
      isExpanded={isExpanded}
      onToggle={onToggle}
      title={entry.institution}
      subtitle={
        <span className="flex items-center gap-4">
          <span className="min-w-0">
            <span className="block text-text-secondary">{entry.degree}</span>
            <span className="block text-text-secondary text-sm">
              {entry.startDate} – {entry.endDate}
            </span>
          </span>
        </span>
      }
      actions={
        entry.logo && (
          <span className="relative block w-14 h-14">
            <Image src={entry.logo} alt="" fill sizes="3.5rem" className="object-contain" />
          </span>
        )
      }
    >
      <div className="space-y-3">
        {hasItems(entry.specializations) && (
          <Detail label="Specializations">{entry.specializations!.join(', ')}</Detail>
        )}
        {hasItems(entry.certificates) && (
          <Detail label="Graduate certificates">
            <ul className="space-y-0.5">
              {entry.certificates!.map((cert) => (
                <li key={cert.title}>
                  <span className="text-text-primary font-medium">{cert.title}</span>
                  {` — completed ${cert.completed}`}
                  {cert.credits ? ` (${cert.credits} credits)` : ''}
                </li>
              ))}
            </ul>
          </Detail>
        )}
        {entry.projectsHref && (
          <Detail label="Projects">
            <Link href={entry.projectsHref} className={inlineLinkClass}>
              Read the write-ups of my course projects
            </Link>
          </Detail>
        )}
        {hasItems(entry.activities) && <Detail label="Activities and societies">{entry.activities!.join(', ')}</Detail>}
        {hasItems(entry.courses) && <Detail label="Courses">{entry.courses!.join(', ')}</Detail>}
        {hasItems(entry.skills) && <Detail label="Skills">{entry.skills!.join(', ')}</Detail>}
      </div>
    </CollapsiblePanel>
  )
}
