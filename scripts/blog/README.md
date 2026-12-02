# Blog Sync Scripts

Automation that keeps the site's blog in sync with Medium.

| File | Role |
|------|------|
| `sync-medium-content.js` | Entry point (`npm run sync:medium`) |
| `medium-html.js` | Converts Medium's feed HTML into structured blocks (headings, lists, emphasis, links, figures) |
| `text.js` | Text helpers (entity decoding, whitespace, sentence-safe truncation, word counts) |

## What a run does

1. Fetches the Medium RSS feed (`https://medium.com/feed/@ThomasLBohn` by default), or reads `MEDIUM_FEED_FILE` for offline runs.
2. Matches feed items to `content/blog/*.md` by `mediumUrl`.
3. Creates a post for each new article and refreshes every existing post marked `source: medium` (or carrying the legacy in-body sync sentence).
4. Writes a **structured summary**: Medium's `##`/`###` headings, lists, bold/italic, links and up to `MEDIUM_INLINE_IMAGE_MAX` figures, ending on a whole section or paragraph (never mid-sentence). Headings left out are listed in `moreSections` and the post links to the full article.
5. Downloads images into `public/images/blog/<slug>/` (the CSP doesn't allow Medium's CDN, and local copies outlive Medium). Commit them with the post.
6. Tags each post with up to 3 topics (`TOPICS` in the script), which drive the topic chips and `/blog?topic=` filter.
7. Scores posts (recency + topic relevance) and writes the top picks to `data/medium-homepage.json` for the home page.

Hand-written posts (no `source: medium`) are never touched unless you set `MEDIUM_ADOPT_MANUAL=true`.

## Frontmatter written per post

`title`, `subtitle`, `dek`, `date`, `excerpt`, `mediumUrl`, `heroImage`, `heroAlt`, `tags`, `readingTime` (full article, minutes), `moreSections`, `source: medium`, and `pinned` when set.

To keep a hand edit across re-syncs, add the field name to `pinned`, e.g. `pinned: [title, excerpt, tags]`.

## Run

```bash
npm run sync:medium
```

Then run `npm run build` and review `git diff`: only `content/blog/`, `public/images/blog/` and `data/medium-homepage.json` should change. The agent workflow (including screenshots) is `.cursor/rules/medium-blog-sync.mdc`.

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `MEDIUM_PROFILE` | `ThomasLBohn` | Medium handle |
| `MEDIUM_FEED_URL` | `https://medium.com/feed/@<MEDIUM_PROFILE>` | Feed to read |
| `MEDIUM_PROFILE_URL` | `https://medium.com/@<MEDIUM_PROFILE>` | Profile link |
| `MEDIUM_FEED_FILE` | — | Read the feed from a local XML file (offline / tests) |
| `MEDIUM_BLOG_BODY_MAX` | `3200` | Summary budget, in characters of text |
| `MEDIUM_INLINE_IMAGE_MAX` | `2` | Figures kept in the summary body (besides the hero) |
| `MEDIUM_EXCERPT_MAX` | `300` | Excerpt length |
| `MEDIUM_DOWNLOAD_IMAGES` | `true` | `false` skips image downloads |
| `MEDIUM_ADOPT_MANUAL` | `false` | `true` also converts hand-written posts that share a Medium URL (their title/excerpt get pinned) |
| `MEDIUM_HOMEPAGE_LIMIT` | `3` | Featured articles on the home page |
