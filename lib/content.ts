import fs from 'fs'
import path from 'path'

// Build-time file helpers for the lib/ loaders (Node only). A new loader that
// reads files must be added to the no-restricted-imports regex in
// eslint.config.mjs so components can't import it.

/** Absolute path of a repo file or folder, e.g. `repoPath('content/blog')`. */
export const repoPath = (...segments: string[]) => path.join(process.cwd(), ...segments)

/** Slugs of the `<slug>.md` files in `dir` (a folder's README.md is not content). */
export function listMarkdownSlugs(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.md') && name.toLowerCase() !== 'readme.md')
    .map((name) => name.replace(/\.md$/, ''))
}

/**
 * `dir/<slug>.md` when the slug is a plain kebab-case name and the file
 * exists, else null. Slugs come from build-time generateStaticParams today,
 * but the guard keeps one like `../../secret` from escaping the folder.
 */
export function resolveContentFile(dir: string, slug: string): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null
  const file = path.join(dir, `${slug}.md`)
  return fs.existsSync(file) ? file : null
}
