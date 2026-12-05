// No Node imports: shared by server pages and client components.

/** Display labels for a project page's `status:` frontmatter: still going, or done. */
export const PROJECT_STATUS_LABEL: Record<string, string> = {
  active: 'Active',
  shipped: 'Shipped',
}

export const projectStatusLabel = (status: string) => PROJECT_STATUS_LABEL[status] ?? status

/** StatusBadge tone per status: active work in orange, shipped in the accent (matching goals: in progress / done). */
const PROJECT_STATUS_TONE: Record<string, 'orange' | 'accent'> = {
  active: 'orange',
  shipped: 'accent',
}

export const projectStatusTone = (status: string) => PROJECT_STATUS_TONE[status] ?? 'neutral'
