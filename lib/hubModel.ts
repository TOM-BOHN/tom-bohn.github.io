// No Node imports: Hub and Learning types shared by server pages and client components.

export interface BadgeImage {
  src: string
  alt: string
  url?: string
}

export interface CertificationGroupData {
  id: string
  title: string
  description?: string
  badgeImages: BadgeImage[]
  learnMoreUrl?: string
  viewCertsUrl?: string
  metadata?: {
    label: string
    value: string
  }[]
}

export interface LearningGoal {
  id: string
  title: string
  description?: string
  completed: boolean
  /** Percent complete (0-100) once a goal is under way; without it the goal shows as Planned. */
  progress?: number
  /** The year an unfinished goal moved to; that year's list holds its live copy. */
  carriedTo?: string
  targetDate?: string
  notes?: string
}

export interface EducationEntry {
  id: string
  institution: string
  degree: string
  startDate: string
  endDate: string
  logo?: string
  activities?: string[]
  courses?: string[]
  skills?: string[]
  /** Areas of focus within the degree (shown as a comma-separated list). */
  specializations?: string[]
  /** Graduate certificates earned alongside the degree. */
  certificates?: EducationCertificate[]
  /** On-site page listing projects from this degree, e.g. "/projects/#data-science". */
  projectsHref?: string
}

interface EducationCertificate {
  title: string
  /** Completion year, e.g. "2026". */
  completed: string
  credits?: number
}

/** data/learning/learning.json. */
export interface LearningData {
  education?: EducationEntry[]
  accomplished: CertificationGroupData[]
  planning: LearningGoal[]
}

/** One year's goals, shown as its own section of the Learning page. */
export interface GoalYear {
  /** "2027"; missing when the goals carry no date. */
  year?: string
  /** "2027 goals" or "Undated goals". */
  title: string
  goals: LearningGoal[]
  doneCount: number
}

/** Goals grouped by the year they target ("2027-Q3" → 2027), newest year first and undated goals last. */
export function goalsByYear(planning: LearningGoal[]): GoalYear[] {
  const years = new Map<string, LearningGoal[]>()
  for (const goal of planning) {
    const year = goal.targetDate?.slice(0, 4) ?? ''
    years.set(year, [...(years.get(year) ?? []), goal])
  }
  return [...years]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, goals]) => ({
      year: year || undefined,
      title: year ? `${year} goals` : 'Undated goals',
      goals,
      doneCount: goals.filter((goal) => goal.completed).length,
    }))
}

/** The counts in the Learning page's Certifications title. */
export function countCertifications(accomplished: CertificationGroupData[]): { badgeCount: number; programCount: number } {
  return {
    badgeCount: accomplished.reduce((sum, group) => sum + group.badgeImages.length, 0),
    programCount: accomplished.length,
  }
}
