// No Node imports: shared by server pages and client components.

/** Display labels for a project page's `status:` frontmatter: still going, or done. */
export const PROJECT_STATUS_LABEL: Record<string, string> = {
  active: 'Active',
  shipped: 'Shipped',
}

export const projectStatusLabel = (status: string) => PROJECT_STATUS_LABEL[status] ?? status
