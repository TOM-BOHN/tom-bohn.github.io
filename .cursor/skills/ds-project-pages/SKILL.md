---
name: ds-project-pages
description: >-
  Build or refresh the Data Science project pages (/projects/<slug>/, theme
  `data-science`) from the user's public TOM-BOHN/MsDS-* GitHub repositories:
  capture each repo with `npm run projects:ds`, read the notebook write-up,
  pick the notebook figures worth showing, write a what / why / how / results
  page, publish the figures, and push the capture to the private archive. Use
  when the user adds or updates an MsDS repo, asks for a page about a course
  or data science project, or asks to refresh the Data Science theme.
---

# Data science pages from MsDS repositories

## Goal

One page per public `MsDS-*` repo (except the profile repos
`MsDS-Thomas-Bohn` and `MsDS-Thomas-Bohn-Private`). A page explains **what the
project is, why it matters, how it works, and what it found** in plain prose
for a reader who will not open the notebook. The notebook's own sequence
(EDA → cleaning → model 1 → model 2 → tuning) is *not* the page's structure:
compress it into "How it works" and keep only the results that answer the
question. The repo, notebook(s), and data sources are linked so a curious
reader can go deeper.

## Step 1: capture

```bash
npm run projects:ds -- --list        # repos, slugs, and whether a page exists
npm run projects:ds                  # capture repos whose newest commit changed
npm run projects:ds -- <repo|slug>   # just one (add --force to recapture)
npm run projects:ds -- --scaffold    # draft stub for repos with no page yet
```

