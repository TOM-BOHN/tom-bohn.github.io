---
title: Sorting BBC News into Topics with and without Labels
summary: 'Categorized 2,225 BBC News articles into five topics with unsupervised NMF and a supervised random forest; both scored 95.5% on the Kaggle test set, and the random forest needed about 75% of the labels to get there.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5510 Unsupervised Algorithms in Machine Learning
repo: TOM-BOHN/MsDS-news-articles-categorization
start: 2024-09
end: 2024-09
stack:
  - Python
  - scikit-learn
  - NLTK
  - TF-IDF
  - NMF
  - Random Forest
  - Kaggle
hero: /images/projects/news-articles-categorization/news-articles-categorization-c72-1.png
heroAlt: 'Confusion matrix for the NMF model across tech, sport, politics, entertainment, and business on the 1,455 training articles'
notebookFigures:
  - id: news-articles-categorization-c72-1
    alt: 'Confusion matrix for the NMF model across tech, sport, politics, entertainment, and business on the 1,455 training articles'
  - id: news-articles-categorization-c107-1
    alt: Random forest accuracy as the share of labeled training data grows from 10% to 100%
links:
  - label: MsDS-news-articles-categorization on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-news-articles-categorization'
    archived: 'https://web.archive.org/web/20261203160901/https://github.com/TOM-BOHN/MsDS-news-articles-categorization'
  - label: 'Notebook: news-articles-categorization.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-news-articles-categorization/blob/main/news-articles-categorization.ipynb'
    archived: 'https://web.archive.org/web/20261203160938/https://github.com/TOM-BOHN/MsDS-news-articles-categorization/blob/main/news-articles-categorization.ipynb'
  - label: BBC News Classification (competition)
    url: 'https://www.kaggle.com/competitions/learn-ai-bbc'
    archived: 'https://web.archive.org/web/20261005165815/https://www.kaggle.com/competitions/learn-ai-bbc'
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

| Model | Data | Accuracy |
|---|---|---|
| NMF (unsupervised, tuned) | Training set | 96.4% |
| **NMF (unsupervised, tuned)** | **Kaggle test set** | **95.5%** |
| **Random forest (supervised, tuned)** | **Kaggle test set** | **95.5%** |

NMF matched the random forest without training on labels (labels were used only to map its five topics to categories), but its tuning made it much slower to run. The random forest was faster, needed more tuning to avoid memorizing the training set (it reached 100% training accuracy easily), and needed about 75% of the labels to reach its full accuracy:

![Random forest accuracy as the share of labeled training data grows from 10% to 100%](/images/projects/news-articles-categorization/news-articles-categorization-c107-1.png)

Both cleared 95%. I'd pick the random forest for this problem (faster and more data-efficient), though NMF was simpler and didn't overfit. Next I'd try other supervised models such as an SVM.
