import path from 'path'
import { readJsonFile } from '@/lib/json'

/**
 * A page's weight on the /projects/ timeline: work projects ("major") anchor the
 * axis; data science and side projects ("minor") sit beside them, smaller.
 */
export type TimelineTier = 'major' | 'minor'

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
  /** Timeline weight: the page's `timeline:` override, else its theme's default. */
  tier: TimelineTier
}

export interface ProjectTheme {
  id: string
  title: string
  description: string
  artifacts: ProjectArtifact[]
  /** Default timeline weight for this theme's pages (a page can override it); "minor" when unset. */
  timeline?: TimelineTier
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
