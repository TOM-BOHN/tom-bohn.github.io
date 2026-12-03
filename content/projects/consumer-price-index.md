---
title: A Clearer Chart for What Drives Inflation
summary: 'A redesigned Consumer Price Index chart showing which spending categories drive each month''s change; in a user test it was 3× faster to read, 33% more accurate, and took 10× fewer interactions than the official charts.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-consumer-price-index
start: 2023-04
end: 2023-04
stack:
  - Python
  - Data visualization
  - Usability testing
  - BLS CPI data
links:
  - label: MsDS-consumer-price-index on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index'
  - label: 'Notebook: CPI_Visualization_Project.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/CPI_Visualization_Project.ipynb'
  - label: 'Report: Data Visualization: Consumer Price Index (CPI)'
    url: 'https://github.com/TOM-BOHN/MsDS-consumer-price-index/blob/main/Data%20Visualization_%20Consumer%20Price%20Index%20(CPI).pdf'
  - label: Consumer Price Index (U.S. Bureau of Labor Statistics)
    url: 'https://www.bls.gov/cpi/'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A redesigned chart of the U.S. Consumer Price Index, plus a small experiment testing it against the official charts. It ranks the top 10 spending categories driving the month-over-month change, so a reader can see what's pushing inflation up or down.

## Why it matters

The Bureau of Labor Statistics' CPI release is thorough, but its charts sit at two extremes: dense tables, or a single headline bar. Neither answers what most people want to know: what's driving this month's number, and are some prices falling while others rise? A chart in between helps citizens and researchers understand inflation without reading the whole release.

## How it works

- **Questions first:** what drives the month-over-month change, which increases and decreases cancel out inside the aggregate, and how a non-expert can find the categories that matter.
- **Data:** CPI-U expenditure-category data from the BLS.
- **Design:** a focused top-10 bar chart of category contributions, built in a Python notebook and as a small interactive demo, with a control version based on the existing presentation.
- **Experiment:** participants answered the same comparison task with each design, measuring time, accuracy, and number of interactions.

## Results

| Measure | New chart vs. existing |
|---|---|
| Time to answer | 3× faster |
| Correct answers | 33% more |
| Interactions needed | 10× fewer |

The top-10 bar chart was better on all three measures, so it became the base for further iterations. Showing less, but the right part, made the data easier to use.
