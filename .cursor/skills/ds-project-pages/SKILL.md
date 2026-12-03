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
`reports/`, `figures/<notebook>-c<cell>-<n>.png`, `digest.md`, `brief.md`.

Slugs drop the `MsDS-` prefix, are lowercased, and fix repo-name typos via
`SLUG_FIXES` in `scripts/projects/ds-repos.js` (e.g. `deep-learing` →
`deep-learning`). The `repo:` field keeps the real repo name.

## Step 2: read

Start with `brief.md` (README + every markdown cell + `[figure: id]` markers
+ R Markdown prose). Use `digest.md` only to check a number in a text output.
Note: the question, the data (source, size, label balance), the approach and
why it was chosen, the final model and its headline metric, and the stated
conclusions and limitations.

**Only state numbers the notebook shows.** If a metric is only visible in a
chart, describe it as such ("the ROC curve shows an AUC of 0.90"). Kaggle
scores: say public or private leaderboard as the notebook does.

## Step 3: pick figures

Look at the candidates in `figures/` (a contact sheet helps: tile them with
`sharp`). Pick 1–3 that carry the result: a final metric chart, a confusion
matrix, sample outputs (generated images, predictions). Skip intermediate
EDA plots unless the data itself is the story. The best one becomes `hero`.
Projects with no figures (R reports rendered elsewhere) get no hero.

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

## Step 5: publish, build, check

```bash
npm run projects:ds -- --publish     # copies notebookFigures to public/, recompresses >300 KB, prunes unlisted
npm run build
```

Open `/projects/<slug>/` and `/projects/#data-science` in the dev server:
hero renders, facts card shows course, period, and the GitHub button, the
Sources list shows publishers. Featured repos on Home (`data/featured-repos.json`)
link to the page automatically when its `repo:` matches.

## Step 6: push the capture (required, no need to ask)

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
