---
title: Predicting Customer Churn with a Random Forest
summary: 'A random forest that predicts which telecom customers will leave, modeled on the subscription-renewal work I did at Salesforce; tuning cut training time by about two thirds at the same 84.4% accuracy, and the final model reached an ROC AUC of 0.90 on held-out data.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5509 Supervised Learning
repo: TOM-BOHN/MsDS-customer-churn-prediction
start: 2023-08
end: 2023-08
stack:
  - Python
  - scikit-learn
  - Random Forest
  - pandas
  - Kaggle
hero: /images/projects/customer-churn-prediction/customer_churn_prediction-c202-1.png
heroAlt: 'ROC curve for the final model on the 20% held-out test set, AUC 0.90'
notebookFigures:
  - id: customer_churn_prediction-c202-1
    alt: 'ROC curve for the final model on the 20% held-out test set, AUC 0.90'
  - id: customer_churn_prediction-c200-1
    alt: 'Final model versus baseline: performance unchanged, fit time down about 66% and score time about 56%'
links:
  - label: MsDS-customer-churn-prediction on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-customer-churn-prediction'
  - label: 'Notebook: customer_churn_prediction.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-customer-churn-prediction/blob/main/customer_churn_prediction.ipynb'
  - label: Telco Customer Churn (IBM sample data)
    url: 'https://www.kaggle.com/datasets/ylchang/telco-customer-churn-1113'
    archived: 'https://web.archive.org/web/20261004234807/https://www.kaggle.com/datasets/ylchang/telco-customer-churn-1113'
  - label: Presentation slides
    url: 'https://docs.google.com/presentation/d/1MVGBJoYfayA7F4XZ3TbNTLYXJ-UuapbMyhLUlm4V3Mw/edit?usp=sharing'
    archived: 'https://web.archive.org/web/20261203155914/https://docs.google.com/presentation/d/1MVGBJoYfayA7F4XZ3TbNTLYXJ-UuapbMyhLUlm4V3Mw/edit?usp=sharing#slide=id.g21eab610398_0_761'
related:
  - label: Customer Success Score
    href: /projects/customer-success-score/
  - label: 'Attrition Predictor: Forecasting Renewal Risk with Machine Learning'
    href: /projects/attrition-predictor/
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A model that predicts which customers of a subscription business will cancel. I built it on a public telecom dataset to stand in for the renewals work I did at Salesforce, where customer churn was the KPI everything else served.

## Why it matters

For a subscription business, keeping a customer is cheaper than winning a new one. A model that flags at-risk accounts early gives account teams time to act. At Salesforce I worked on the business side of those models; this project was a chance to build one end to end as the data scientist, using the same kind of model the company used.

## How it works

- **Data:** IBM's Telco churn sample, about 7,000 customers across five tables (demographics, location, population, services, status), joined into one wide table.
- **Feature review:** dropped seven bucketed or aggregate fields that duplicated others, and removed **Satisfaction Score**. It predicted churn almost perfectly, which is too good to be true for a feature that may not exist when the model runs, so leaving it in would have been a hidden risk.
- **Model:** a random forest classifier, chosen because it handles binary classification, trains in parallel, scales to more features, and stays interpretable through feature importance.
- **Tuning:** a coarse search, then a fine search, over the number of trees, depth, leaf size, and features per split, scored on a weighted mix of accuracy and speed.

## Results

| Model | Mean accuracy | ROC AUC (cross-validated) | F1 | Fit time |
|---|---|---|---|---|
| Baseline | 84.4% | 0.771 | 0.677 | 0.99 s |
| **Tuned** | **84.4%** | **0.772** | **0.677** | **0.34 s** |

Tuning didn't make the model more accurate, but it made it much cheaper: fewer trees (100 → 35), a depth cap of 8, and larger leaves cut fit time by about two thirds (0.99 s to 0.34 s) and score time by more than half (0.050 s to 0.022 s), at no cost in accuracy. The table shows cross-validated means; on the 20% held-out test set, the final model's ROC AUC is 0.90, a different measure from the cross-validated 0.772 in the table. A month-to-month contract was the strongest signal of churn, followed by the number of referrals, the monthly charge, and tenure. The write-up's next step is to try a wider range of untuned models first, in case another family fits the problem better.
