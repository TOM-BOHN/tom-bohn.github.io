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
  /** Percent complete (0-100) for goals still in progress. */
  progress?: number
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

export interface LearningSummary {
  badgeCount: number
  programCount: number
  goalsDone: number
  goalCount: number
  /** The one year every dated goal targets ("2026-Q3" → "2026"), if they share one. */
  goalYear?: string
  /** "2026", or "this year" when goals span years or carry no date. */
  goalPeriod: string
  /** The goals section's title: "2026 goals" or "This year’s goals". */
  goalsTitle: string
}

/** Counts and the goal year shown in the Learning page's titles, jump bar and intro. */
export function summarizeLearning({ accomplished, planning }: Pick<LearningData, 'accomplished' | 'planning'>): LearningSummary {
  const goalYears = [...new Set(planning.flatMap((goal) => (goal.targetDate ? [goal.targetDate.slice(0, 4)] : [])))]
  const goalYear = goalYears.length === 1 ? goalYears[0] : undefined
  return {
    badgeCount: accomplished.reduce((sum, group) => sum + group.badgeImages.length, 0),
    programCount: accomplished.length,
    goalsDone: planning.filter((goal) => goal.completed).length,
    goalCount: planning.length,
    goalYear,
    goalPeriod: goalYear ?? 'this year',
    goalsTitle: goalYear ? `${goalYear} goals` : 'This year’s goals',
  }
}
