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
}

export interface ProjectTheme {
  id: string
  title: string
  description: string
  artifacts: ProjectArtifact[]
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

  return projects
}
