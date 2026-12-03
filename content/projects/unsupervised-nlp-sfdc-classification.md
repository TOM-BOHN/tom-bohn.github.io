---
title: Clustering Salesforce Help Articles without Labels
summary: 'Unsupervised models (KMeans and NMF) that group 1,498 Salesforce Help articles by their text alone; tuned NMF matched Salesforce''s own 11-category structure 62.6% of the time.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5510 Unsupervised Algorithms in Machine Learning
repo: TOM-BOHN/MsDS-unsupervised-nlp-sfdc-classification
start: 2024-10
end: 2024-10
stack:
  - Python
  - scikit-learn
  - NLTK
  - TF-IDF
  - NMF
  - KMeans
hero: /images/projects/unsupervised-nlp-sfdc-classification/unsupervised-nlp-sfdc-classification-c117-1.png
heroAlt: Confusion matrix comparing the final NMF model's groups with Salesforce's categories on the 147 test articles
notebookFigures:
  - id: unsupervised-nlp-sfdc-classification-c117-1
    alt: Confusion matrix comparing the final NMF model's groups with Salesforce's categories on the 147 test articles
links:
  - label: MsDS-unsupervised-nlp-sfdc-classification on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-unsupervised-nlp-sfdc-classification'
    archived: 'https://web.archive.org/web/20261203162902/https://github.com/TOM-BOHN/MsDS-unsupervised-nlp-sfdc-classification'
  - label: 'Notebook: unsupervised-nlp-sfdc-classification.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-unsupervised-nlp-sfdc-classification/blob/main/unsupervised-nlp-sfdc-classification.ipynb'
  - label: Sales Cloud Basics (Salesforce Help)
    url: 'https://help.salesforce.com/s/articleView?id=sf.sales_core.htm&type=5'
    archived: 'https://web.archive.org/web/20261203161956/https://help.salesforce.com/s/articleView?language=en_US&id=sf.sales_core.htm&type=5'
  - label: Service Cloud (Salesforce Help)
    url: 'https://help.salesforce.com/s/articleView?id=sf.service_cloud.htm&type=5'
    archived: 'https://web.archive.org/web/20261203162037/https://help.salesforce.com/s/articleView?language=en_US&id=sf.service_cloud.htm&type=5'
related:
  - label: Supervised tagging of the same corpus
    href: /projects/supervised-nlp-sfdc-auto-classification/
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

An experiment in organizing documentation with no labels at all: given only the text of 1,498 Salesforce Help articles from Sales Cloud and Service Cloud (about 1,470 after cleaning), can a model rediscover the categories Salesforce's own writers chose?

## Why it matters

Software companies produce more documentation than anyone can sort by hand, and labels are often missing or inconsistent. If unsupervised models can find the natural groups in the text, they can suggest a structure for new or untagged content, or flag articles that seem to sit in the wrong place.

## How it works

- **Data:** the articles I scraped from Salesforce Help, with their place in the help hierarchy (11 level-1 categories) held back and used only to score the results. Split 80% train, 10% validation, 10% test.
- **Cleaning:** removing HTML and links, punctuation, emoji, and non-alphabetic characters; expanding contractions; a custom stop-word list; dropping length outliers; and lemmatizing.
- **Features:** TF-IDF vectors of each article.
- **Models:** KMeans clustering, then Non-negative Matrix Factorization (NMF), which models each article as a mix of topics. NMF was tuned across solvers and loss functions.
- **Scoring:** each discovered cluster is matched to its best Salesforce category, and accuracy measures how often the two agree.

## Results

| Model | Training accuracy | Validation accuracy | Test accuracy |
|---|---|---|---|
| KMeans | 49.5% | 53.7% | Not scored |
| NMF baseline | 56.4% | 62.6% | Not scored |
| **NMF tuned** | **62.6%** | **62.6%** | **62.6%** |

Tuning lifted training accuracy only. The test figure is a little optimistic, because each cluster's best-matching category is chosen on the test set itself. NMF beat KMeans, matching Salesforce's structure about 63% of the time from text alone: a decent result for an unsupervised task with 11 overlapping categories, and well short of a supervised model. Where the clusters disagree with the labels is the interesting part. They show how the language groups, which isn't always how the documentation is organized. The natural next step was to use the labels, which became the [supervised project](/projects/supervised-nlp-sfdc-auto-classification/).
