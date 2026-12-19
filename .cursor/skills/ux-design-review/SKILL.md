---
name: ux-design-review
description: >-
  Review a page or UI change for usability, navigation and a consistent look
  and feel across the site: the same pattern for the same job, shared
  chrome and components, readable at desktop and phone widths, accessible,
  in all three themes (light, dark, Xanga). Use before opening any PR that
  changes what visitors see, when the user asks for a UX, design or
  usability review, and when a page or card looks or behaves differently
  from its siblings.
---

# UX design review

The site should feel like one product: a visitor who has learned one page
can use the next. Review every visible change against the rules below, in
the browser, then fix what fails in the same PR. Code structure is
`.cursor/skills/code-standards-review/SKILL.md`; run both on UI work.

**Depth.** Run this skill at the tier `AGENTS.md` → "Session economy" sets:
**Skip** (user said "skip reviews", or no code changed), **Quick** (small
fix or visual tweak: reread your own diff against the Rules headings below, with one screenshot of the changed page at desktop and phone in the theme it affects;
no subagent), or **Full** (structural change: every step below, every theme, width and state). The
user's words pick the tier; say which one ran in the PR body.

## How to review

1. **List what changed for visitors**: pages, sections, cards, controls,
   copy. Include every page that reuses a changed component.
2. **Find the siblings.** For each changed element, find the closest
   existing equivalents (other cards in the list, the same control on other
   pages, other pages' headers). Consistency is judged against them.
3. **Look at it.** Run the dev server (`.claude/launch.json` → `dev`) and
   check each changed page:
   - desktop (~1280px) and phone (~375px);
   - dark, light and Xanga themes (header theme menu);
   - every state: collapsed / expanded, empty, one item, many items, first
     and last item, filtered, with and without optional data (no summary,
     no image, all items new);
   - keyboard: tab order, visible focus, Enter/Space on controls.
4. **Record findings** as `page/element — rule — problem — fix`, with a
   screenshot when it helps.
5. **Fix** in the same PR (shared component or token, not a one-off
   override), recheck, and report fixed / deferred in the PR body (each
   deferred finding logged as a `parking-lot` issue: `.cursor/skills/parking-lot/SKILL.md`).

## Rules

### Consistency

- **One pattern per job.** The same kind of thing (a card's image row, a
  "show more" row, a stat tile, a filter bar, a tag) looks and behaves the
  same everywhere, including the first, last, empty and "all new" cases. If
  one instance needs to differ, the pattern changes for all of them.
- Page chrome: `PageShell` + `PageHeader` (⟩ TITLE, intro that follows the
  CONTRIBUTING "Page intros" rubric), `SectionHeading` for sections.
- Collapsible rows use `CollapsiblePanel` with the same heading level, text
  style and +/− marker as their siblings; controls never go inside the
  toggle button.
- Filters use `ListFilter`; tags use `TagChip`; links use `SmartLink`
  (external opens a new tab with the "(opens in a new tab)" text); buttons
  and text links use `buttonStyles.ts`.
- Colors, borders and spacing come from the theme tokens
  (`text-text-primary`, `text-text-secondary`, `border-border`,
  `accent`, `accent-orange`, `bg-bg-secondary`, …), never raw hex or
  one-off values, so all three themes work.
- Labels: sentence case for buttons and rows; the same word for the same
  thing everywhere (don't mix "Release notes" / "Changelog", "new" /
  "added").

### Usability and navigation

- Every page is reachable from the header (`lib/nav.ts`) and footer; a new
  page is added there once. Detail pages link back to their list.
- The first screen says what the page is and what to do (intro + primary
  control). Long pages get an "On this page" jump bar.
- Defaults show the useful subset; the full detail is one click away
  (collapsed rows, "Notable / Everything" views), and the state of a view
  lives in the URL (`useUrlParam`) so it can be shared.
- Controls are where the content they affect is; no control does two
  things; destructive or surprising actions say what they do.
- Empty and edge states say what happened (`EmptyState`), never a blank
  area.

### Readability and layout

- Nothing overflows or overlaps at 375px; long labels wrap; tap targets are
  about 32px or more.
- One `<h1>` per page (detail pages use `titleAsLabel`); headings in order.
- Body text uses `text-text-secondary` on cards; at least WCAG AA contrast
  in every theme.

### Accessibility

- Images have alt text that says what changed or what they show; decorative
  marks are `aria-hidden`.
- Toggle buttons use `aria-pressed` / `aria-expanded`; groups have an
  `aria-label`; status messages use `role="status"`.
- Motion respects `prefers-reduced-motion`.

## Output

Findings (fixed / deferred) with the page and state each was seen in, and
the widths and themes checked. If nothing fails, say what you checked.
