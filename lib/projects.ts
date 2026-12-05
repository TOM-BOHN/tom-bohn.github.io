import { repoPath } from '@/lib/content'
import { readJsonFile } from '@/lib/json'
import type { ProjectTheme } from '@/lib/projectModel'

/** Build-time loader for data/projects.json. Types: lib/projectModel.ts. */
const projectsFile = repoPath('data/projects.json')

interface ProjectsData {
  themes: ProjectTheme[]
}

/** The project themes, without drafts. */
export function getProjects(): ProjectsData {
  const projects = readJsonFile<ProjectsData>(projectsFile, { themes: [] })
  return { ...projects, themes: projects.themes.filter((theme) => !theme.draft) }
}
