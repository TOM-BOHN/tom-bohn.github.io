---
name: site-audit
description: >-
  Audit and grade the whole site (speed and discoverability, repo and
  process, code, UX and accessibility, content, design, features) against
  the last assessment, and log what it finds as ranked GitHub issues. Use
  when the user asks to assess, audit, grade or health-check the site, or
  to see what has improved since the last assessment. For one change, use
  ux-design-review or code-standards-review instead.
---

# Site audit

The audits are `docs/plans/site-assessment-*.md`; compare with the newest. A new one keeps
its categories, scale and tables, so grades can be compared.

## How to audit

1. **Measure.** `npm run build`, then `npm run site:audit` (about a minute):
   accessibility, layout and page-weight tables, plus the first screen of
   every page, theme and width in `scripts/site/.cache/audit/shots/`. Look
   at the screenshots; the numbers don't show a weak first screen.
2. **Run the gates**: `npm run lint`, `npm test`, `npm run docs:check`,
   `npm run projects:check`, `npm audit`.
3. **Read what tools can't judge**: Home and three project pages as a
   recruiter would, the newest posts, the open issues. For claims and dates,
   follow `.claude/agents/content-reviewer.md`.
4. **Check the live site** where the network allows: status codes,
   `sitemap.xml`, `robots.txt`. Timings follow
   `.cursor/skills/perf-review/SKILL.md`.
5. **Grade** each category A to D on the assessment's scale, beside its last
   grade. Every gap needs evidence: a number, a file or a screenshot.
6. **Write it up** as `docs/plans/site-assessment-<year>-<month>-<day>.md`. State
   what was not checked.
7. **Log and rank.** Search open issues first, then one issue per major gap
   with What, Evidence, Suggested fix and Done when. Score them as
   `docs/plans/improvement-roadmap.md` does and update that roadmap; small
   items go to the parking lot (`.cursor/skills/parking-lot/SKILL.md`).

## Limits

- Outside services are blocked during the sweep, so podcasts, weather and
  the music player are not scanned.
- axe finds only part of all accessibility problems. Tab through one page of
  each kind.
- The sweep covers one page of each type. A template change needs only that;
  a content problem can sit on a page it never opened.
