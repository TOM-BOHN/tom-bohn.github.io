// No Node imports: shared by server pages and client components.

/** Display labels for a project page's `status:` frontmatter. */
export const PROJECT_STATUS_LABEL: Record<string, string> = {
  active: 'Active',
  shipped: 'Shipped',
  archived: 'Archived',
  retired: 'Retired',
  completed: 'Completed',
}

export const projectStatusLabel = (status: string) => PROJECT_STATUS_LABEL[status] ?? status