Output lands in the **main checkout's** `archive/repos/<repo>/<YYYY-MM-DD>/`
(also when run from a worktree): `meta.json`, `README.md`, `notebooks/`,
`reports/` (plus `<report>.pdf.txt`, the PDF's text), `figures/`, `digest.md`,
`brief.md`.

Every chart the project has ends up in `figures/`, whatever made it:

| Source | File name | How |
|---|---|---|
| Notebook image output (matplotlib, seaborn) | `<nb>-c<cell>-<n>.png` | decoded from the notebook |
| Interactive chart output (Altair/Vega, Plotly, Bokeh) | `<nb>-c<cell>-h<n>.png` | rendered in Chrome (`playwright-core`) |
| Image a markdown cell links to (Gephi exports on Google Drive) | `<nb>-c<cell>-m<n>.<ext>` | downloaded |
| PDF report page (knitted R Markdown, slide decks) | `<report>-p<page>.png` | rendered with PDFKit (`scripts/projects/pdf-pages.swift`, macOS) |

`--no-render` skips Chrome and PDF rendering. If a repo shows no figures,
check the warnings: a chart that failed to render is named there.

Slugs drop the `MsDS-` prefix, are lowercased, and fix repo-name typos via
`SLUG_FIXES` in `scripts/projects/ds-repos.js` (e.g. `deep-learing` →
`deep-learning`). The `repo:` field keeps the real repo name.

## Step 2: read

Start with `brief.md` (README + every markdown cell + `[figure id]` markers
+ R Markdown prose + the text of PDF reports that have no `.Rmd`). Use
`digest.md` to check a number in a text output.
Note: the question, the data (source, size, label balance), the approach and
why it was chosen, the final model and its headline metric, and the stated
conclusions and limitations.

**Only state numbers the notebook shows.** If a metric is only visible in a
chart, describe it as such ("the ROC curve shows an AUC of 0.90"). Kaggle
scores: say public or private leaderboard as the notebook does.

## Step 3: pick figures

```bash
npm run projects:ds -- --sheet <repo|slug>   # archive/repos/<repo>/<date>/contact-sheet.jpg
```

Look at the contact sheet, then open the candidates at full size. Pick 1–3
that carry the result: a final metric chart, a confusion matrix, sample
outputs (generated images, predictions), or the network itself. Skip
intermediate EDA plots unless the data itself is the story. The best one
becomes `hero`. **Every page has a hero**: if the notebook has no image
output, the chart is in an interactive output, a linked image, or the PDF.

Never publish screenshots of other people's profiles or third-party photos,
even when the notebook shows them, or a chart whose labels include slurs or
profanity picked up from scraped text.

A PDF page is a whole page: crop it to the chart with `crop` (fractions of
the page image; check the result in `public/` and adjust):

```yaml
notebookFigures:
  - id: covid19-Data-Report-p23
    alt: Top 10 U.S. states by COVID-19 deaths per thousand people
    crop: { left: 0.12, top: 0.07, width: 0.76, height: 0.42 }
```

## Step 4: write the page

`content/projects/<slug>.md`:

```yaml
---
title: Detecting metastatic cancer with CNNs
summary: One or two sentences: what it does and the headline result.
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5509 Supervised Learning   # only when the repo names it
repo: TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection
start: 2025-08
end: 2025-08                     # same month → shown as one month
stack: [Python, TensorFlow, Keras]
hero: /images/projects/<slug>/<figure-id>.png
heroAlt: What the figure shows
notebookFigures:
  - id: <notebook>-c22-2
    alt: Training and validation accuracy by epoch
links:
  - { label: Repository, url: https://github.com/TOM-BOHN/<repo> }
  - { label: Notebook, url: https://github.com/TOM-BOHN/<repo>/blob/main/<nb>.ipynb }
  - { label: Kaggle competition, url: https://www.kaggle.com/competitions/... }
related:
  - { label: Education on the Learning page, href: /certifications/#education }
---
```

Body sections, in order: `## What it is`, `## Why it matters`,
`## How it works`, `## Results`. Embed a figure with
`![alt](/images/projects/<slug>/<id>.png)`. Keep it to roughly 300–600 words.
Don't invent a course code: leave `course` out when the repo doesn't say.

## Step 5: score it against the rubric

```bash
npm run projects:ds -- --check [slug]    # the mechanical checks below, marked ⚙
```

Score each criterion 0–2. **Ship at 20/22 or higher with no zeros**;
otherwise fix and score again. ⚙ criteria are checked by `--check` (errors
are zeros); the rest need a read with `brief.md` open next to the page.

| # | Criterion | 2 means… |
|---|---|---|
| 1 | Title ⚙ | Plain-language outcome a non-specialist understands ("Spotting real disasters in tweets with an LSTM"), not the course or Kaggle name; 70 characters or fewer. |
| 2 | Summary ⚙ | One or two sentences, 45 words or fewer: what it does and the headline result with its number. Matches the Results section exactly. |
| 3 | What it is | The first sentence names the thing built and the data it uses, in plain words. A reader who stops here knows what the project is. |
| 4 | Why it matters | A real-world reason someone would care (who gets helped, what decision gets better), not "the course required it". |
| 5 | How it works | 3–6 bullets or short paragraphs: the data and how it was prepared, the approach tried, the final model or method and *why* it won. A summary, not a replay of the notebook's steps. |
| 6 | Results | The headline metric with its baseline or comparison, labelled as the source labels it (validation, test, public/private leaderboard), plus one limitation or next step from the write-up. |
| 7 | Accuracy | Every number, dataset size, model name, and conclusion can be found in `brief.md`, `digest.md`, or the report text. Nothing inferred from a chart is stated as an exact figure unless the chart prints it. No invented course codes or dates. |
| 8 | Figures ⚙ | A hero on every page that shows the result or the data and reads at card size; 1–3 figures total, each with alt text that says what the chart shows; each under 300 KB; nothing from the "never publish" list. |
| 9 | Sources and facts ⚙ | Links to the repo, the notebook or report, and the dataset or competition; `course` when the repo names it; `start`/`end`; 3–7 concrete stack items; the education link in `related`. |
| 10 | Voice and mechanics ⚙ | First person for what I did ("I scraped…"), third person for the model ("The model finds…"); present tense for what it does and past for what it found; no em or en dashes; no "this notebook" or "the assignment"; 250–650 words. |
| 11 | Consistency ⚙ | Same four sections in the same order, `status: completed`, the standard `role`, and the same link-label pattern as the other Data Science pages. |

When a repo changes (a new commit is captured), re-check criteria 6–8.

## Step 6: publish, build, check

```bash
npm run projects:ds -- --publish     # copies notebookFigures to public/ (applies crop), recompresses >300 KB, prunes unlisted
npm run projects:ds -- --check       # no errors
npm run build
```

Open `/projects/<slug>/` and `/projects/#data-science` in the dev server:
hero renders, facts card shows course, period, and the GitHub button, the
Sources list shows publishers. Featured repos on Home (`data/featured-repos.json`)
link to the page automatically when its `repo:` matches.

## Step 7: push the capture (required, no need to ask)

`archive/` is a clone of the private repo `TOM-BOHN/tom-bohn-site-archive`.
After **every** capture run:

```bash
cd /Users/tbohn/github/tom-bohn.github.io/archive && git add -A && git commit -m "capture: MsDS repos <date>" && git push
```

Never stage `archive/` in the site repo, and never copy `brief.md`,
`digest.md`, or notebooks into `public/`. Only the figures listed in
`notebookFigures` are published.

## Optional: Internet Archive snapshots

```bash
npm run projects:sources -- <slug> --link-archives
```

Fills `links[].archived` for the Kaggle and dataset pages a project cites.
