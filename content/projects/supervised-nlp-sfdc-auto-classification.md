---
title: Auto-Tagging Salesforce Help Articles with Supervised NLP
summary: 'A text classifier that tags Salesforce Help articles by cloud, job to be done, and feature, trained on a corpus I scraped; a linear SVM reached 98.6% test accuracy for cloud and 95.1% across 41 features.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5506
repo: TOM-BOHN/MsDS-supervised-nlp-sfdc-auto-classification
start: 2024-10
end: 2024-10
stack:
  - Python
  - scikit-learn
  - TF-IDF
  - Linear SVM
  - BeautifulSoup
  - Selenium
hero: /images/projects/supervised-nlp-sfdc-auto-classification/auto_classifying_salesforce_cloud_documentation-c96-4.png
heroAlt: 'Test-set confusion matrix for job-to-be-done (L1) labels: 142 of 147 test articles on the diagonal; one of the 11 categories had no test articles'
notebookFigures:
  - id: auto_classifying_salesforce_cloud_documentation-c96-4
    alt: 'Test-set confusion matrix for job-to-be-done (L1) labels: 142 of 147 test articles on the diagonal; one of the 11 categories had no test articles'
links:
  - label: MsDS-supervised-nlp-sfdc-auto-classification on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-supervised-nlp-sfdc-auto-classification'
    archived: 'https://web.archive.org/web/20261203161818/https://github.com/TOM-BOHN/MsDS-supervised-nlp-sfdc-auto-classification'
  - label: 'Notebook: auto_classifying_salesforce_cloud_documentation.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-supervised-nlp-sfdc-auto-classification/blob/main/auto_classifying_salesforce_cloud_documentation.ipynb'
  - label: 'Notebook: scraping Salesforce Help'
    url: 'https://github.com/TOM-BOHN/MsDS-supervised-nlp-sfdc-auto-classification/blob/main/sfdc_help_site_scrape.ipynb'
  - label: Sales Cloud Basics (Salesforce Help)
    url: 'https://help.salesforce.com/s/articleView?id=sf.sales_core.htm&type=5'
    archived: 'https://web.archive.org/web/20261203161956/https://help.salesforce.com/s/articleView?language=en_US&id=sf.sales_core.htm&type=5'
  - label: Service Cloud (Salesforce Help)
    url: 'https://help.salesforce.com/s/articleView?id=sf.service_cloud.htm&type=5'
    archived: 'https://web.archive.org/web/20261203162037/https://help.salesforce.com/s/articleView?language=en_US&id=sf.service_cloud.htm&type=5'
related:
  - label: Unsupervised clustering of the same corpus
    href: /projects/unsupervised-nlp-sfdc-classification/
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A pipeline that reads a Salesforce Help article and tags it at three levels of detail: which cloud it belongs to (Sales or Service), which job to be done it supports (11 categories, like "bring in leads" or "routing and automation"), and which feature it covers (41 categories).

## Why it matters

Salesforce documentation lives in several places (Help, Release Notes, Trailhead), each with its own tags. Tagging by hand is slow and inconsistent, and keyword search misses context. Tags generated from what an article actually says could make content consistent across platforms and improve search and recommendations, which is close to my day job of making product data and metadata trustworthy.

## How it works

- **Built the dataset:** a scraper (BeautifulSoup and Selenium) walked the Sales Cloud and Service Cloud sections of Salesforce Help and saved about 1,470 articles with their place in the help hierarchy, which became the labels.
- **Text pipeline:** cleaning and normalization, then TF-IDF features.
- **Compared nine classifiers** at each level (logistic regression, linear SVM, random forest, SGD, ridge, XGBoost, AdaBoost, decision tree, KNN), then tuned the best with a grid search.
- **Scaled it up:** the same functions rerun the whole process for each level, so a new label set needs no new code.

## Results

| Level | Classes | Best model | Validation accuracy | Test accuracy |
|---|---|---|---|---|
| L0: Cloud | 2 | Linear SVM (C=0.1) | 99.3% | 98.6% |
| L1: Job to be done | 11 | Linear SVM (C=10) | 98.6% | 96.6% |
| L2: Feature | 41 | Linear SVM (C=1) | 98.6% | 95.1% |

Linear models won at every level, with SGD and ridge close behind the linear SVM, while tree ensembles like AdaBoost trailed. At L2, logistic regression reached 95.1% and random forest 93.7% on validation; AdaBoost collapsed to 22.9%. Accuracy held up well even at 41 feature labels, though some feature categories have only a handful of articles.

Automatic tagging is feasible for this kind of documentation, and a simple, fast linear model is enough. The [unsupervised version](/projects/unsupervised-nlp-sfdc-classification/) of this project, on the same corpus, shows how much the labels help.
