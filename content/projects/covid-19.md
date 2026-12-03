---
title: 'COVID-19 Cases and Deaths: U.S. and Illinois Trends'
summary: 'A reproducible R analysis of Johns Hopkins COVID-19 data comparing U.S. and Illinois trends, ranking states by deaths per thousand, and testing whether state-level data can predict deaths (it can''t, on its own).'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-covid-19
start: 2023-04
end: 2023-04
stack:
  - R
  - R Markdown
  - tidyverse
  - ggplot2
links:
  - label: MsDS-covid-19 on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-covid-19'
  - label: 'Report: covid19 Data Report (PDF)'
    url: 'https://github.com/TOM-BOHN/MsDS-covid-19/blob/main/covid19-Data-Report.pdf'
  - label: COVID-19 Data Repository (Johns Hopkins CSSE)
    url: 'https://github.com/CSSEGISandData/COVID-19'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

An exploratory analysis of the Johns Hopkins COVID-19 time series for the U.S. and the world, written as a reproducible R Markdown report that follows national trends, zooms in on Illinois, and compares states.

## Why it matters

The pandemic generated more public data than most people could make sense of. Working through it carefully (cumulative versus new cases, log versus linear scales, raw counts versus per-capita rates) shows how much the framing of a chart changes the story, and where the data alone can't answer the question.

## How it works

- **Data:** the Johns Hopkins CSSE global and U.S. case and death time series, joined to population.
- **Tidying:** reshaping wide date columns into long tables, then summarizing by country, state, and date, with new cases and deaths derived from cumulative totals.
- **Analysis:** U.S. and Illinois trends on log and linear scales, peak values, and states ranked by deaths per thousand people.
- **Model:** a linear model of deaths per thousand from the state-level variables in the dataset.
- **Bias review:** reporting differences between states, testing access, and my own expectations.

## Results

- **Same shape, U.S. and Illinois:** explosive early growth that tapered on a log scale, a peak in new cases and deaths around the start of 2022, then mostly flat new counts.
- **Lowest death rates** were in remote or low-population places such as islands; the highest skewed toward the South, with a less obvious pattern.
- **No usable model:** the three state-level variables in the dataset couldn't predict deaths per thousand. A real model would need more variables, which is a useful finding in itself.
