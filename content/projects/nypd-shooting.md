---
title: 'NYPD Shooting Incidents: When, Where, and Who'
summary: 'A reproducible R analysis of New York City''s public shooting-incident data: about 5.7 shootings a day in 2021, with the Bronx and Brooklyn accounting for 66% of shootings since 2020, worst late at night and in summer.'
theme: data-science
status: completed
role: 'Sole author: analysis and write-up'
repo: TOM-BOHN/MsDS-nypd-shooting
start: 2023-04
end: 2023-04
stack:
  - R
  - R Markdown
  - tidyverse
  - ggplot2
  - NYC Open Data
links:
  - label: MsDS-nypd-shooting on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-nypd-shooting'
    archived: 'https://web.archive.org/web/20261203162118/https://github.com/TOM-BOHN/MsDS-nypd-shooting'
  - label: 'Report: NYPD Shooting Incident Data Report (PDF)'
    url: 'https://github.com/TOM-BOHN/MsDS-nypd-shooting/blob/main/NYPD-Shooting-Incident-Data-Report.pdf'
    archived: 'https://web.archive.org/web/20261203162147/https://github.com/TOM-BOHN/MsDS-nypd-shooting/blob/main/NYPD-Shooting-Incident-Data-Report.pdf'
  - label: 'NYPD Shooting Incident Data (Historic), NYC Open Data'
    url: 'https://data.cityofnewyork.us/Public-Safety/NYPD-Shooting-Incident-Data-Historic-/833y-fsy8'
    archived: 'https://web.archive.org/web/20261203162210/https://data.cityofnewyork.us/Public-Safety/ARCHIVED_NYPD-Shooting-Incident-Data-Historic-/833y-fsy8'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
hero: /images/projects/nypd-shooting/NYPD-Shooting-Incident-Data-Report-p22.png
heroAlt: 'Since 2020, New York shootings by hour of day: lowest in the morning, rising through the evening to a peak around 10 p.m. to midnight'
notebookFigures:
  - id: NYPD-Shooting-Incident-Data-Report-p22
    alt: 'Since 2020, New York shootings by hour of day: lowest in the morning, rising through the evening to a peak around 10 p.m. to midnight'
    crop:
      left: 0.11
      top: 0.345
      width: 0.78
      height: 0.41
  - id: NYPD-Shooting-Incident-Data-Report-p21
    alt: 'Since 2020, New York shootings by borough: Brooklyn and the Bronx far ahead of Manhattan, Queens, and Staten Island'
    crop:
      left: 0.11
      top: 0.09
      width: 0.78
      height: 0.41
---

## What it is

An exploratory analysis of every shooting incident the NYPD has recorded since 2006, written as a reproducible R Markdown report: anyone can rerun it from the public data and get the same charts.

## Why it matters

Shootings are a public-safety and public-health problem, and the city publishes the data openly. Understanding when and where they cluster, and who is involved, is the first step to asking better questions about prevention. The project was also practice in the full data-science workflow: sourcing, tidying, analysis, a simple model, and an honest review of bias.

## How it works

- **Data:** NYC Open Data's historic shooting-incident file, one row per incident, with date, time, borough, whether it was a murder, and perpetrator and victim demographics.
- **Tidying:** typing dates and times, handling missing demographics, and building daily, monthly, and hourly summaries.
- **Analysis:** trends over time, by borough, by hour and month, murders per shooting, and perpetrator versus victim age groups.
- **Model:** a linear model of murders against shootings.
- **Bias review:** witness and officer bias in how incidents are recorded, my own perspective, and about 9,300 incidents with no perpetrator details.

## Results

- **About 5.7 shootings and about 1.2 murders a day** in 2021.
- **The Bronx and Brooklyn** had 66% of the 5,675 shootings since 2020; **Staten Island** had the highest share of shootings that ended in a murder (about 27%, though from only 130 shootings).
- **Late night and summer** are worst: 10 p.m. to midnight, and June through August.

![Since 2020, New York shootings by borough: Brooklyn and the Bronx far ahead of Manhattan, Queens, and Staten Island](/images/projects/nypd-shooting/NYPD-Shooting-Incident-Data-Report-p21.png)

- **Same age group:** most shootings involve perpetrators and victims in the same age band, most often 25 to 44.
- **Shootings and murders:** monthly shootings explain about 73% of the variation in monthly murders (R² 0.725); other factors would be needed to predict murders more closely.
