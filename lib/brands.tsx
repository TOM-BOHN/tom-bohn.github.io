import type { ComponentType } from 'react'
import {
  FaAws,
  FaChartArea,
  FaChartLine,
  FaCode,
  FaDatabase,
  FaDocker,
  FaFileAlt,
  FaGithub,
  FaLinkedin,
  FaJava,
  FaMedium,
  FaPenNib,
  FaSalesforce,
  FaSlack,
  FaTheaterMasks,
} from 'react-icons/fa'
import {
  SiApacheairflow,
  SiApachespark,
  SiClaude,
  SiClaudecode,
  SiCloudflare,
  SiConfluence,
  SiCredly,
  SiCplusplus,
  SiCursor,
  SiGoogle,
  SiGooglegemini,
  SiGooglesheets,
  SiJavascript,
  SiJenkins,
  SiJira,
  SiJupyter,
  SiKeras,
  SiLatex,
  SiLucid,
  SiMicrostrategy,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiNumpy,
  SiPandas,
  SiPostgresql,
  SiPypi,
  SiPython,
  SiPytorch,
  SiQlik,
  SiR,
  SiScikitlearn,
  SiScipy,
  SiSelenium,
  SiSnowflake,
  SiSubstack,
  SiTailwindcss,
  SiTensorflow,
  SiTerraform,
  SiTypescript,
  SiVega,
} from 'react-icons/si'
import { RiOpenaiFill } from 'react-icons/ri'
import { VscVscode } from 'react-icons/vsc'
import { IoLogoTableau } from 'react-icons/io5'

/**
 * Brand logos and colors for external tools and profiles, shared by the Hub
 * and Links tiles. A link matches an entry when one of its keywords appears
 * as a whole word in the link's id or title.
 */
export interface Brand {
  IconComponent: ComponentType<{ className?: string }>
  color: string
  bgColor: string
}

interface BrandConfig extends Brand {
  match: string[]
}

/** Shared frame for the site's own page icons: 24px stroke icons, like components/ui/icons. */
function SitePageIcon({ className, d }: { className?: string; d: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  )
}

/** The blog: a page with the site's ⟩ prompt and a line of text. */
function BlogPageIcon({ className }: { className?: string }) {
  return (
    <SitePageIcon
      className={className}
      d="M6 3h8l5 5v12a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1zM14 3v5h5M8.5 12l2.5 2-2.5 2M13 16h3.5"
    />
  )
}

/** Learning: a mortarboard with its tassel. */
function LearningPageIcon({ className }: { className?: string }) {
  return (
    <SitePageIcon className={className} d="M12 4L2 9l10 5 10-5-10-5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6" />
  )
}

/**
 * Pages on this site, matched by exact link id (keyword matching would catch
 * any "blog" or "learning" link). Theme colors, so they read as the site's own.
 */
const SITE_PAGE_BRANDS: Record<string, Brand> = {
  blog: { IconComponent: BlogPageIcon, color: 'var(--on-accent)', bgColor: 'var(--accent)' },
  'learning-page': { IconComponent: LearningPageIcon, color: 'var(--on-accent)', bgColor: 'var(--accent)' },
}

function AccredibleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  )
}

