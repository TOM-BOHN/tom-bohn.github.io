---
title: 'Sorting BBC News Articles: Matrix Factorization vs. Random Forest'
summary: 'Categorized 2,225 BBC News articles into five topics with unsupervised NMF (96.4% test accuracy) and a supervised random forest (95.5%), then compared how much labeled data each needs.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5510 Unsupervised Algorithms in Machine Learning
repo: TOM-BOHN/MsDS-news-articles-categorization
start: 2023-09
end: 2023-09
stack:
  - Python
  - scikit-learn
  - NLTK
  - TF-IDF
  - NMF
  - Random Forest
  - Kaggle
hero: /images/projects/news-articles-categorization/news-articles-categorization-c72-1.png
heroAlt: 'Confusion matrix for the NMF model across tech, sport, politics, entertainment, and business'
notebookFigures:
  - id: news-articles-categorization-c72-1
    alt: 'Confusion matrix for the NMF model across tech, sport, politics, entertainment, and business'
  - id: news-articles-categorization-c107-1
    alt: Random forest training accuracy as the share of labeled data grows from 10% to 100%
links:
  - label: MsDS-news-articles-categorization on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-news-articles-categorization'
  - label: 'Notebook: news-articles-categorization.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-news-articles-categorization/blob/main/news-articles-categorization.ipynb'
  - label: BBC News Classification (competition)
    url: 'https://www.kaggle.com/competitions/learn-ai-bbc'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A side-by-side comparison of two ways to sort news articles into topics (business, entertainment, politics, sport, tech): an unsupervised matrix factorization model that finds topics on its own, and a supervised random forest trained on labels.

## Why it matters

Text is one of the richest data sources a business has, but labels are expensive. Knowing when an unsupervised model is good enough, and how much labeled data a supervised one really needs, decides how much tagging work a project takes on.

## How it works

- **Data:** 2,225 BBC News articles from Kaggle, 1,490 labeled for training and 735 for testing.
- **Cleaning and features:** type fixes, null checks, text cleanup, outlier removal by length, lemmatization, then TF-IDF features.
- **Unsupervised:** Non-negative Matrix Factorization with five topics, tuned across solvers and loss functions, each topic then mapped to a category.
- **Supervised:** a random forest, tuned to keep it from overfitting.
- **Data efficiency:** retrained the supervised model on 10%, 20%, 50%, and more of the labels to see how fast it learns.

## Results

| Model | Test accuracy |
|---|---|
| **NMF (unsupervised, tuned)** | **96.4%** |
| Random forest (supervised, tuned) | 95.5% |

Both approaches cleared 95%. NMF was slightly more accurate without seeing a single label, but its tuning made it much slower to run. The random forest was faster, needed more tuning to avoid memorizing the training set (it reached 100% training accuracy easily), and learned quickly from partial labels:

![Random forest training accuracy as the share of labeled data grows from 10% to 100%](/images/projects/news-articles-categorization/news-articles-categorization-c107-1.png)

For clean, well-separated topics like these, matrix factorization gets you most of the way without labeling anything.
