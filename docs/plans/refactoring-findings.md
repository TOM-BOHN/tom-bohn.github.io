# Refactoring findings register (R1 scan)

Written by phase R1 of [`refactoring-plan.md`](refactoring-plan.md), Dec 4, 2026,
against `origin/sandbox` at `4ba6675`. Twenty read-only reviewers ran in two
waves: P1–P6, then P7–P12. Each "code + UX" pillar got both reviewers. The R1
session spot-checked the highest-impact findings against the code (marked ✓).

How to use it: a phase session reads **its own rows** and the themes it owns,
fixes them, and marks each row `fixed (#235)` or `deferred: <why>` in the same PR.
Line numbers are as of `4ba6675`; re-find them by the quoted code if they've
moved. Size: S under ~40 changed lines, M ~40–200, L over 200. Risk is the
chance of a visible or behavioral regression.

Abbreviations: **C** code-standards reviewer, **U** UX reviewer. Standards:
Reuse, DRY, SoC (separation of concerns), Structure (structure over special
cases), Less (less code), Conv (repo conventions), UX-1 (one pattern per job),
UX-a11y, UX-layout (phone width, tap targets), UX-nav, Bug.

## Fix first (bugs found by the scan)

| id | file:line | problem | phase |
|---|---|---|---|
| P8-01 ✓ | `app/dj-stand.css:298-305` | The reduced-motion block merged its selector list with `.dj-hint:empty { display: none }`. As a result, **visitors with reduced motion get no DJ stand in Disco mode**: no track picker, no Lights, no "Party's over", while the SoundCloud iframe still mounts with autoplay. This is live on sandbox and main. | R8 · fixed (#211, standalone hotfix) |
| P10-01 ✓ | `scripts/credly-badge/organize-badges.js:221-317` | Running it would damage `data/learning/learning.json`. It writes `safe`/`scrum` groups (the file now has `professional-agile`), and `updateOrAddGroup` replaces the whole `tableau`/`data-governance` groups, wiping their curated `url`, `metadata` and badges from other sources. | R9 · deferred: refactored with byte-identical output in #209 and warned in `scripts/README.md`; deleting the three stale organize scripts is an owner decision (listed in the R10 PR) |
| P7-09 ✓ | `components/v2me/SortableMarkdownListSection.tsx:371-380` | `removeItem` never clears the id from `editingItems`. | R8a · fixed (#227) |
| P4-10 ✓ | `lib/blog.ts:100-101,111` | The excerpt fallback always appends `...`, even when nothing was cut. A missing date falls back to today, so builds aren't deterministic. | R5 · fixed (#223) |
| P5-03 ✓ | `scripts/projects/heroes.js:45-66` | `period()` reimplements `formatPeriod` without the Jan→Dec "years only" rule, so a title card or OG image can disagree with the page. | R9b · fixed (#232) |
| T13 ✓ | `app/globals.css:1355,1600` + others | `.fade-in-up` (every `PageHeader`) and the typewriter cursor have no reduced-motion override (theme T13). | R3a fixed (#214) (CSS) + R2c fixed (#219) (utilities) |

## Cross-pillar themes (one shared fix each, R2)

The same problem shows up in several pillars, so it gets fixed once. The R2
session builds the shared part **and** switches every call site listed here, so
no copy is left behind. Area phases (R4–R8) don't redo these.

| theme | problem | shared fix | rows absorbed | phase | size | risk |
|---|---|---|---|---|---|---|
| **T1** Shared primitives in feature folders | Shared UI lives in feature folders: `TagChip` in `components/blog/` is imported by `ui/ListFilter`, `ReleaseTimeline` and `blog/[slug]` ✓; `AboutJumpBar` is used by Releases and ProjectTimeline ✓, and `.about-jump-bar` CSS and the `scrollOffsets` comment are named after About; `ShareButton` is in `blog/`. Learning builds its own jump nav. | Move them to `components/ui/TagChip.tsx`, `JumpBar.tsx` (CSS `.jump-bar`, Xanga selector renamed in the same step) and `ShareButton.tsx`. Learning uses `JumpBar`. | P3-01, P3U-02, P4-04, P4U-05, P1-10, P5-12, P5U-15, P6U-14 | R2a · fixed (#213) | M | low |
| **T2** Focus ring and tap targets live in the shared styles | `focusRingClass` is opt-in. `primaryButtonClass` and `toggleButtonClass` never include it, `secondaryButtonClass` misses it in 7 places, and `.gradient-btn` has no `:focus-visible`. The literal is retyped in `Header.tsx:102,154,296`, `CollapsiblePanel:57`, `BackToTop:33`, `ThemeModeCard:79`, `V2MeSection:39`. `toggleButtonClass` is about 24px tall and `TagChip` about 26px. "Clear" and "+N more" in `ListFilter` are about 20px and have no ring. | Bake `focusRingClass` into `SECONDARY_BASE`, `primaryButtonClass` and `toggleButtonClass`; add `focusRingInsetClass` for menu rows; give toggles and `TagChip` a `min-h-8`; add `textButtonClass` (text button + ring); add `.gradient-btn:focus-visible`. Remove the per-call additions. | P1-08, P1U-01, P1U-02, P1U-10, P1U-11, P3U-08, P5U-12, P4U-04, P8U-05, P9U-04, P6U-13 | R2a · fixed (#213); `.gradient-btn:focus-visible` (P9U-04): the hero CTAs (`ctaButtons.tsx`) get `focusRingClass` via `ctaButtonClass`, fixed (#235) | M | med (segment rows get taller) |
| **T3** Text-link styles | `textLinkClass` is retyped (`WorkCard:54`, `ContactCard:31`, `BlogIndex:145`). There are about five inline underlined-link styles, two constants are both named `LINK_CLASS`, `ACTION_LINK` in CertificationGroup is a fourth style, and there are 33 raw `text-link hover:text-link-hover` uses. | Add `inlineLinkClass` (underlined in-prose link) next to `textLinkClass` in `buttonStyles.ts` and import both everywhere. Drop `uppercase` from the WorkCard links. | P3-07, P3-08, P3U-04, P3U-05, P4U-08, P6U-05 (style part), P5U-02 | R2a · fixed (#213) | M | low |
| **T4** External links bypass `SmartLink` | 11 components write `target="_blank"` and `NewTabHint` by hand: ProjectFacts, ProjectArtifact, ArchiveGallery, SourceList, BlogIndex, `blog/[slug]`, CertificationGroup, LearnMoreSection, and the XangaHistory, NowListening and MusicPlayer applets. ProjectArtifact's "View" has no new-tab hint and no context. | `SmartLink` accepts `aria-label`/`title` for icon-only links. Switch all 11. Add the lint rule in P12-13a so it stays fixed. | P5U-01, P6-06, P4U-09, P1-05 (links), P7U-13, P8U-06 | R2a · fixed (#213) | M | low |
| **T5** List-page pieces | Repeated on Links, Projects, Releases and Blog: the "No X match. Clear the filter" block (4× verbatim ✓); `ListFilter` wired with 6 props from `useListFilter`; `ScrollReveal delayMs={Math.min(i,4)*80}`; expand/collapse disabled while filtering (Links, Projects); "URL param with a local override" (`ProjectsPageWrapper:33-54`, `ReleasesPageWrapper:36-45`). | `components/ui/NoMatches.tsx` (`noun`, `onClear`); `ListFilter filter={filter}`; `staggerDelay(i, step?)` in ScrollReveal; `useFilteredExpand(ids, filter)`; `useUrlState<T>(name, {parse, default})` in `lib/useUrlParam.ts`. **A full list-page frame component was rejected** (see the end of this file). | P6-10, P6-11, P6-12, P6-13, P1-09, P5-10 | R2a · fixed (#215) | M | low |
| **T6** Accordion variants and compact empty states | Top-level group accordions have three looks (Learning `LearningPageWrapper:50`, Links `LinksSection:26-27`, Projects `ProjectTheme:60-76`), with counts shown in two formats. Nested item panels copy one class string and drift in title size (CertificationGroup, Education, LearningGoals). `V2MeSection` re-implements `CollapsiblePanel`. In-panel empty states are bare italic `<p>`s (Learning ×2, CertificationGroup, ProjectTheme:99). | Add `CollapsiblePanel variant="section" \| "item"` (one border, title size, count format), plus a `bodyOverflow="visible-when-open"` option so `V2MeSection` becomes a thin wrapper. Add `EmptyState variant="inline"`. | P6U-01, P6U-02, P6-05, P5U-08, P1-04, P1U-13, P6-09, P6U-04, P5U-09 | R2a · fixed (#215) | M | med |
| **T7** Cards, tiles, labels | The brand-avatar link tile is built twice and has drifted (`HubSection:16-31`, `LinksSection:32-46`). There are three list-card frames (Blog glass, Project orange, Links bordered) and two card styles inside one Projects panel. Status and type labels use four patterns (Hub "On this site" at `text-[10px]`, Learning goal pills, Project mono orange, Artifact badge). The mono eyebrow label (`font-mono text-[0.7rem] uppercase tracking-…`) appears about 9 times. There are two `role="progressbar"` bars. Card links have no focus ring. | `components/ui/LinkTile.tsx` (`size` table, `badge` slot, ring); a card-frame class constant; `StatusBadge` (tones) fed by `lib/projectStatus`; an `EYEBROW` constant; `components/ui/ProgressBar.tsx` (`useId`, `fillClassName`). | P6-01, P6U-07, P6U-08, P5U-03, P4U-07, P6U-09, P5U-04, P5U-14, P11-15, P6-04, P7 (ProgressBar id) | R2a | M | med · fixed (#216); Xanga hover colour fixed (#239): titles and quiet links are orange at rest in Xanga on purpose now (`link-title` / `link-muted` tokens), no longer through the substring rule; the two StatusBadge tones still look alike in Xanga (deferred: a design call for the owner, one token line) |
| **T8** Detail-page chrome (blog post, project) | The two detail pages copy each other's hero `<figure>` (three max-heights, and the project hero has two render paths), sidebar cards (heading class 4×, link-list markup), and header (title, lead, gap). Only Projects caps the sticky sidebar height, so the blog sidebar can run off-screen. The project hero repeats `heroAlt` as both alt and caption. | `components/ui/DetailHeader`, `HeroFigure` (caption separate from alt), `SidebarCard` + `RelatedLinkList`, one sticky-sidebar class with `max-h`. | P4-08, P4U-02, P4U-03, P4U-10, P5-09, P5U-07 | R2a | M | med · fixed (#216) |
| **T9** Client-safe models | Types that client components need live in `fs` loaders: blog, projects, projectPages, hub, links, v2me (v2me components import `@/lib/v2me` even though `v2meModel` exists). Every such import is type-only today ✓, so nothing leaks, but the boundary rests on that alone. Project status is defined three ways. | Add `lib/blogModel.ts`, `projectModel.ts` (fold in `projectStatus`, `FIGURE_HOSTS`, `figureHtml`, a single `PROJECT_STATUSES`), `hubModel.ts`/`linkModel.ts` (one `LinkItem`), and point the v2me imports at `v2meModel`. Loaders keep only file reading. Then turn on the lint guard (P12-13b). | P2-06, P2-04, P4-03, P5-06, P5-07, P2-02, P2-03, P2-07, P6-02 | R2b · fixed (#218) | M | low |
| **T10** One Markdown pipeline | `lib/blog.ts:93-98` and `lib/projectPages.ts:176-190` each run remark + sanitize ✓, and they've drifted: blog has no gfm, while projects lacks `rel`/`decoding` and doesn't allow `h1`. There are two escape helpers (`feed.xml/route.ts:7`, `projectPages:130`). | `lib/markdown.ts` `renderMarkdown(md, {extraTags})` with one allowlist plus gfm; one `escapeMarkup` in `lib/format.ts`. Diff `out/blog/**` (blog gains tables and strikethrough). | P2-01, P4-01, P4U-11, P4-11 | R2b · fixed (#218) | M | med |
| **T11** Theme module and Header split | The theme list is written 4 times (`ThemeProvider:5,27`, the inline script at `layout.tsx:101`, `THEME_OPTIONS`); `themeLabel` is a ternary chain; `ThemeModeCard` imports from `Header`; `ThemeProvider` calls `localStorage` directly and its `setTheme` is a no-op before mount. `Header.tsx` (318 lines) holds theme data, icons, `ThemeMenu`, desktop nav and the mobile tray. | `lib/theme.ts` (`THEMES`, `THEME_LABEL`, `isTheme`, storage key; the inline script is built from it); `ThemeProvider` on `useLocalStorageChoice`; split into `components/header/{ThemeMenu,DesktopNav,MobileNav}.tsx`. | P1-01, P1-02, P1-03, P2-11, P3-12 | R2c · fixed (#219) | M | med (first paint) |
| **T12** Header-height offsets | `--site-header-h,69px` and `+4.5rem` are hand-written in `about/page.tsx:66`, `AboutJumpBar:105`, `LearningPageWrapper:45` and `disco.css:23`; `scroll-mt-24` in `ProjectTheme:59` and `SourceList:10` can hide headings under a wrapped header. | Export `HEADER_SCROLL_MT` and `JUMP_BAR_STICKY_TOP` from `scrollOffsets.ts`; declare the 69px fallback once as a CSS custom property. | P1-12, P6-07, P3U-12, P5U-11 | R2a · fixed (#213); `disco.css` fallback deferred: CSS can't import `scrollOffsets.ts`, so one `69px` fallback per language is the floor short of a `:root` declaration that would rewrite every offset class (no behavior gain) | S | low |
| **T13** Reduced motion | No reduced-motion override exists for `.fade-in-up` (every `PageHeader`, `ListFilter`, `EmptyState`), `.typewriter-cursor`, `.gradient-text`, `.float-animation`, `.icon-bounce`, the `.glass-card`/`.gradient-btn` hover lift or `.pulse`. Utilities lack `motion-reduce:`: CollapsiblePanel:72, the Header tray at :274, BackToTop, HubSection:20, CertificationGroup:32, ActivityStrip:134, Header:169, ReadingProgressBar:40, ProgressBar, V2MeSection:52. `BackToTop:20` and `BlogIndex:45` re-query `matchMedia`. | CSS: one `@media (prefers-reduced-motion: reduce)` block in globals (R3a). Components: add `motion-reduce:transition-none`/`transform-none` and export `REDUCED_MOTION_QUERY` (R2c). | P1U-03, P4U-01, P9U-05, P4U-06, P7U-11, P2-12 | R3a (CSS) + R2c (utilities) · fixed (#219) | S | low |
| **T14** Icons in one place | Inline SVGs in `Header:14-63,121-136,177-193`, `BackToTop:39-47`, `ExpandCollapseControls:22-33` and `XangaSidebarRail:5-19`; Header's `LockIcon` clashes by name with `icons.tsx:61`; `brands.tsx:83-89` copies `Stroke`. | Move them to `components/ui/icons.tsx` on `Filled`/`Stroke`; export `Stroke` (with a `strokeWidth` prop). | P1-11, P2-10, P8-07 (icons) | R2c · fixed (#219) | S | low |
| **T15** Site identity via `SITE` | `layout.tsx:23,27,35-46` hardcodes the URL and name 4 times. The hero name is hardcoded on Home and About. `ProfileApplet:12,21` hardcodes the name and photo path (also in `ProfilePhoto:10`). The CSP `img-src` at `layout.tsx:78` copies `FIGURE_HOSTS` by hand ✓. | Use `SITE.url`/`SITE.name`, add `SITE.photo`, and build the CSP from `FIGURE_HOSTS` (imported from the projects model, T9). | P1-13, P5-05, P8-08 | R2c · fixed (#219), and the CSP from `FIGURE_HOSTS` fixed (#220) | S | med (a CSP typo breaks images) |
| **T16** Script helpers in `_shared` (not R2) | The blog and project scripts don't use `scripts/_shared`. They duplicate the image fetch and `EXTENSION_BY_TYPE` (4 copies), root and argv handling, `sha256`/`today` (3), `mainCheckoutRoot` (2), the Chrome launch (3), capture-history read/write (2, in opposite orders), and raw `execFileSync`. | `_shared/download-image.js` gains `fetchImage` and `IMAGE_EXT_BY_TYPE`; new `_shared/archive.js`; reuse `cli`, `fs-json`, `capture.launchBrowser` and `sh`. Runs **after R9 merges**, because the R9 session owns `_shared` now. | P4-05, P4-06, P5-02, P5-04, P11-13 | R9b · fixed (#232), partly (see P5-02) | M | low |

## Per-pillar findings

Rows that a theme absorbs say so in the phase column (for example `R2a·T5`).

### P1 Shared UI and chrome (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P1-01 | `components/Header.tsx:14-116,268-314` | SoC | One file holds theme data, icons, ThemeMenu, desktop nav and mobile tray; a home card imports from it (hypothesis ✓) | Split per T11 | M | low | R2c·T11 · fixed (#219) |
| P1-02 | `ThemeProvider.tsx:5,27`, `layout.tsx:101`, `Header.tsx:65-73` | DRY | Theme list 4×; `themeLabel` ternary | `lib/theme.ts` | S | low | R2c·T11 · fixed (#219) |
| P1-03 | `components/ThemeProvider.tsx:22-41` | Conv | Direct localStorage; no-op `setTheme` before mount | `useLocalStorageChoice` | S | med | R2c·T11 · fixed (#219) |
| P1-04 | `components/v2me/V2MeSection.tsx:25-60` | Reuse | Second copy of CollapsiblePanel | `bodyOverflow` option, thin wrapper | M | med | R2a·T6 · fixed (#215) |
| P1-05 | `components/v2me/LearnMoreSection.tsx:12-23,56-86` | Reuse | Hand-rolled ▼/▶ accordion, fixed id, no ring, hand `<a>` | CollapsiblePanel + SmartLink | S | low | R8a · links fixed (#213); accordion fixed (#227) |
| P1-06 | `components/home/ThemeModeCard.tsx:57-89` | Reuse | Hand-rolled segmented control (see P3-05) | — | — | — | R4 (P3-05) · fixed (#222) |
| P1-07 | `app/page.tsx:67-79`, `app/about/page.tsx:50-59` | Reuse | Hero copied (see P3-09) | — | — | — | R4 (P3-09) · fixed (#222) |
| P1-08 | Header:102,154,296; CollapsiblePanel:57; BackToTop:33; ThemeModeCard:79; V2MeSection:39 | DRY | Focus-ring literal retyped | T2 | S | low | R2a·T2 · fixed (#213) |
| P1-09 | Releases:150, Projects:166, BlogIndex:73, Links:82 | DRY | NoMatches 4× | T5 | S | low | R2a·T5 · fixed (#215) |
| P1-10 | `components/ui/ListFilter.tsx:4` | SoC | ui imports `blog/TagChip` | T1 | S | low | R2a·T1 · fixed (#213) |
| P1-11 | Header, BackToTop, ExpandCollapseControls inline SVGs | DRY | Icons bypass `icons.tsx` | T14 | S | low | R2c·T14 · fixed (#219) |
| P1-12 | about:66, AboutJumpBar:105, LearningPageWrapper:45, disco.css:23 | DRY | `69px` fallback, `+4.5rem` | T12 | S | low | R2a·T12 · fixed (#213) on the TS side; `disco.css:23` fallback deferred (see T12) |
| P1-13 | `app/layout.tsx:23,27,35-46` | Conv | Hardcoded URL and name; OG repeats `pageMetadata` | T15 | S | low | R2c·T15 · fixed (#219) |
| P1-14 | `ui/HeaderPopover.tsx:25`, `buttonStyles.ts:39` | Less | Stale "used by the theme menu" comments (StarControls uses them too) | Update the comments | S | low | R2c · fixed (#219) |
| P1-15 | `Header.tsx:207-212`, `XangaShell.tsx:17,22` | Structure | Nested ternary for the sidebar state, derived twice | Expose `collapsed` from `XangaLayoutContext` | S | low | R8b · fixed (#230) |
| P1U-01 | `ui/buttonStyles.ts:49-52` | UX-a11y | toggleButtonClass: no ring, about 24/20px | T2 | S | med | R2a·T2 · fixed (#213) |
| P1U-02 | `blog/TagChip.tsx:12-16` | UX-a11y | Chip: no ring, about 26px | T2 | S | low | R2a·T2 · fixed (#213) |
| P1U-03 | globals:1355,1600; CollapsiblePanel:72; Header:274; BackToTop:33 | UX-a11y | No reduced motion | T13 | S | low | R3a fixed (#214) (CSS) / R2c·T13 fixed (#219) |
| P1U-04 | `components/BackToTop.tsx:33-37` | UX-a11y | Hidden button stays in the tab order | `inert`/`tabIndex=-1` + `aria-hidden` when hidden | S | low | R2c · fixed (#219) |
| P1U-05 | `ui/HeaderPopover.tsx:62`, `Header.tsx:80-96` | UX-a11y | `role="menu"` without arrow keys; mousedown-only outside close (iOS); Tab out leaves it open | `aria-pressed` group (or roving focus); `pointerdown`; close on `focusout` | M | med | R2c · fixed (#219) |
| P1U-06 | `Header.tsx:269-276` | UX-a11y | Mobile tray ignores Escape and outside taps | Shared `useDismiss` with HeaderPopover | S | low | R2c · fixed (#219) |
| P1U-07 | `components/Footer.tsx:26,35-54` | UX-layout | 20px icon links; no ring on footer links | `h-8 w-8` + `focusRingClass` | S | low | R2c · fixed (#219) |
| P1U-08 | `Header.tsx:231` | UX-a11y | Logo link has no ring | Add `focusRingClass` | S | low | R2c · fixed (#219) |
| P1U-09 | `Header.tsx:285` | UX-a11y | `text-text-secondary/60` divider labels are likely below AA | Plain `text-text-secondary` | S | low | R2c · fixed (#219) |
| P1U-10 | `ListFilter.tsx:69,76,109,198`, `ReleaseCharts.tsx:15-26` | UX-a11y | Fields show only a border change; text buttons have no ring | T2 `textButtonClass` + visible field ring | S | low | R2a·T2 · fixed (#213) |
| P1U-11 | (= P1-08) | | | | | | R2a·T2 · fixed (#213) |
| P1U-12 | (= P1-05) | | | | | | R8a · fixed (#227) |
| P1U-13 | (= P1-04) frame drift (border, `text-xl`) | | | | | | R2a·T6 · fixed (#215) |
| P1U-14 | `components/PageHeader.tsx:44` | UX-layout | Title and actions row doesn't wrap at 375px | `flex-wrap gap-3` | S | med | R2a · fixed (#216) |
| P1U-15 | `PageHeader.tsx:46` vs `ui/SectionHeading.tsx:6` | UX-1 | h1 `font-semibold`, but section h2 is `font-bold` (and card titles come in 3 sizes, P3U-10) | One heading-scale constant; h1 ≥ h2 | S | med | R2a · fixed (#216) |
| P1U-16 | `ExpandCollapseControls.tsx:62,72` | UX-1 | `rounded-lg` beside `rounded-xl` buttons | `rounded-l-xl`/`rounded-r-xl` | S | low | R2a · fixed (#216) |
| P1U-17 | `Header.tsx:163` | UX-a11y | VIP badge shows on hover only | `group-focus-visible:opacity-100` | S | low | R2c · fixed (#219) |
| P1U-18 | `lib/nav.ts:10` vs `Footer.tsx:24` | Less | Comment says the footer shows labels; it doesn't | Fix the comment (or render the groups) | S | low | R2c · fixed (#219) |
| P1U-19 | `components/ui/IconBadge.tsx:11` | UX-1 | `dark` tone uses raw `gray-700/900` | Token (P9U-08) | S | low | deferred: brand near-black is theme-independent on purpose; a token would belong with `lib/brands` (R2a) |

### P2 Libraries (code)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P2-01 | `lib/blog.ts:15-29,93-98`, `lib/projectPages.ts:176-190` ✓ | DRY | Two drifted Markdown pipelines | T10 | M | med | R2b·T10 · fixed (#218) |
| P2-02 | `projectPages.ts:25,235`, `projectStatus.ts:4`, `projects.ts:26` | DRY | Status defined 3 ways; frontmatter cast without validation | T9 `PROJECT_STATUSES` + validate | S | low | R2b·T9 · fixed (#218) |
| P2-03 | `projectPages.ts:85,241` | DRY | Re-declares `TimelineTier`; inline literals | Import it; `isTimelineTier` | S | low | R2b·T9 · fixed (#218) |
| P2-04 | `lib/v2me.ts:5-12` + 5 v2me sections | SoC | Client types come from the fs loader | T9 | S | low | R2b·T9 · fixed (#218) |
| P2-05 | `lib/releases.ts:5` | Less | Dead `export * from './releaseModel'` | Delete | S | low | R2b · fixed (#218) |
| P2-06 | projects.ts:10-48, hub.ts:4-81, links.ts:4, blog.ts:45, projectPages.ts:27-102 | SoC | Client-needed types live in fs modules | T9 | M | low | R2b·T9 · fixed (#218) |
| P2-07 | `hub.ts:4-9` ≡ `links.ts:4-9` | DRY | `HubLink` ≡ `Link` | T9 one `LinkItem` | S | low | R2b·T9 · fixed (#218) |
| P2-08 | `projectPages.ts:104-121,267`, `blog.ts:35-43,125-133` | Reuse | `readManifest` re-implements `readJsonFile`; "list *.md" and the slug guard are written twice | `lib/content.ts` (`listMarkdownSlugs`, `resolveContentFile`) | S | low | R2b · fixed (#218); a corrupt manifest now fails the build instead of showing no archive |
| P2-09 | `app/projects/page.tsx:18-33` | SoC | Route builds the card and the tier fallback itself | `toProjectCard` in the model | S | low | R6 · fixed (#228) |
| P2-10 | `lib/brands.tsx:83-89` | DRY | `SitePageIcon` copies `Stroke` | T14 | S | low | R2c·T14 · fixed (#219) |
| P2-11 | (= P1-03) | | | | | | R2c·T11 · fixed (#219) |
| P2-12 | `BackToTop.tsx:20`, `BlogIndex.tsx:45` | Reuse | Re-query `matchMedia` for reduced motion | `REDUCED_MOTION_QUERY` / `prefersReducedMotion()` | S | low | R2c·T13 · fixed (#219) |
| P2-13 | `lib/projects.ts:56-62`; loaders | Less | Dead legacy-array branch; loaders are async with sync bodies | Delete; pick one convention (sync) | S | low | R2b · fixed (#218) |
| P2-14 | `projectPages.ts:142` vs `ui/icons.tsx:80` | DRY | `NEW_TAB` HTML string duplicates `NewTabHint` | Shared `NEW_TAB_LABEL` | S | low | R2b · fixed (#218) |
| P2-15 | `HubData`, `LearningData`, `EducationCertificate`, `ProjectsData`, `ProjectFigure`, `PROJECT_STATUS_LABEL`, `RELEASE_TIER_ORDER`, `RELEASE_AREA_LABEL`, `StarSetting`, `StarPreset`, `CopyStatus`, `SoundCloudWidget` | Less | Exported but only used in their own file | Un-export (keep `starIntensity` and `DISCO_THRESHOLD`; the spec cites them) | S | low | R2b · fixed (#218); `LearningData` stays exported from `hubModel` (the loader now imports it) |

### P3 Home, About, Contact (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P3-01 | `components/about/AboutJumpBar.tsx:37` ✓ | SoC | Shared jump bar lives in `about/` | T1 | S | low | R2a·T1 · fixed (#213) |
| P3-02 | `app/page.tsx:24-28,185-186`, `about/page.tsx:286-289` | DRY | `OPEN_PAGES` repeats nav `explore`; VIP page names hardcoded | `blurb` on `NavItem`; derive both from `NAV_SECTIONS` | S | low | R4 · fixed (#222) |
| P3-03 | `about/page.tsx:27-36,161-259,286-323`, `aboutContent.tsx:53-66`, `app/page.tsx:165-173`, `WorkCard.tsx:37-44` | DRY | `StackItem` ≈ `EmojiList`; arrow-bullet row 3×; six About lists written out as JSX (hypothesis, partly ✓) | `components/ui/LabeledList` (`marker`, `{label, body}`), fed by ReactNode arrays (about −60–80 lines); arrow `aria-hidden` (P3U-09) | M | low | R4 · fixed (#222) |
| P3-04 | `app/page.tsx:157,180,214`, `ThemeModeCard:22`, `DiscoModeCard:36`, `WorkCard:28` | Reuse | `glass-card … border-l-4` frame 5× | `AccentCard` (`tone`, `wide`) | S | low | R4 · fixed (#222) |
| P3-05 | `components/home/ThemeModeCard.tsx:57-88` | Reuse | Hand-rolled radiogroup with no arrow keys (P3U-07, P1-06) | Build on `SegmentedControl` (add `variant`, icon labels) | M | med (Xanga `.theme-mode-group`) | R4 · fixed (#222) |
| P3-06 | `DiscoModeCard:51-57`, `ThemeModeCard:42-48` | DRY | "Show me" button 2×; no ring, about 20px (P3U-06) | `ShowMeButton` with `textButtonClass` (T2) | S | low | R4 · fixed (#222) |
| P3-07 | WorkCard:54, ContactCard:31, BlogIndex:145 | DRY | `textLinkClass` retyped | T3 | S | low | R2a·T3 · fixed (#213) |
| P3-08 | aboutContent:8, AboutJumpBar:7, WorkCard:40, CertificationGroup:49, LearnMoreSection:60,71,82 | DRY | Inline link style about 6×; two `LINK_CLASS` constants | T3 | S | low | R2a·T3 · fixed (#213) |
| P3-09 | `app/page.tsx:66-110`, `about/page.tsx:50-59` | Reuse | Hero copied; name hardcoded | `ProfileHero` with `SITE.name` (Home only, once About uses PageHeader, P3U-01) | S | low | R4 · fixed (#222) |
| P3-10 | `app/page.tsx:64-113` | Conv | Broken indentation and trailing whitespace | Re-indent by hand | S | low | R4 · fixed (#222) |
| P3-11 | `app/page.tsx:34-41` | SoC | Third `splitTitle` copy | Import from `blogModel` (T9) | S | low | R4 · fixed (#222) |
| P3-12 | `ThemeModeCard.tsx:5` | SoC | Imports theme data from Header | T11 | S | low | R2c·T11 · fixed (#219) |
| P3-13 | `components/RoleTypewriter.tsx:10-16` | SoC | Roles list in the component | Leave it | — | — | deferred: bio copy stays in code |
| P3U-01 | `app/about/page.tsx:50-58` | UX-nav | About has no PageHeader; its first screen looks like Home | `<PageHeader title="ABOUT">` with an intro per the rubric | M | med (sticky photo and jump-bar offsets) | R4 · fixed (#222) |
| P3U-02 | `AboutJumpBar.tsx:7,105-124` | UX-layout | about 20px links; label hidden on phones | `py-2` in `ui/JumpBar` (T1) | S | med | R2a·T1 · fixed (#213) |
| P3U-03 | `app/page.tsx:95,195`, `about/page.tsx:335,354` | UX-1 | "Request VIP Access", "Contact Me" (Title Case, and a different word from "Get in touch") | "Request VIP access", "Get in touch" | S | low | R4 · fixed (#222) |
| P3U-04 | (= P3-07, plus WorkCard `uppercase`) | | | | | | R2a·T3 · fixed (#213) |
| P3U-05 | (= P3-08) | | | | | | R2a·T3 · fixed (#213) |
| P3U-06 | (= P3-06) | | | | | | R4 · fixed (#222) |
| P3U-07 | (= P3-05) | | | | | | R4 · fixed (#222) |
| P3U-08 | `CopyEmailButton.tsx:19` | UX-a11y | No ring | T2 (ring in the base) | S | low | R2a·T2 · fixed (#213) |
| P3U-09 | `app/page.tsx:166` | UX-a11y | "→" bullet is read aloud | P3-03 `LabeledList` | S | low | R4 · fixed (#222) |
| P3U-10 | WorkCard:29, IconHeading default, ContactCard:26 | UX-1 | Card titles in 3 sizes; Contact h2 is the size of the h1 | One IconHeading size; heading scale (P1U-15) | S | med | R4 · fixed (#222) |
| P3U-11 ✓ | `about/page.tsx:71,123` | Less | `prose prose-lg` does nothing (typography plugin not installed) | Remove | S | low | R4 · fixed (#222) |
| P3U-12 | `about/page.tsx:66` | DRY | Sticky top calc | T12 | S | low | R2a·T12 · fixed (#213) |
| P3U-13 | `app/page.tsx:66-69` | Reuse | RoleTypewriter line hand-built | P3-09 | S | low | R4 · fixed (#222) |
| P3U-14 | `about/page.tsx:39-44` | UX-1 | Title Case jump labels | Sentence case | S | low | R4 · fixed (#222) |

### P4 Blog (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P4-01 | (= P2-01) | | blog has no gfm | | | | R2b·T10 · fixed (#218) |
| P4-02 | `lib/blog.ts:72`, `app/page.tsx:34`, `sync-medium-content.js:172,409,445,584` | DRY | 3 `splitTitle`s; title join 3× in the script | One in `blogModel`; the script cites it | S | low | R5 · fixed (#223) |
| P4-03 | `lib/blog.ts:45-91,153-171` | SoC | Model and helpers sit with the fs loader (hypothesis ✓; imports are type-only) | T9 `blogModel.ts` | S | low | R2b·T9 · fixed (#218) |
| P4-04 | `components/blog/TagChip.tsx` ✓ | SoC | Shared chip in a feature folder | T1 | S | low | R2a·T1 · fixed (#213) |
| P4-05 | `sync-medium-content.js:339-362` (+ projects ×3) | DRY | Image fetch and extension table duplicated | T16 | M | low | R9b·T16 · fixed (#232) |
| P4-06 | `sync-medium-content.js:43,518-527` | Reuse | Re-derives root, hand-writes JSON | `_shared/fs-json` | S | low | R9b·T16 · fixed (#232) |
| P4-07 | `lib/blog.ts:85`, `sync-medium-content.js:62` | DRY | `WORDS_PER_MINUTE = 225` 2× | One constant (the script writes `readingTimeMinutes`, or both read a JSON constant) | S | low | R5 · fixed (#223) |
| P4-08 | `blog/[slug]:135-146,156-211` vs `projects/[slug]:109-121,137-172` | Reuse | Hero, sidebar cards and metadata scaffolding copied | T8 | M | med | R2a·T8 · fixed (#216) |
| P4-09 | `app/blog/page.tsx:22-34`, `BlogIndex.tsx:16-29` | DRY | BlogCard fields listed twice | `toBlogCard` in the model | S | low | R5 · fixed (#223) |
| P4-10 ✓ | `lib/blog.ts:100-101,111` | Bug | Ellipsis always added; date falls back to today | Ellipsis only when cut; a missing date is a content error | S | low | R5 · fixed (#223) |
| P4-11 | `feed.xml/route.ts:7`, `projectPages.ts:130` | DRY | Two escape helpers | T10 | S | low | R2b·T10 · fixed (#218) |
| P4-12 | `sync-medium-content.js:66-87` | SoC | `TOPICS`/`RELEVANCE_KEYWORDS` config in code | Move to `data/` | S | low | deferred: low value |
| P4U-01 | (T13 `.fade-in-up`) | | | | | | R3a·T13 fixed (#214) |
| P4U-02 | `blog/[slug]/page.tsx:156` | UX-layout | Sticky aside has no `max-h` | T8 | S | low | R2a·T8 · fixed (#216) |
| P4U-03 | blog:88-129 vs projects:90-98 | UX-1 | Detail headers drift | T8 `DetailHeader` | M | med | R2a·T8 · fixed (#216) |
| P4U-04 | (TagChip about 26px) | | | | | | R2a·T2 · fixed (#213) |
| P4U-05 | `ShareButton` in `blog/` | SoC | | T1 | S | low | R2a·T1 · fixed (#213) |
| P4U-06 | `components/blog/ReadingProgressBar.tsx:40` | UX-a11y | No `motion-reduce`; covers the header edge; measures the whole document, including the footer | `motion-reduce:transition-none`; fix the comment or measure `<article>` | S | low | R5 · fixed (#223) |
| P4U-07 | BlogIndex:83, ProjectTheme:22, LinksSection:36 | UX-1 | Three list-card frames | T7 | M | med | R2a·T7 · fixed (#216) |
| P4U-08 | (= P3-07) | | | | | | R2a·T3 · fixed (#213) |
| P4U-09 | `blog/[slug]:116-126,177-186`, `BlogIndex:109-118` | UX-1 | Hand-built Medium links | T4 | S | low | R2a·T4 · fixed (#213) |
| P4U-10 | (= P4-08 sidebar heading 4×) | | | | | | R2a·T8 · fixed (#216) |
| P4U-11 | (= P2-01 gfm) | | | | | | R2b·T10 · fixed (#218) |

### P5 Projects (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P5-01 | `ProjectTheme.tsx:18-49` vs `ProjectTimeline.tsx:143-193` | DRY | Same project card twice (Card / MajorItem + Thumbnail) | `ProjectPageCard` (`layout`) + `ProjectThumbnail` | M | med | R6 · fixed (#228) |
| P5-02 | archive-sources:56-80,612-621; ds-repos:75-95,263-274,335-340,474-477; archive-project-assets:51-90 | DRY | Project scripts don't use `_shared`; 2–3 copies of every helper; index order disagrees (hypothesis ✓) | T16 `_shared/archive.js` | M | low | R9b·T16 · fixed (#232) for the page list, `sha256`/`today`/`mainCheckoutRoot`, image fetch and git calls; deferred: the three Chrome launches (each has its own fallback and lifetime) and the capture-history read/write (lives in `archive/`, can't be exercised offline) |
| P5-03 ✓ | `scripts/projects/heroes.js:47-66` | Bug | `period()` lacks the Jan→Dec rule; `STATUS` copies the labels | Port the rule exactly and add a parity check in `check-pages` (scripts can't import TS) | S | low | R9b · fixed (#232) |
| P5-04 | 5 project scripts + `projectPages.ts:104` | DRY | "List `content/projects/*.md`" 6×, case-sensitivity differs; `loadThemes` 2× | `scripts/projects/_pages.js` | S | low | R9b·T16 · fixed (#232) |
| P5-05 ✓ | `app/layout.tsx:78` vs `projectPages.ts:41` | DRY | CSP hosts copied | T15 | S | med | R2c·T15 · fixed (R2c follow-up) |
| P5-06 | `projectPages.ts:1-102,130-166`, `projects.ts` | SoC | Model inside the loader (hypothesis ✓) | T9 `projectModel.ts` | M | low | R2b·T9 · fixed (#218) |
| P5-07 | (= P2-02) | | | | | | R2b·T9 · fixed (#218) |
| P5-08 | `app/projects/[slug]/page.tsx:105-123` | Structure | Hero has two render paths | `HeroFigure` (T8); one normalized hero object | M | med | R6 · fixed (#228) |
| P5-09 | `projects/[slug]:137-172,148` | DRY | Sidebar navs copied; `formatPeriod` called twice | T8 `RelatedLinkList`; `period` on related items | S | low | R2a·T8 · fixed (#216) |
| P5-10 | ProjectsPageWrapper:33-54, ReleasesPageWrapper:36-45 | DRY | URL-state hook written 3× | T5 `useUrlState` | S | low | R2a·T5 · fixed (#215) |
| P5-11 | `ProjectTimeline.tsx:112,118,255` | Structure | Magic numbers | `MIN_BAR_PX`, `LANE_GAP_PX`, `AXIS_X`, `TICK_OVERLAP` | S | low | R6 · fixed (#228) |
| P5-12 | `ProjectTimeline.tsx:7` | SoC | Imports AboutJumpBar | T1 | S | low | R2a·T1 · fixed (#213) |
| P5-13 | `ProjectTimeline.tsx:212` | Structure | Shows status only if `active` (inline rule) | `isOngoing(status)` in the model | S | low | R6 · fixed (#228) |
| P5-14 ✓ | `lib/relatedProjects.ts:87,95` | Less | Cache keyed on array identity never hits | Drop it, or memoize `getProjectPages` | S | low | R6 · fixed (#228) |
| P5U-01 | `ProjectArtifact.tsx:58-66` | UX-a11y | "View" has no new-tab hint and no context | T4 + sr-only title | S | low | R2a·T4 · fixed (#213) |
| P5U-02 | `ProjectArtifact.tsx:54,63` | UX-1 | `text-accent underline` links | T3 `textLinkClass` + `ArrowRightIcon` | S | low | R2a·T3 · fixed (#213) |
| P5U-03 | ProjectTheme:22 vs ProjectArtifact:36 | UX-1 | Two card styles in one panel | T7 | M | med | R2a·T7 · fixed (#216) |
| P5U-04 | ProjectTheme:38, ProjectTimeline:176,212, ProjectArtifact:37-40, `[slug]:58` | UX-1 | Four status-label patterns | T7 `StatusBadge` | M | low | R2a·T7 · fixed (#216) |
| P5U-05 | `ProjectFacts.tsx:28-32`, `[slug]:91-92` | UX-nav | Stack is plain text, though it's what `/projects/` filters by; the theme isn't a link | `TagChip href="/projects/?topic=…"`; link the theme | S | low | R6 · fixed (#228) |
| P5U-06 | `SourceList.tsx`, `globals.css:1166-1206` | UX-1 | `.source-btn` is a third button family; no focus style | Rebuild on `secondaryButtonSmClass`, delete `.source-btn*` (P9-08) | M | med | R6 · fixed (#228) |
| P5U-07 | `[slug]:105-122` | UX-a11y | Three hero heights; alt repeated as caption | T8 `HeroFigure` | M | low | R2a·T8 · fixed (#216); separate `heroCaption` field deferred (content) |
| P5U-08 | (accordion preset) | | | | | | R2a·T6 · fixed (#215) |
| P5U-09 | `ProjectTheme.tsx:99` | UX-1 | Italic empty state | T6 | S | low | R2a·T6 · fixed (#215) |
| P5U-10 | `SourceList:10`, `ArchiveGallery:11`, `ProjectFacts:30`, `[slug]:139,159` | UX-1 | Section headings mismatch; sidebar labels are h2 | One detail-section heading; sidebar labels become non-heading or h3 | S | low | R6 · fixed (#228): one `DetailSection` heading, Stack label not a heading; deferred: sidebar `TitledCard` labels stay h2 (shared with blog and Hub, aside follows the body; R10 / owner call) |
| P5U-11 | ProjectTheme:59, SourceList:10 | UX-layout | `scroll-mt-24` | T12 | S | low | R2a·T12 · fixed (#213) |
| P5U-12 | ProjectsPageWrapper:152-159 | UX-layout | Toggle about 26px | T2 | S | med | R2a·T2 · fixed (#213) |
| P5U-13 | `[slug]/page.tsx:173-180` | UX-1 | Sources link isn't `text-link`; ↓ is read aloud | `textLinkClass`; `aria-hidden` | S | low | R6 · fixed (#228) |
| P5U-14 | ProjectTheme:38, ProjectTimeline:176,288, `.source-publisher` | UX-1 | `text-[0.7rem]` eyebrow | T7 `EYEBROW` | S | low | R2a·T7 · fixed (#216) |
| P5U-15 | (= P5-12) | | | | | | R2a·T1 · fixed (#213) |

### P6 Hub, Links, Learning (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P6-01 | `HubSection.tsx:16-31`, `LinksSection.tsx:32-46` | Reuse | Link tile built twice | T7 `LinkTile` | S | med | R2a·T7 · fixed (#216) |
| P6-02 | `hub.ts:4-9`, `links.ts:4-9`, `LinksPageWrapper.tsx:15-19`, `app/links/page.tsx:15` | DRY | Link type 2×; section type in a component; reshape in the route | T9 + `getLinkSections()` | S | low | R2b·T9 · fixed (#218) |
| P6-03 | `lib/hub.ts:15`, `data/hub/hub.json:72` | Less | `section.type` unused | Delete the field and the JSON key | S | low | R7 · fixed (#225) |
| P6-04 | `LearningGoals.tsx:19-33` vs `v2me/ProgressBar.tsx:17-29` | Reuse | Two progress bars | T7 `ui/ProgressBar` | S | low | R2a·T7 · fixed (#216) |
| P6-05 | Education:32-34, CertificationGroup:81-83, LearningGoals:73 | DRY | Nested-panel classes repeated | T6 `variant="item"` | S | low | R2a·T6 · fixed (#215) |
| P6-06 | `CertificationGroup.tsx:42,62,67` | Reuse | Hand `<a target=_blank>` 3× | T4 | S | low | R2a·T4 · fixed (#213) |
| P6-07 | `LearningPageWrapper.tsx:45` | Structure | Scroll-margin calc inline | T12 | S | low | R2a·T12 · fixed (#213) |
| P6-08 | `LearningPageWrapper.tsx:86-92,113-127` | SoC | Counts and goal year computed in the view | `summarizeLearning()` in `hubModel` | S | low | R7 · fixed (#225) |
| P6-09 | LearningPageWrapper:175,191, CertificationGroup:108 | Reuse | Inline empty `<p>` | T6 `EmptyState variant="inline"` | S | low | R2a·T6 · fixed (#215) |
| P6-10 | Links, Projects, Releases, Blog ✓ | DRY | NoMatches | T5 | S | low | R2a·T5 · fixed (#215) |
| P6-11 | same | DRY | 6-prop ListFilter wiring | T5 | S | low | R2a·T5 · fixed (#215) |
| P6-12 | `HubSection:24`, `LinksSection:89`, `BlogIndex:82` | Structure | Stagger magic numbers | T5 `staggerDelay` | S | low | R2a·T5 · fixed (#215) |
| P6-13 | Links:51-58,93; Projects:121-128,181 | DRY | Filter-disabled expand/collapse | T5 `useFilteredExpand` | S | low | R2a·T5 · fixed (#215) |
| P6U-01 | (accordion looks) | | | | | | R2a·T6 · fixed (#215) |
| P6U-02 | (item title drift) | | | | | | R2a·T6 · fixed (#215) |
| P6U-03 | `LearningPageWrapper.tsx:116-127,138,158,181` | UX-1 | Jump labels ≠ panel titles; page title "LEARNING & CERTIFICATIONS" vs nav "Learning"; Title Case | Same words in jump bar and panels; match the nav label; sentence case | S | low | R7 · fixed (#225) |
| P6U-04 | (= P6-09) | | | | | | R2a·T6 · fixed (#215) |
| P6U-05 | `CertificationGroup.tsx:42,49,62-70` | UX-1 | Hand links; `ACTION_LINK` is a 4th link style | T4 + T3 | S | low | R2a·T4 · fixed (#213) |
| P6U-06 | `CertificationGroup.tsx:60-71` + `CollapsiblePanel.tsx:68` | UX-layout | Actions squeeze the title at 375px; about 20px links | Below `sm`, actions wrap under the title (a CollapsiblePanel option); `py-1` | M | med | R7 · fixed (#225) |
| P6U-07 | (= P6-01, drift) | | | | | | R2a·T7 · fixed (#216) |
| P6U-08 | HubSection:18, LinksSection:36, ProjectTheme:22 | UX-a11y | Card links have no ring | T7 | S | low | R2a·T7 · fixed (#216) |
| P6U-09 | HubSection:25, LearningGoals:4-16, ProjectTheme:38 | UX-1 | Three pill styles; `text-[10px]` | T7 `StatusBadge` | M | low | R2a·T7 · fixed (#216) |
| P6U-10 | `HubSection.tsx:10` | UX-1 | Tiny grey "eyebrow" h2 | Use `SectionHeading` (small size), or document the card-eyebrow pattern | S | low | R7 · fixed (#225): R2a already moved Hub groups to `TitledCard`, which documents the card-eyebrow pattern |
| P6U-11 | `LearningPageWrapper.tsx:52` | UX-layout | Section expand/collapse appears only when the section is open (reflow) | Always render; `disabled` + reason | S | low | R7 · fixed (#225) |
| P6U-12 | `CertificationGroup.tsx:22` | UX-a11y | `scale-[0.8]` makes the ring overshoot the tile | Size the tile with gap or padding | S | low | R7 · fixed (#225) |
| P6U-13 | `ListFilter.tsx:76,198` | UX-layout | Clear / "+N more" about 20–24px | T2 | S | low | R2a·T2 · fixed (#213) |
| P6U-14 | `LearningPageWrapper.tsx:116` | UX-layout | Own jump nav, tiny links | T1 `JumpBar` | S | low | R2a·T1 · fixed (#213) |

### P7 V2ME (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P7-01 | `VisionSection.tsx:27-171` vs `SortableMarkdownListSection.tsx:86-267` | DRY | Item card (edit, preview, collapse) copied, about 100 lines | `MarkdownItemCard` with a `leading` slot | M | med | R8a · fixed (#227) |
| P7-02 | SortableMarkdownListSection:289-330,375-397, VisionSection:31-57 | DRY | Token handling 2×; hand-rolled expand set | `useExpandCollapseTokens` + `useExpandedSet` (keeps the AGENTS.md token rule) | S | low | R8a · fixed (#227) |
| P7-03 | Values/Methods/Obstacles/MeasuresSection.tsx, `V2MePageWrapper.tsx:181-212` | Less | Four config-only wrappers | `LIST_SECTIONS` table; delete the 4 files; update the AGENTS.md V2ME bullet | S | low | R8a · fixed (#227) |
| P7-04 | `DownloadUploadControls.tsx:19,29` | Reuse | Rebuilt secondary button with `rounded-sm` (P7U-07) | `secondaryButtonSmClass` | S | low | R8a · fixed (#227) |
| P7-05 | SortableMarkdownListSection:165,173, VisionSection:90,97 | DRY | Field classes 4× | Gone after P7-01; else `fieldClass` | S | low | R8a · fixed (#227) |
| P7-06 | `V2MePageWrapper.tsx:31-35,71-110` | SoC | Download/upload logic and `progressOf` inside the view | `lib/v2meFile.ts`; `progressOf` → `v2meModel` | S | low | R8a · fixed (#227) |
| P7-07 | `lib/v2meModel.ts:6-36`, `SortableMarkdownListSection.tsx:27-32` | DRY | Item shape declared 4× | `V2MeItem`, `V2MeTrackedItem` | S | low | R8a · fixed (#227) |
| P7-08 | `v2meModel.ts:48,51`, `v2me.ts:17-21` | Structure | `'vision-1'`/`'Vision'` 3× | `DEFAULT_VISION` | S | low | R8a · fixed (#227) |
| P7-09 | `SortableMarkdownListSection.tsx:371-380` | Bug | `removeItem` leaks `editingItems` | Clean up on remove | S | low | R8a · fixed (#227) |
| P7-10 | `SortableMarkdownListSection.tsx:181,210,248` | Structure | Flag branch; raw `text-red-500` | Compute once; danger token (P9U-08) | S | low | R8a · fixed (#227) |
| P7U-01 | SortableMarkdownListSection:154-267, VisionSection:80-170 | UX-a11y | Focus is lost when buttons swap; new items don't focus their input; marker sits after the label; the heading exists only when expanded | Items as `CollapsiblePanel` h3 (with P7-01); manage focus on edit, apply and cancel | M | med | R8a · fixed (#227) |
| P7U-02 | SortableMarkdownListSection:225, VisionSection:130 | UX-a11y | `prose prose-sm` does nothing; lists lose bullets; a user `#` renders an `<h1>` | Compact markdown class; ReactMarkdown `components` map headings to h4 | S | low | R8a · fixed (#227) |
| P7U-03 | `SortableMarkdownListSection.tsx:140` | UX-layout | Drag handle has no `touch-none` | Add `touch-none` (+ activation constraint) | S | low | R8a · fixed (#227) |
| P7U-04 | `SortableMarkdownListSection.tsx:404` | UX-a11y | dnd announcements use raw ids | Title-based `announcements` | S | low | R8a · fixed (#227) |
| P7U-05 | SortableMarkdownListSection:135-239, VisionSection:100-141, V2MePageWrapper:157 | UX-layout | Targets 16–26px | `h-8 min-w-8`, `secondaryButtonSmClass` | S | low | R8a · fixed (#227) |
| P7U-06 | same + `DownloadUploadControls.tsx` | UX-a11y | No ring on any item control | `focusRingClass` (most comes with T2) | S | low | R8a · fixed (#227) |
| P7U-07 | (= P7-04) | | | | | | R8a · fixed (#227) |
| P7U-08 | `SortableMarkdownListSection.tsx:176-203` | UX-a11y | "Remove" name lacks the item; raw red (3.76:1); missing `type="button"` | sr-only item title; danger token; `type="button"` | S | low | R8a · fixed (#227) |
| P7U-09 | `SortableMarkdownListSection.tsx:146-152` | UX-1 | Checkbox classes need the forms plugin (not installed) | `accent-accent` + ring | S | low | R8a · fixed (#227) |
| P7U-10 | `SortableMarkdownListSection.tsx:393,406` | UX-1 | Empty list shows no message; "+ Add Value" in Title Case | One-line empty text; "Add a value" | S | low | R8a · fixed (#227) |
| P7U-11 | ProgressBar:26, V2MeSection:52 | UX-a11y | No `motion-reduce` | T13 | S | low | R2c·T13 · fixed (#219) |
| P7U-12 | `V2MePageWrapper.tsx:163-168` | UX-1 | Status message never clears | Clear on the next save or after a timeout | S | low | R8a · fixed (#227) |
| P7U-13 | `LearnMoreSection.tsx:56-86` | UX-1 | Hand links | T4 | S | low | R2a·T4 · fixed (#213) |

### P8 Site modes: Xanga and Disco/star field (code + UX)

New pillar scope: the star field and Disco shipped after the plan was written (#199, #207). This pillar also served as the "independent pass over `components/starfield/`" from closeout item #3.

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P8-01 ✓ | `app/dj-stand.css:298-305` | Bug | Reduced motion hides the whole DJ stand (see "Fix first") | Selector list → `animation: none`; keep `display: none` on `.dj-hint:empty` only | S | low (fixes a high-impact bug) | R8b · fixed (#211) |
| P8-02 | ChicagoWeather:30-71, NowListening:113-198, HitCounter:40-64 | DRY | Fetch-on-mount 3×; only HitCounter aborts | `lib/useFetched.ts` | M | med | R8b · fixed (#230) |
| P8-03 | `NowListeningApplet.tsx:23-198` | SoC | JSONP, sanitizing, parsing, `SHOWS` data and view in one 245-line file; `as any`; useless `useMemo` | `lib/podcasts.ts`; shows → `data/` | M | med | R8b · fixed (#230) |
| P8-04 | `NowListeningApplet.tsx:75-80,215,240` | Conv | `toLocaleDateString` follows the visitor's locale | `formatTimestamp` in `lib/dates.ts` | S | low | R8b · fixed (#230) |
| P8-05 | `MusicPlayerApplet.tsx:8,27`, `DjStand.tsx:17` | DRY | `PLAYER_HEIGHT = 120` 2× | `SOUNDCLOUD_PLAYER_HEIGHT` default in SoundCloudPlayer | S | low | R8b · fixed (#230) |
| P8-06 | `XangaLayoutContext.tsx:33-46` | Less | `useXangaLayout` unused; blank lines | Delete | S | low | R8b · fixed (#230) |
| P8-07 ✓ | `components/xanga/applets/NavigationApplet.tsx` | Less | Not registered: dead code (also hardcoded routes, inline SVGs) | Delete | S | low | R8b · fixed (#230) |
| P8-08 | `ProfileApplet.tsx:12,21`, `ProfilePhoto.tsx:10` | Conv | Name and photo hardcoded | T15 | S | low | R2c·T15 · fixed (#219) |
| P8-09 | Profile:28,37,46, NowListening:219,239, HitCounter:73 | DRY | Applet label and note classes 3× each | `appletStyles.ts` (rename `linkStyles.ts`) | S | low | R8b · fixed (#230) |
| P8-10 | `ChicagoWeatherApplet.tsx:14-27,38-55,73-89` | Structure | If-chain codes, wrapper repeated, inline location, `as any` | `WEATHER_CODES` table, `LOCATION`, typed response | S | low | R8b · fixed (#230) |
| P8-11 | `registry.tsx:15,19-24`, `XangaSidebar.tsx:9` | Less | `enabled` is always true | Remove the field and the filter | S | low | R8b · fixed (#230) |
| P8-12 | `DiscoBall.tsx:59-66`, `DjStand.tsx:166-169,198-200` | DRY | Presence + reduced motion + `animationEnd` 2× | `useExitPresence` in `lib/usePresence.ts` | S | low | R8b · fixed (#230) |
| P8-13 | `useDiscoPlacement.ts:21`, `disco.css:57` | DRY | `CONTENT_HALF = 568` copied from CSS | `--content-half` CSS variable, read via `px()` | S | low | R8b · fixed (#230) |
| P8-14 | `useDiscoPlacement.ts:157` | Bug | `fonts.ready` can call `place()` after cleanup | `live` flag | S | low | R8b · fixed (#230) |
| P8-15 | `PartyLights.tsx:97-102,126`, `Aliens.tsx:137-151` | Structure | Inline random ranges | Named ranges + `starfield/random.ts` | S | low | R8b · fixed (#230) |
| P8-16 | `Aliens.tsx:51-75` | DRY | `Leg` repeats `Limb` | Shared `LimbStroke` | S | low | R8b · fixed (#230) |
| P8-17 | `DjStand.tsx:40,112` | Less | Stale VuMeter comment; ternary color | Move the comment; `Record` table | S | low | R8b · fixed (#230) |
| P8-18 | `StarField.tsx:4`, `build-star-layers.js:63` | DRY | Total-star formula 2× | Generator `--check` asserts it, or writes the count | S | low | R8b · fixed (#230) |
| P8-19 | `lib/playlists.ts:31` | Structure | `'#ff6b00'` literal | `SOUNDCLOUD_ACCENT` with a note | S | low | R8b · fixed (#230) |
| P8-20 | `dj-stand.css` (4×) | Less | `var(--accent-orange, #fc7d0b)` fallbacks are redundant | Drop the fallbacks | S | low | R8b · fixed (#230) |
| P8U-02 | `XangaSidebarRail.tsx:46-72`, `globals.css:252` | UX-layout | 22px rail buttons (touch tablets at `lg`) | `--xanga-rail-w` about 32px | S | low | R8b · fixed (#230) |
| P8U-03 | `DjStand.tsx:122`, `dj-stand.css:185-192` | UX-layout | Lights buttons 28px | 32px; recheck phone stand height (closeout #4) | S | low | R8b · fixed (#230) |
| P8U-04 | `MusicPlayerApplet.tsx:22-23`, `globals.css:335-348` | UX-1 | Vibe Tunes picker 28px with no ring; the DJ stand's is 32px with a ring | Bake size and ring into `TrackPicker` | S | low | R8b · fixed (#230) |
| P8U-05 | `ResetStarsButton.tsx:12` | UX-a11y | `stand` variant has no ring | T2 | S | low | R2a·T2 · fixed (#213) |
| P8U-06 | XangaHistory:24-31, NowListening:229, MusicPlayer:34 | UX-a11y | Hand new-tab links | T4 | S | low | R2a·T4 · fixed (#213) |
| P8U-07 | ChicagoWeather:77, NowListening:203,223 | UX-1 | Raw developer errors shown | Plain message per applet; details to the console | S | low | R8b · fixed (#230) |
| P8U-08 | `StarControls.tsx:80-105` | UX-nav | Nothing says that past 80% it's Disco and it plays music | One-line note under the sliders | S | low | R8b · fixed (#230) |
| P8U-09 | `HitCounterApplet.tsx:69-71` | UX-a11y | Dashes are read aloud; no label | `aria-label`; digits `aria-hidden` | S | low | R8b · fixed (#230) |

### P9 Styling and theme tokens (code + UX)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P9-01 | `app/globals.css:222-772` | Structure | Xanga is a 550-line substring-keyed override layer: 103 selectors, 49 `[class*=]`, 100 `!important`, and rules that undo each other (604-611/626-634, 514-551, 735-751 vs 335-348). Fragile selectors key on DOM shape and copy (P9U-06). | **Step 1 (R3a):** cut and paste into `app/xanga.css`. **Step 2 (R3b):** card and control tokens (`--card-border`, `--card-pad`, `--control-border-w`) plus hook classes or data attributes on shared components; Xanga then only sets variables. | L | high | R3a (move) fixed (#214) / R3b (tokenize) fixed (#239) |
| P9-02 ✓ | `globals.css:1566-1568` vs `:136` | DRY | Dark `.text-text-secondary !important #a8b4c4` fights the token `#a3acb9`, so dark mode has two greys | Set the token to `#a8b4c4`; delete the override and its escape hatch | S | low | fixed (#214) |
| P9-03 ✓ | `.pulse`+`@keyframes pulse` 1493-1504, `.glow-blue` 1483-1490, `.prose-readable` 1547-1554, `.section-spacing(-sm)` 1557-1563, `.section-highlight` 1585-1597, `.fade-in-up-delay-3/-4` 1368-1374, `--tableau-*` 117-123,157-162 | Less | About 77 dead lines (0 references in app, components, lib, content or scripts) | Delete | S | low | fixed (#214) |
| P9-04 | `globals.css:457-469` vs `570-583` | DRY | Nav hover rule 2× | One theme-agnostic rule | S | low | fixed (#214) |
| P9-05 | `globals.css:562-569` vs `1576-1583` | DRY | Contrast escape hatch 2× | One `:is()` rule (or none after P9-02) | S | low | fixed (#214) |
| P9-06 | `globals.css:327,330,503,508,627,…,675,690,504` | DRY | Xanga hairline rgba 9×, `#121a2c` 2× | `--xanga-hairline(-hover)`, `--xanga-hover-bg` | S | low | fixed (#214) |
| P9-07 | `globals.css:1400-1431` | DRY | `.glass-card` written 3× per state; `--btn-primary-shadow-rgb` | Card tokens per theme; `color-mix()` | M | med | fixed (#214) |
| P9-08 | `globals.css:1166-1206` | Reuse | `.source-btn*` | Deleted by P5U-06 | M | med | R6 · fixed (#228) |
| P9-09 | `globals.css:1116-1164,1208-1315` | SoC | Single-consumer component CSS (`.blog-dek`, `.blog-outline*`, `.post-nav-*`, `.blog-card-thumb`) | Tailwind in the component (about 190 CSS lines → about 15 TSX); move Markdown and `figureHtml` CSS (`.blog-content`, `.project-figure*`, `.is-missing`, about 320 lines) to `app/prose.css` | M | med | R3a (prose move) fixed (#214) / R5 (blog classes) fixed (#223) |
| P9-10 | `globals.css:1217-1248` | Less | `.blog-outline` always comes with `-compact` | Merge | S | low | R5 · fixed (#223) |
| P9-11 | `globals.css:793/919`, `902/974` | DRY | `.blog-content` and `blockquote` declared twice; the second overrides the first | Merge each pair | S | low | fixed (#214) |
| P9-12 | `globals.css:866,885,932,998,1076,1134,1232,1267` | DRY | Mono stack written out 7× | `var(--font-mono)` | S | low | fixed (#214) |
| P9-13 | `globals.css:435-441` | Less | Redundant hover rule | Delete | S | low | fixed (#214) |
| P9U-02 ✓ | `globals.css:89` (light `--accent-orange #fc7d0b`) | UX-a11y | Orange as text is about 2.6:1 (pressed toggle 2.26:1, active chip, `.post-nav-label`, ActivityStrip, light `--link-hover`) | `--accent-orange-text` (light about `#b04800`); text uses it, fills keep `accent-orange` | M | med | fixed (#214): token and CSS uses; component text call sites listed in #214 for R2a–R8 |
| P9U-03 | `globals.css:138` (dark `--accent-hover`) | UX-a11y | 3.5:1 used as text (ProjectArtifact:24,54,63, VisionSection:110) | Use `link-hover` for text | S | low | fixed (#214): dark `--accent-hover` lightened to #a3cce9 |
| P9U-06 | (fragile Xanga selectors) | | | | | | fixed (#239): `theme-*` hook classes, `site-header`, `page-box` and token re-pointing replace the substring, DOM-shape and copy-keyed (`aria-label`) selectors |
| P9U-07 | `globals.css:165-200` | UX-1 | Xanga block doesn't declare `--accent-orange(-hover)`, so it inherits light values (3.5–3.8:1) | Declare every token in every theme | S | low | fixed (#214) |
| P9U-08 | `IconBadge:11`, `SortableMarkdownListSection:181`, `app/page.tsx:134`, applets `bg-black`/`#39ff14`, `globals.css:62` | UX-1 | Raw colours; no danger token; bare `border` defaults to `gray-200` | `--danger`, `--border-muted`, default border `var(--border)` | M | low | fixed (#214): `--danger` token, default border `var(--border)`; deferred: call sites are components (R2a/R8), `--border-muted` has no user yet |

### P10 Badge and asset pipelines (code): **R9 (in progress, owned by the R9 session)**

Hand-over note for that session: `side-session-notes/…/R1-P10-findings-for-R9.md`.

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P10-01 ✓ | `credly-badge/organize-badges.js:221-317` | Bug | Running it would damage `learning.json` (wrong group ids; whole-group replace wipes curated data); 4 copy-pasted blocks | `GROUPS` table aligned with the learning.json ids; merge the way Accredible does | M | high | R9 · deferred: refactored with byte-identical output in #209; deleting the three stale organize scripts is an owner decision (listed in the R10 PR) |
| P10-02 | `credly-badge/process-manual-badges.js:9,36-52`, `browser-extract-badges.js:137` | Less | Downloads into `public/badges/` that nothing reads; wrong usage paths | Drop the download (or use it); fix the paths | S | low | R9 · deferred: dropping the image download changes the pipeline's outputs (#209 was byte-identical); decide with the organize scripts |
| P10-03 | 3 organize scripts (accredible 57-76,117-136; trailhead 16-35,101; credly 8-9,157,208,320) | DRY | Same read, check and write plumbing; paths resolved 3 ways; none use `_shared` | `_shared/badge-pipeline.js` (read/write cached and learning, `mergeBadgeImages`, `upsertMetadata`, `logCounts`); learning.json has no trailing newline | M | med | R9 · fixed (#209): `_shared/badges.js` |
| P10-04 | `credly organize:109-154` vs `accredible organize:16-55` | Structure | Two if-chain categorizers with different ids | One rule table | M | med | R9 · fixed (#209): `CATEGORY_RULES` tables + `categorize()` |
| P10-05 | `accredible process:19-34,88-93`, `trailhead process:17-31,42-47` | DRY | mkdir loops, missing-raw exit, cache envelope | `readRaw`/`writeCached` | S | low | R9 · fixed (#209): `readRequired`, `writeJson` |
| P10-06 | 11 hardcoded `thomasbohn` profile URLs | Conv | Identity scattered | One `PROFILES` constant | S | low | R9 · deferred: the remaining profile URLs are one constant per provider script or DevTools snippets and docs, which can't import a shared constant |
| P10-07 | `icons/generate-icons.js:25-31`, `og-image/generate-og-image.js:101-107` | DRY | Duplicate sharp guard; stale "npm install sharp" comments | Plain `require('sharp')` | S | low | R9 · fixed (#209) |
| P10-08 | `og-image/generate-og-image.js:23-31,74-90` | Structure | Colors copied from CSS; `Math.random()` makes the PNG differ every run | Seeded RNG; shared constants | S | med | R9 · deferred: a seeded RNG changes the committed `og-image` PNG; needs `seededRandom` moved to `_shared` and a visual check of the new image (follow-up) |
| P10-09 | `trailhead-badge/browser-extract-trailhead.js:195-196` | Structure | Hardcoded "should be 22" hints | Drop the specifics | S | low | R9 · deferred: the snippet's "should be 22" hints only run on the logged-in Trailhead page, so a change can't be verified here; the README no longer hardcodes counts (#209) |
| P10-10 | `_shared/download-image.js:6,34-40` | Bug | Docstring says one redirect, but recursion is unbounded | `maxRedirects` | S | low | R9 · fixed (#209): `MAX_REDIRECTS` |

### P11 Release Notes (recheck, code)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P11-01 | `capture-screenshots.js:271-278`, `lib/score.js:97-102` | Structure | Launch release special-cased twice; skips the `thumbs.has` check | One path: the first release has `before = null` | M | med | R9b · fixed (#232) |
| P11-02 | capture-screenshots:171-177,222,293; score:71,113 | DRY | Thumb path rebuilt; `sha.slice(0,7)` 5× | `shortSha`, `thumbFile`, `thumbUrl` in `shared.js` | S | low | R9b · fixed (#232) |
| P11-03 | `capture-screenshots.js:161,219,238-239` | DRY | PNG path 3×; "all captured" check 2× | Hoist `png()`, `has()` | S | low | R9b · fixed (#232) |
| P11-04 | `capture-screenshots.js:174-175`, `BeforeAfter.tsx:11,22-23` | Structure | `1280x800`, `640x400`, `aspect-[8/5]` contract | `THUMB_SIZE` in `releaseModel`; crop from `VIEWPORTS` | S | low | R9b · fixed (#232) |
| P11-05 | `ReleaseCharts.tsx:107-140,220-260,337-338` | SoC | Chart frame copied; data shaping in the view; 366 lines | `ChartFigure`, `chartData.ts`, `GrowthChart` + `InvestmentImpactChart` | M | low | R9b · fixed (#232) |
| P11-06 | ReleaseCharts:214,246-247,301,313-330; ReleaseTimeline:78,83 | Structure | Magic numbers | Name each next to `SW`/`AXIS_CENTER` | S | low | R9b · fixed (#232) |
| P11-07 | `ReleasesPageWrapper.tsx:171-173`, `ReleaseCharts.tsx:33-38` | DRY | Growth labels 2× | `RELEASE_GROWTH_LABEL` | S | low | R9b · fixed (#232) |
| P11-08 | `ReleaseTimeline.tsx:126,152,153,202` | DRY | PR-count reduce 3× | `prCount()` in the model | S | low | R9b · fixed (#232) |
| P11-09 | `ReleaseCharts.tsx:182-188` | DRY | `GROUP_OF` repeats `headlineTiers` | Derive from vocab | S | low | R9b · fixed (#232) |
| P11-10 | `ReleaseTimeline.tsx:39-71` | Structure | Four parallel tier records | One `TIER_STYLE` | S | low | R9b · fixed (#232) |
| P11-11 | `capture-screenshots.js:292` | Less | `visual.minPageChange` written, never read | Drop it; point the comments at `MIN_PAGE_CHANGE` | S | low | R9b · fixed (#232) |
| P11-12 | `refactor/lib/snapshot.js:110`, `compare.js:56` | DRY | Shot path built 2× | `shotFile()` | S | low | R9b · fixed (#232) |
| P11-13 | `releases/shared.js:23-26`, `refactor/lib/compare.js:18`, `releases/lib/git.js:72,86` | Reuse | Raw `execFileSync`; re-export indirection | T16 `_shared/sh` | S | low | R9b·T16 · fixed (#232) |
| P11-14 | `releases/lib/score.js:19-20,33` | Structure | Inline caps | Into `CONFIG` | S | low | R9b · fixed (#232) |
| P11-15 | ReleaseTimeline:167,264, PipelineDiagrams:52 | DRY | Eyebrow class | T7 | S | low | R2a·T7 · fixed (#216) |

### P12 Build, CI, config, docs (code)

| id | file:line | standard | problem | fix | size | risk | phase |
|---|---|---|---|---|---|---|---|
| P12-01 | `promote-sandbox-to-main.yml:75-79,87-159,184,203-267` | DRY | Tracking-issue block 4×; inline bodies; no-op lint step; PR re-queried | `scripts/ci/tracking-issue.sh` (or a composite action); body templates; about 120 lines | M | med | R10 · fixed (#234): `scripts/ci/tracking-issue.sh` + body templates in `scripts/ci/`; no-op lint step dropped; PR number reused (267 → 157 lines) |
| P12-02 | deploy.yml:22-35, project-pages.yml:26-36, promote:44-57 | DRY | Setup steps 3×; `node-version: '20'` 3× | `.github/actions/setup` with `node-version-file: .nvmrc` | S | low | R10 · fixed (#234): `.github/actions/setup` (Node from `.nvmrc`, `npm ci`); Dependabot watches it |
| P12-03 | `package.json:12` | Less | `export` duplicates `build` and skips `prebuild` | Delete it (and CLOUD.md:295) | S | low | R10 · fixed (#234) |
| P12-04 | README:43-54, CONTRIBUTING:133-148, scripts/README:7-19 | DRY | Three script catalogs that disagree | `scripts/README.md` is the one table; others link | S | low | R10 · fixed (#235): `scripts/README.md` is the one table |
| P12-05 | SITE.md:7-19, README:19-30, CONTRIBUTING:55 | Conv | `/releases` and Disco missing; routes listed 3× | Page table only in SITE.md | S | low | R10 · fixed (#235): page table only in SITE.md, with `/releases`, `/feed.xml` and Disco mode |
| P12-06 | `SITE.md:23` | Conv | Says the nav lives in `Header.tsx` | `NAV_SECTIONS` in `lib/nav.ts` | S | low | R10 · fixed (#235) |
| P12-07 | CONTRIBUTING:104, QUICKSTART:86, README:30,103, SITE:21 | Conv | `music.json` described as `tracks[]` | "playlists `vibe` + `disco`" + link | S | low | R10 · fixed (#235) |
| P12-08 | QUICKSTART:90, CONTRIBUTING:108, README:104, SITE:19 | Conv | Implies UI edits change `v2me.json` | It's a template; edits stay in the browser | S | low | R10 · fixed (#235) |
| P12-09 | root `CNAME`, `public/CNAME.example`, DEPLOYMENT:38-45, README:90 | Less | Root CNAME is never deployed; `.example` ships in `out/` | Delete both (confirm with the owner first) | S | low | R10 · deferred: owner decision (the fix says confirm first); root `CNAME` duplicates `public/CNAME`, and `public/CNAME.example` ships in `out/` |
| P12-10 | `.gitignore` | Conv | `.claude/launch.json` and `.claude/worktrees/` not ignored; per-folder cache lines | Add them; `/scripts/*/.cache/` | S | low | R10 · fixed (#234) |
| P12-11 | `docs/specs/release-notes-timeline.md:450` | Conv | Stale `lib/export.js`/`lib/serve.js` | `scripts/_shared/static-export.js`/`static-server.js` | S | low | R10 · fixed (#235) |
| P12-12 | README:77-86, DEPLOYMENT:5-17, QUICKSTART:103-107, CONTRIBUTING:26-49, CLOUD:16, SITE:42-44 | DRY | Promotion flow written 6×; #109 status repeated; version pins go stale | One place each (the `.cursor` rule; AGENTS.md "Dependency upgrades"); links elsewhere | M | low | R10 · fixed (#234, #235): promotion flow in `.cursor/rules/sandbox-to-main-promotion.mdc`, #109 and pins in AGENTS.md "Dependency upgrades"; others link |
| P12-13 | `eslint.config.mjs:3-14` | Conv | No guard against the two biggest regressions | (a) `no-restricted-syntax` on `target="_blank"` outside SmartLink; (b) `no-restricted-imports` of fs loaders in `components/**`. Land each with its fix (T4 in R2a, T9 in R2b) | S | low | R2a (a) / R2b (b) · (a) fixed (#213); (b) fixed (#218) |

## Rejected hypotheses

| hypothesis (from the plan) | verdict | reason |
|---|---|---|
| The three badge pipelines become one configurable pipeline with provider adapters | **Partly rejected** | The plumbing is shared (raw → cached → learning.json, file checks, the envelope, merges): a `_shared/badge-pipeline.js` saves about 150–200 of about 940 lines (P10-03..05). The browser extractors are pasted into the console and scrape different DOMs, Trailhead handles profile metadata rather than badges, and Credly replaces groups where Accredible merges them, so a generic adapter framework would add indirection without removing code. |
| `globals.css` holds per-theme copies of the same rules | **Mostly rejected** | Only about 50 lines are true per-theme copies (P9-04, P9-05, `.glass-card`). Xanga isn't a copy of light/dark: it's a separate 550-line override layer keyed on class-name substrings (P9-01). Tokens still shrink the file: 1,613 → about 1,280 with no visual change, about 400 after moving `xanga.css` and `prose.css` out, and about 600 lines fewer in total once Xanga is tokenized. |
| A shared list-page frame for the page wrappers | **Rejected as a frame component** | Only Links, Projects, Releases and Blog share the sequence (header → empty → filter → no-match → list), and what sits between those steps differs: jump bar, activity strip, view toggle, timeline. Hub, Learning and V2ME have no filter. A `<ListPage>` would need about 8 props plus render slots, with no less code. The repetition is in the pieces, so T5 extracts them (about 40 duplicated lines). |
| Page copy in `app/about/page.tsx` and `app/page.tsx` belongs in `data/` or `content/` | **Partly confirmed** | The six About label/body lists become arrays fed to one `LabeledList` (P3-03, about −60–80 lines). Moving them to JSON only pays if a Markdown renderer is reused (5 bodies contain `<code>`), so they stay as ReactNode arrays. Home prose is one-off copy (rejected); the About bio moving to `.md` was rejected (same text, a new render path, no reuse). |
| `Header.tsx` mixes nav, theme menu and mobile tray | **Confirmed** | P1-01 / T11. |
| `scripts/projects/` has two 700-line files with shared fetch, capture and archive helpers | **Confirmed** | P5-02 / T16. The fetch overlap is weaker than expected: the GitHub API vs Playwright + Wayback. |
| `lib/` mixes client-safe models with `fs` loaders | **Confirmed, with no runtime leak** | Every client import of a loader is `import type` today. Fixed structurally by T9 and guarded by P12-13b. |
| (reviewer) The storage and height hooks overlap | **Rejected** | `localStore → useStoredString → useLocalStorageChoice/useStoredJson → useStarfield` is one layered chain; the two height hooks do different jobs. |
| (reviewer) `_shared/download-image.js` is unused | **Rejected** | The Credly and Accredible process scripts use it; the blog and projects scripts don't (T16). |
| (reviewer) Merge the Vibe Tunes and DJ-stand players into one `PlaylistPlayer` | **Rejected** | They already share `usePlaylist`, `TrackPicker` and `SoundCloudPlayer`; what differs (autoplay, replay, stall hint, VU meter) is real. |
| (reviewer) A `ListFilter`-style frame for `ProjectTimeline` vs `ui/Timeline` | **Rejected** | `TimelineAxis`/`TimelineYear`/`groupBy` are already shared; what remains is timeline-specific. |

## Counts

Distinct findings by pillar and by the phase that fixes them. A row's phase is its first phase token. P9-01 is counted under R3a (the file move) and finishes in R3b (tokenizing); P12-13 is counted under R2a and finishes in R2b. Most rows that a theme absorbs sit in R2a, R2b, R2c, R3a or R9b.

| pillar | findings | R2a | R2b | R2c | R3a | R3b | R4 | R5 | R6 | R7 | R8a | R8b | R9 | R9b | R10 | deferred |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | 29 | 11 |  | 14 | 2 |  |  |  |  |  | 1 | 1 |  |  |  |  |
| P2 | 14 |  | 11 | 2 |  |  |  |  | 1 |  |  |  |  |  |  |  |
| P3 | 23 | 6 |  | 1 |  |  | 15 |  |  |  |  |  |  |  |  | 1 |
| P4 | 17 | 7 | 2 |  |  |  |  | 5 |  |  |  |  |  | 2 |  | 1 |
| P5 | 26 | 12 | 1 | 1 |  |  |  |  | 9 |  |  |  |  | 3 |  |  |
| P6 | 23 | 15 | 1 |  |  |  |  |  |  | 7 |  |  |  |  |  |  |
| P7 | 22 | 1 |  | 1 |  |  |  |  |  |  | 20 |  |  |  |  |  |
| P8 | 28 | 2 |  | 1 |  |  |  |  |  |  |  | 25 |  |  |  |  |
| P9 | 17 |  |  |  | 15 |  |  | 1 | 1 |  |  |  |  |  |  |  |
| P10 | 10 |  |  |  |  |  |  |  |  |  |  |  | 10 |  |  |  |
| P11 | 15 | 1 |  |  |  |  |  |  |  |  |  |  |  | 14 |  |  |
| P12 | 13 | 1 |  |  |  |  |  |  |  |  |  |  |  |  | 12 |  |
| **total** | **237** | **56** | **15** | **20** | **17** | **0** | **15** | **6** | **11** | **7** | **21** | **26** | **10** | **19** | **12** | **2** |

Status after R10: no row is open. The Xanga rows (P9-01 step 2, P9U-06, T7's Xanga hover colour) are deferred to R3b, which is still in scope and scheduled after R10. Of the 245 finding rows (pointer rows aside), 229 are fixed, 6 are fixed with a deferred remainder and 10 are deferred with a reason; all 16 themes are fixed (T7 and T12 each leave a small deferred remainder).

Absorbed by themes (counted in the theme's phase above): T1 7, T2 8, T3 3, T4 6, T5 6, T6 4, T7 9, T8 5, T9 8, T10 2, T11 4, T12 4, T13 3, T14 2, T15 3, T16 5. Pointer rows ("(= …)") not counted: 25.