const BRANDS: BrandConfig[] = [
  // Profiles and credential hubs (Hub page)
  { match: ['linkedin'], IconComponent: FaLinkedin, color: '#0077b5', bgColor: '#e7f3ff' },
  { match: ['credly'], IconComponent: SiCredly, color: '#ff6b35', bgColor: '#fff4f0' },
  { match: ['accredible', 'credential'], IconComponent: AccredibleIcon, color: '#0066cc', bgColor: '#e6f2ff' },
  { match: ['trailhead', 'salesforce'], IconComponent: FaSalesforce, color: '#00a1e0', bgColor: '#e6f5fc' },

  // AI & Writing (AI tools + writing/publishing)
  { match: ['github'], IconComponent: FaGithub, color: '#181717', bgColor: '#f6f8fa' },
  { match: ['cursor'], IconComponent: SiCursor, color: '#ffffff', bgColor: '#111827' },
  { match: ['chatgpt', 'openai'], IconComponent: RiOpenaiFill, color: '#0d0d0d', bgColor: '#f4f4f4' },
  { match: ['claude-code'], IconComponent: SiClaudecode, color: '#ffffff', bgColor: '#d97757' },
  { match: ['claude', 'anthropic'], IconComponent: SiClaude, color: '#d97757', bgColor: '#fbeee8' },
  { match: ['grammarly'], IconComponent: FaPenNib, color: '#ffffff', bgColor: '#16a34a' },
  { match: ['gemini'], IconComponent: SiGooglegemini, color: '#ffffff', bgColor: '#1a73e8' },
  { match: ['codex'], IconComponent: RiOpenaiFill, color: '#ffffff', bgColor: '#0d0d0d' },
  { match: ['substack'], IconComponent: SiSubstack, color: '#ff6719', bgColor: '#fff5e6' },
  { match: ['medium'], IconComponent: FaMedium, color: '#ffffff', bgColor: '#000000' },
  
  // Development Apps
  { match: ['docker'], IconComponent: FaDocker, color: '#0db7ed', bgColor: '#e6f7ff' },
  { match: ['visual studio code', 'vs code', 'vscode'], IconComponent: VscVscode, color: '#007acc', bgColor: '#e6f2fb' },
  
  { match: ['amazon', 'aws', 'sagemaker', 's3'], IconComponent: FaAws, color: '#ff9900', bgColor: '#fff5e6' },
  { match: ['cloudflare'], IconComponent: SiCloudflare, color: '#f38020', bgColor: '#fff1e6' },
  
  // Docs & Packages
  { match: ['next.js', 'nextjs'], IconComponent: SiNextdotjs, color: '#000000', bgColor: '#f5f5f5' },
  { match: ['tailwind'], IconComponent: SiTailwindcss, color: '#38bdf8', bgColor: '#e0f2fe' },
  { match: ['pypi'], IconComponent: SiPypi, color: '#3775a9', bgColor: '#e6f0fa' },
  { match: ['npm'], IconComponent: SiNpm, color: '#cb3837', bgColor: '#fde8e8' },
  { match: ['uv', 'python'], IconComponent: SiPython, color: '#3776ab', bgColor: '#e6f0fa' },
  
  // Languages & Frameworks - Put specific matches first
  { match: ['sql'], IconComponent: FaCode, color: '#336791', bgColor: '#e6f0fa' },
  { match: ['typescript'], IconComponent: SiTypescript, color: '#3178c6', bgColor: '#e6f0fa' },
  { match: ['javascript'], IconComponent: SiJavascript, color: '#1a1a1a', bgColor: '#f7df1e' },
  { match: ['nodejs', 'node.js'], IconComponent: SiNodedotjs, color: '#5fa04e', bgColor: '#eaf5e6' },
  { match: ['java'], IconComponent: FaJava, color: '#e76f00', bgColor: '#fff3e6' },
  { match: ['cpp'], IconComponent: SiCplusplus, color: '#00599c', bgColor: '#e6f0fa' },
  { match: ['bash'], IconComponent: FaCode, color: '#4eaa25', bgColor: '#e6f7e6' },
  { match: ['r-project', 'r'], IconComponent: SiR, color: '#276dc3', bgColor: '#e6f0fa' },
  
  // Data Science & AI - Put specific matches first
  { match: ['tensorflow'], IconComponent: SiTensorflow, color: '#ff6f00', bgColor: '#fff5e6' },
  { match: ['pytorch'], IconComponent: SiPytorch, color: '#ee4c2c', bgColor: '#fee2e2' },
  { match: ['keras'], IconComponent: SiKeras, color: '#d00000', bgColor: '#fee2e2' },
  { match: ['pandas'], IconComponent: SiPandas, color: '#150458', bgColor: '#f0e6ff' },
  { match: ['numpy'], IconComponent: SiNumpy, color: '#013243', bgColor: '#e6f0f5' },
  { match: ['scikit-learn', 'scikit', 'sklearn'], IconComponent: SiScikitlearn, color: '#f7931e', bgColor: '#fff5e6' },
  { match: ['scipy'], IconComponent: SiScipy, color: '#8cacee', bgColor: '#e6f0fa' },
  { match: ['nltk'], IconComponent: FaCode, color: '#4b8bbe', bgColor: '#e6f0fa' },
  
  // Data Storage & Databases - Put specific matches first
  { match: ['postgresql', 'postgres'], IconComponent: SiPostgresql, color: '#4169e1', bgColor: '#e6f0fa' },
  { match: ['mysql'], IconComponent: SiMysql, color: '#4479a1', bgColor: '#e6f0fa' },
  { match: ['apache spark', 'spark'], IconComponent: SiApachespark, color: '#e25a1c', bgColor: '#fff5e6' },
  { match: ['snowflake'], IconComponent: SiSnowflake, color: '#29b5e8', bgColor: '#e6f5fc' },
  
  // Data Engineering & ETL
  { match: ['apache airflow', 'airflow'], IconComponent: SiApacheairflow, color: '#017cee', bgColor: '#e6f5fc' },
  { match: ['dbt'], IconComponent: FaDatabase, color: '#ff694b', bgColor: '#ffe6e6' },
  
  // Data Visualization & BI
  { match: ['tableau'], IconComponent: IoLogoTableau, color: '#e97627', bgColor: '#fff5e6' },
  { match: ['qlikview', 'qlik'], IconComponent: SiQlik, color: '#009848', bgColor: '#e6f5ec' },
  { match: ['microstrategy'], IconComponent: SiMicrostrategy, color: '#d9232e', bgColor: '#fde8e9' },
  { match: ['matplotlib'], IconComponent: FaChartLine, color: '#11557c', bgColor: '#e6eef5' },
  { match: ['seaborn'], IconComponent: FaChartArea, color: '#4c72b0', bgColor: '#e9eef8' },
  { match: ['altair'], IconComponent: SiVega, color: '#2450b2', bgColor: '#e6ecf8' },
  
  // Development & DevOps
  { match: ['git'], IconComponent: FaGithub, color: '#f05032', bgColor: '#fee2e2' },
  { match: ['jenkins'], IconComponent: SiJenkins, color: '#d24939', bgColor: '#fee2e2' },
  { match: ['selenium'], IconComponent: SiSelenium, color: '#43b02a', bgColor: '#e6f7e6' },
  { match: ['playwright'], IconComponent: FaTheaterMasks, color: '#2ead33', bgColor: '#e8f7e9' },
  { match: ['terraform'], IconComponent: SiTerraform, color: '#7b42bc', bgColor: '#f1eaf8' },
  
  // Development Environment
  { match: ['jupyter'], IconComponent: SiJupyter, color: '#f37626', bgColor: '#fff5e6' },
  { match: ['pandoc'], IconComponent: FaFileAlt, color: '#1e3a5f', bgColor: '#e6eef7' },
  { match: ['latex'], IconComponent: SiLatex, color: '#008080', bgColor: '#e0f2f1' },
  { match: ['r markdown', 'rmarkdown'], IconComponent: FaFileAlt, color: '#276dc3', bgColor: '#e6f0fa' },
  { match: ['conda'], IconComponent: FaCode, color: '#44a833', bgColor: '#e6f7e6' },
  { match: ['google sheets', 'sheets'], IconComponent: SiGooglesheets, color: '#34a853', bgColor: '#e6f7e6' },
  
  // Work Management
  { match: ['jira'], IconComponent: SiJira, color: '#0052cc', bgColor: '#e6f0fa' },
  { match: ['confluence'], IconComponent: SiConfluence, color: '#172b4d', bgColor: '#e6f0f5' },
  { match: ['slack'], IconComponent: FaSlack, color: '#4a154b', bgColor: '#f0e6f5' },
  { match: ['google-workspace', 'google workspace'], IconComponent: SiGoogle, color: '#4285f4', bgColor: '#e6f0fa' },
  { match: ['lucidchart'], IconComponent: SiLucid, color: '#f59e0b', bgColor: '#fff5e6' },
]

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Keyword matchers, most specific (longest keyword) first, so "claude-code"
 * wins over "claude" and "github" over "git". Built once at module load.
 * Single-letter keywords (R) only match a standalone whitespace-separated
 * token, so they never fire inside another name.
 */
const MATCHERS = [...BRANDS]
  .sort((a, b) => Math.max(...b.match.map((k) => k.length)) - Math.max(...a.match.map((k) => k.length)))
  .map((brand) => ({
    brand,
    patterns: brand.match.map((keyword) =>
      keyword.length === 1
        ? new RegExp(`(?:^|\\s)${escapeRegex(keyword)}(?:\\s|$)`, 'i')
        : new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i')
    ),
  }))

/** The brand for a link, or undefined to fall back to a letter avatar. */
export function findBrand(id: string, title: string): Brand | undefined {
  if (Object.hasOwn(SITE_PAGE_BRANDS, id)) return SITE_PAGE_BRANDS[id]
  const haystack = `${id} ${title}`.toLowerCase()
  return MATCHERS.find(({ patterns }) => patterns.some((pattern) => pattern.test(haystack)))?.brand
}
