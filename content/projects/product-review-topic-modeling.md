---
title: What Amazon Reviews Say about Nike's Shoes and Clothing
summary: 'Topic modeling of 21,570 Amazon reviews for Nike products: an LDA model found 30 topics, and sentiment scoring showed the clearest product complaint is sizing, with buyers advising each other to go a half size up.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5799 Unsupervised Text Classification for Marketing Analytics
repo: TOM-BOHN/MsDS-product-review-topic-modeling
start: 2023-09
end: 2023-09
stack:
  - Python
  - tmtoolkit
  - LDA
  - TextBlob
  - pandas
  - seaborn
hero: /images/projects/product-review-topic-modeling/product_review_topic_modeling-c214-1.png
heroAlt: 'Word cloud for the sizing topic: size, small, half, large, order, and fit dominate'
notebookFigures:
  - id: product_review_topic_modeling-c214-1
    alt: 'Word cloud for the sizing topic: size, small, half, large, order, and fit dominate'
  - id: product_review_topic_modeling-c179-1
    alt: 'Review sentiment by star rating for shoes, watches, and other Nike categories'
links:
  - label: MsDS-product-review-topic-modeling on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-product-review-topic-modeling'
    archived: 'https://web.archive.org/web/20261203162249/https://github.com/TOM-BOHN/MsDS-product-review-topic-modeling'
  - label: 'Notebook: product_review_topic_modeling.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-product-review-topic-modeling/blob/main/product_review_topic_modeling.ipynb'
  - label: Presentation slides
    url: 'https://docs.google.com/presentation/d/163Sb0iRpqtB7HifYm_3LgssDQ1QpuZUVwvxcj4g39AU/edit?usp=sharing'
    archived: 'https://web.archive.org/web/20261203162405/https://docs.google.com/presentation/d/163Sb0iRpqtB7HifYm_3LgssDQ1QpuZUVwvxcj4g39AU/edit?usp=sharing#slide=id.g21eab610398_0_761'
  - label: 'Amazon product data, by Julian McAuley (UC San Diego)'
    url: 'https://jmcauley.ucsd.edu/data/amazon/links.html'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

An analysis of what customers say in 21,570 Amazon reviews of 8,327 Nike products, using topic modeling to group thousands of reviews into themes and sentiment to rank which themes are good news and which are problems.

## Why it matters

Marketplaces like Amazon produce more reviews than anyone can read. A brand that wants to know why customers are unhappy needs a way to find the recurring problems in that text automatically, and to tell a sizing complaint from a shipping one.

## How it works

- **Data:** the Clothing, Shoes & Jewelry slice of UC San Diego's Amazon product dataset (the full set is about 80 GB), filtered to Nike products by matching product metadata, then joined to their reviews.
- **Text processing:** tokenizing, cleaning, and building a vocabulary with tmtoolkit, checking document lengths and term frequencies along the way.
- **Model selection:** trained Latent Dirichlet Allocation (LDA) models over a grid of topic counts and alpha/eta settings, comparing coherence and other evaluation metrics to choose a 30-topic model.
- **Sentiment:** scored each review with TextBlob and averaged by topic and product category to rank topics from most positive to most negative.

## Results

| Rank | Most positive topics | Most negative topics |
|---|---|---|
| 1 | Compliments and style | Returns and sellers |
| 2 | Light weight for training and workouts | **Sizing: runs small, go a half size up** |
| 3 | Fast delivery, good condition | Narrow toe box and laces |
| 4 | Bright colors | General bad experiences |
| 5 | Great look and fit | Wear over time |

The sizing topic was the clearest product signal. Customers either advised sizing up a half size or wished they had. That points to three kinds of action for Nike: guidance for experienced buyers (size charts, "runs small" notes), customer support (easier exchanges), and a product opportunity (fit and width options). Narrowing the sizing topic to individual shoes named the five models with the most fit complaints, the place to start a redesign. Two of the five negative topics (#1, returns and sellers, and #4, general bad experiences) are about the Amazon buying experience, which Nike can only address with its sales partner.

![Review sentiment by star rating for shoes, watches, and other Nike categories](/images/projects/product-review-topic-modeling/product_review_topic_modeling-c179-1.png)
