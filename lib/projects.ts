import path from 'path'
import { readJsonFile } from '@/lib/json'

export interface ProjectArtifact {
  id: string
  title: string
  description?: string
  type: 'artifact' | 'deliverable' | 'phase' | 'example'
  url?: string
  date?: string
  /** Slug of a child page under /projects/<slug>/ (content/projects/<slug>.md). */
  project?: string
}

/** Short card data for a child project page, grouped under its theme. */
export interface ProjectPageCard {
  slug: string
  title: string
  summary: string
  status: string
  hero?: string
  /** e.g. "Oct 2023 – Present". */
  period?: string
  /** `YYYY-MM` frontmatter dates; the timeline view places a page by `start`. */
  start?: string
  end?: string
  /** Tools and methods (the page's `stack`), used as filter keywords. */
  stack: string[]
}

export interface ProjectTheme {
  id: string
  title: string
  description: string
  artifacts: ProjectArtifact[]
  /** Hides the theme from the site (e.g. scaffolding not yet filled with real work). */
  draft?: boolean
}

export interface ProjectsData {
  themes: ProjectTheme[]
}

const projectsFile = path.join(process.cwd(), 'data/projects.json')

export async function getProjects(): Promise<ProjectsData> {
  const projects = readJsonFile<ProjectsData | ProjectTheme[]>(projectsFile, { themes: [] })

  // Support legacy array format
  if (Array.isArray(projects)) {
    return { themes: [] }
  }

  return { ...projects, themes: projects.themes.filter((theme) => !theme.draft) }
}
