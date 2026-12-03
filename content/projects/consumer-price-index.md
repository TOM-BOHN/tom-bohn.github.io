---
title: A Clearer Chart for What Drives Inflation
summary: 'A redesigned Consumer Price Index chart that ranks the spending categories pushing inflation up and down; in a three-person user test it was 3× faster to read (36 s vs. 110 s), more accurate, and took 12× fewer clicks than the official layout.'
theme: data-science
status: completed
role: 'Sole author: chart design, user testing, and write-up'
repo: TOM-BOHN/MsDS-consumer-price-index
start: 2023-04
end: 2023-04
stack:
  - Python
  - Altair
  - pandas
  - Google Colab
  - BLS CPI-U data
links:
  - label: MsDS-consumer-price-index on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index'
    archived: 'https://web.archive.org/web/20261203160059/https://github.com/TOM-BOHN/MsDS-consumer-price-index'
  - label: 'Notebook: CPI_Visualization_Project.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/CPI_Visualization_Project.ipynb'
    archived: 'https://web.archive.org/web/20261203160148/https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/CPI_Visualization_Project.ipynb'
  - label: 'Report: Data Visualization: Consumer Price Index (CPI) (PDF)'
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/Data%20Visualization_%20Consumer%20Price%20Index%20(CPI).pdf'
    archived: 'https://web.archive.org/web/20261203160237/https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/Data%20Visualization_%20Consumer%20Price%20Index%20(CPI).pdf'
  - label: Consumer Price Index (U.S. Bureau of Labor Statistics)
    url: 'https://www.bls.gov/cpi/'
    archived: 'https://web.archive.org/web/20261130144620/https://www.bls.gov/cpi/'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
hero: /images/projects/consumer-price-index/CPI_Visualization_Project-c26-h1.png
heroAlt: 'The redesigned chart: the 10 spending categories driving CPI up and the 10 holding it down, Feb 2022 to Feb 2023, with reference lines at 2% and the 6.0% all-items rate (two categories run past the axis)'
notebookFigures:
  - id: CPI_Visualization_Project-c26-h1
    alt: 'The redesigned chart: the 10 spending categories driving CPI up and the 10 holding it down, Feb 2022 to Feb 2023, with reference lines at 2% and the 6.0% all-items rate (two categories run past the axis)'
    crop:
      left: 0
      top: 0
      width: 0.95
      height: 1
---

## What it is

A redesigned chart of the U.S. Consumer Price Index, plus a small experiment testing it against the official charts. It ranks the 10 spending categories pushing the index up and the 10 holding it down over the past 12 months, so a reader can see what's behind the headline number.

## Why it matters

The Bureau of Labor Statistics' CPI release is thorough, but its charts sit at two extremes: dense tables, or a single headline bar. Neither answers what most people want to know: what's driving this month's number, and are some prices falling while others rise? A chart in between helps citizens and researchers understand inflation without reading the whole release.

## How it works

- **Questions first:** what drives the change in prices (the chart itself shows 12-month change), which increases and decreases cancel out inside the aggregate, and how a non-expert can find the categories that matter.
- **Data:** the BLS CPI-U companion file for February 2023: each expenditure category's 12-month percent change, its weight, and its effect on the all-items index.
- **Design:** three choices carry the new chart. Categories are sorted by percent change, limited to the top 10 in each direction, and drawn against reference lines for the 2% target and the 6.0% all-items rate. It was built with Altair in a Python notebook, next to a control chart that recreates the BLS drill-down layout.
- **Experiment:** a within-subjects test with three people (family members, recruited at home), each answering one question on each chart (the top 3 categories raising the CPI, and the top 3 lowering it), in varied order. Time, accuracy, and clicks were recorded for every task.

## Results

| Measure | Existing layout (average) | New chart (average) |
|---|---|---|
| Time to answer | 110 s | 36 s |
| Correct answers | 66% | 100% |
| Clicks | 24 | 2 |

The top-10 chart was better on all three measures, so it became the base for further iterations. Showing less, but the right part, made the data easier to use. The write-up calls it better on all three measures; with only three participants, the next steps it names are an automated test with a much larger sample and adding back some interactivity, such as choosing how many categories to show.
