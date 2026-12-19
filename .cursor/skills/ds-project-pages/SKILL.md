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

<!-- docs-check: ignore meta.json digest.md brief.md (files in each capture, under the git-ignored archive/) -->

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

**Printed outputs win.** Prose in a README or markdown cell is often older
than the code that ran (a stale "59.6%" next to a printed `-65.6`). When they
disagree, use the printed output, and note the conflict in the PR.

**Say which data a number comes from**: training, validation, a held-out
test split, or a Kaggle leaderboard, and whether a chart covers all years or
a filtered slice (`filter(occur_year >= 2020)`). A training-set accuracy is
never a "test accuracy".
Check how a metric was computed when it looks odd: scikit-learn's
`precision_score(y_true, y_pred)` called with the arguments reversed prints
recall as precision. A framework's own training logs are a cross-check.

**Keep the author's conclusion.** The closing sentence of Results must agree
with what the write-up itself concludes (which model it would pick, what it
recommends). Don't substitute your own takeaway.

**Dates** come from the notebook's header date, then the repo's `createdAt`
in `meta.json`; never from an example.

## Step 3: pick figures

```bash
npm run projects:ds -- --sheet <repo|slug>   # archive/repos/<repo>/<date>/contact-sheet.jpg
```

Look at the contact sheet, then **open every figure you pick at full size**
and confirm it shows what its alt text will say (a sheet is for browsing,
never for reading ids). Pick 1–3 that carry the result: a final metric
chart, a confusion matrix, sample outputs (generated images, predictions),
or the network itself. The hero is a **result** figure; an EDA plot (a
histogram of lengths, a class-balance bar chart) is a hero only when the
data itself is the story, as in a descriptive analysis. **Every page has a hero**: if the notebook has no image
output, the chart is in an interactive output, a linked image, or the PDF.

Never publish, even when the notebook shows them:

- screenshots of other people's profiles, or graphs labelled with private
  individuals' handles (brand and media accounts are fine);
- dataset photos that show people or carry a watermark or logo (Kaggle
  photo sets). Dataset samples without people or marks, such as pathology
  patches or the model's own generated images, are fine;
- a chart whose labels include slurs or profanity picked up from scraped
  text. Zoom in on word networks and word clouds before picking one.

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
status: shipped
role: 'Sole author: data preparation, modeling, and write-up'   # or one of the other standard roles below
course: DTSA 5509 Supervised Learning   # only when the repo names it
repo: TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection
start: YYYY-MM                   # notebook header date, else repo createdAt
end: YYYY-MM                     # same month → shown as one month
stack: [Python, TensorFlow, Keras]
hero: /images/projects/<slug>/<figure-id>.png
heroAlt: What the figure shows
notebookFigures:
  - id: <notebook>-c22-2
    alt: Training and validation accuracy by epoch
links:
  - { label: <repo> on GitHub, url: https://github.com/TOM-BOHN/<repo> }
  - { label: 'Notebook: <file>.ipynb', url: https://github.com/TOM-BOHN/<repo>/blob/main/<file>.ipynb }
  - { label: 'Report: <title> (PDF)', url: ... }            # when there is one
  - { label: Presentation slides, url: ... }                # when the README links them
  - { label: <competition> (competition), url: https://www.kaggle.com/competitions/... }
  - { label: <dataset name>, url: ... }                     # the data, always
related:
  - { label: Education on the Learning page, href: /certifications/#education }
---
```

Body sections, in order: `## What it is`, `## Why it matters`,
`## How it works`, `## Results`. Embed a figure with
`![alt](/images/projects/<slug>/<id>.png)`; the hero already shows at the top,
so embed only the other figures. Keep it to roughly 300–600 words.
Don't invent a course code: leave `course` out when the repo doesn't say.

## Step 5: score it against the rubric

```bash
npm run projects:check [slug]            # the mechanical checks below, marked ⚙
```

CI runs the same check (`.github/workflows/project-pages.yml`) on every pull
request that touches a project page, its images, `data/projects.json`, or
`scripts/projects/`; an error fails the PR.

Score each criterion 0–2. **Ship at 20/22 or higher with no zeros**;
otherwise fix and score again. ⚙ criteria are checked by `projects:check` (errors
are zeros); the rest need a read with `brief.md` open next to the page.

| # | Criterion | 2 means… |
|---|---|---|
| 1 | Title ⚙ | Plain-language outcome a non-specialist understands ("Spotting real disasters in tweets with an LSTM"), not the course or Kaggle name; 70 characters or fewer. |
| 2 | Summary ⚙ | One or two sentences, 45 words or fewer: what it does and the headline result with its number (for a descriptive analysis, its most concrete finding). Matches the Results section exactly. |
| 3 | What it is | The first sentence names the thing built and the data it uses, in plain words. A reader who stops here knows what the project is. |
| 4 | Why it matters | A real-world reason someone would care (who gets helped, what decision gets better), not "the course required it". |
| 5 | How it works | 3–6 bullets or short paragraphs: the data and how it was prepared, the approach tried, the final model or method and *why* it won. A summary, not a replay of the notebook's steps. |
| 6 | Results | The headline metric with its baseline or comparison, labelled as the source labels it (validation, test, public/private leaderboard), plus one limitation or next step from the write-up. |
| 7 | Accuracy | Every number, dataset size, model name, and conclusion can be found in `brief.md`, `digest.md`, or the report text; printed outputs beat prose. Each metric names its data (training, validation, test, leaderboard, filtered years). The closing conclusion agrees with the author's. Nothing inferred from a chart is stated as an exact figure unless the chart prints it. No invented course codes or dates. |
| 8 | Figures ⚙ | A hero on every page that shows a result (the data only for a descriptive analysis) and reads at card size; 1–3 figures total, each opened at full size and matching its alt text; each under 300 KB; nothing from the "never publish" list. |
| 9 | Sources and facts ⚙ | Links to the repo, the notebook or report, the dataset or competition, and the slides when the README has them; `course` when the repo names it; `start`/`end`; 3–7 concrete stack items; the education link in `related`. |
| 10 | Voice and mechanics ⚙ | First person for what I did ("I scraped…"), third person for the model ("The model finds…"); present tense for what it does and past for what it found; no em or en dashes; no "this notebook" or "the assignment"; 250–650 words. |
| 11 | Consistency ⚙ | Same four sections in the same order, `status: shipped`, a standard `role` ("Sole author: data preparation, modeling, and write-up"; "Sole author: analysis and write-up" for analysis with no trained model; "Sole author: chart design, user testing, and write-up" for visualization work), and the link-label pattern in Step 4. |

When a repo changes (a new commit is captured), re-check criteria 6–8.

**Get an independent grade before shipping a new or heavily edited page**:
have a reviewer with a clean context (a subagent given only this skill, the
page, and the capture folder) score it and list fixes with source evidence.
The writer grading their own page misses the same things twice.

## Step 6: publish, build, check

```bash
npm run projects:ds -- --publish     # copies notebookFigures to public/ (applies crop), recompresses >300 KB, prunes unlisted
npm run projects:check               # no errors (CI enforces this on the PR)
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
cd "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")/archive" && git add -A && git commit -m "capture: MsDS repos <date>" && git push
```

In a cloud session, attach the archive repo first (`add_repo` with
`TOM-BOHN` / `tom-bohn-site-archive`, push access), and clone it to
`archive/` if it isn't there; if that's refused, say the capture wasn't pushed.
Never stage `archive/` in the site repo, and never copy `brief.md`,
`digest.md`, or notebooks into `public/`. Only the figures listed in
`notebookFigures` are published.

## Optional: Internet Archive snapshots

```bash
npm run projects:sources -- <slug> --link-archives
```

Fills `links[].archived` for the Kaggle and dataset pages a project cites.
Your own repo, notebook, and report links are skipped (Step 1's capture
already saved those files), so they never get an `archived:` field.
