---
title: 'Attrition Predictor: Forecasting Renewal Risk with Machine Learning'
summary: 'An XGBoost model that forecast which Salesforce renewals were at risk, months ahead and in dollars, inside a dashboard Renewal Managers used every week. In the pilot it caught 67% of full-attrition cases; the managers'' own forecasts caught 7%.'
featured: "Caught 67% of full-attrition cases in its pilot; managers' own forecasts caught 7%."
theme: customer-success-score
status: shipped
role: Led the front-end workstream that put the predictions in front of Renewal Managers
start: '2016'
end: '2018'
hero: /images/projects/attrition-predictor/diagram.png
heroAlt: 'Diagram: 195 attributes feed an XGBoost classifier; above 0.60 means full attrition, below 0.40 none, and the uncertain middle goes to a regressor that estimates the partial loss. All three paths become revenue at risk (probability times prior contract value), forecast 12, 9, 6, and 3–4 months ahead.'
stack:
  - XGBoost
  - SHAP
  - Einstein Analytics (Wave)
  - Salesforce
related:
  - label: Customer Health Intelligence and the Success Program Recommendations App (project)
    href: /projects/customer-health-intelligence/
  - label: Predicting Customer Churn with a Random Forest (project)
    href: /projects/customer-churn-prediction/
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
---

## At a glance

- **What:** a machine learning model that predicted, for each renewal
  opportunity, whether the customer would renew in full, renew in part, or
  leave, and how much revenue was at risk.
- **Who used it:** Salesforce's Renewal Managers, in a dashboard inside the CRM
  they already worked in, plus planners who needed a longer view.
- **Outcome:** in the pilot the model found **67%** of full-attrition cases,
  against **7%** for the managers' own forecasts, and its predictions tracked
  actual attrition more closely.

## Where it fits

This was the first of the customer health products I worked on at Salesforce.
The ideas it proved (predict risk early, explain it, and put it where people
work) carried into
[Customer Health Intelligence](/projects/customer-health-intelligence/) and,
later, the [Customer Success Score](/projects/customer-success-score/). It is
also the real-world work my coursework
[churn model](/projects/customer-churn-prediction/) was modeled on.

## The problem

Renewal forecasts were manual: each Renewal Manager estimated, deal by deal,
whether a customer would renew. The data to do better existed but was spread
across contracts, products, opportunities, accounts, billing cases, surveys,
and usage metrics. The business wanted fewer lost renewals, earlier warning,
more accurate revenue forecasts, and a way to cover small renewals that no
manager had time to look at.

## How it works

### From 430 attributes to 195

The data science team built 430 candidate attributes from those sources,
including trends over the previous six months (minimum, maximum, mean, and
slope) for things like usage and billing cases. Attributes that weren't
statistically significant were dropped, and 235 redundant ones were removed for
multicollinearity, leaving 195.

### Two models for a lopsided target

About 70% of renewals had no attrition at all, a poor fit for a single
regression model. So the design used two XGBoost models:

| Model | Trained on | Predicts |
|---|---|---|
| Classifier | Renewals that either fully renewed or fully churned | Full attrition vs. none |
| Regressor | Renewals with partial attrition | How much revenue was lost |

If the classifier was confident (above 0.60 or below 0.40), its answer stood.
In the uncertain middle, the regressor estimated the partial loss instead.

### Different horizons for different jobs

Models were trained to predict at fixed distances before the close date, using
only the data available at that point, so nothing leaked from the future:

| Horizon | Used by | For |
|---|---|---|
| 12 months | Executive leadership | Fiscal planning |
| 9 and 6 months | Regional leads and managers | Mid-year and quarterly views |
| 4 and 3 months | Renewal Managers | Weekly pipeline work |

The models were validated out of time: trained on renewals that closed between
October 2013 and September 2015, then tested on the following year.

### Rank by dollars, not just probability

Sorting by the chance of attrition alone sent managers to the wrong deals. The
dashboard ranked renewals by **expected revenue at risk**, the probability
times the prior contract value, so a $100K renewal at 60% risk came before a
$10K renewal at 90%.

### A dashboard built for action

My workstream was the part Renewal Managers saw: an Einstein Analytics (Wave)
dashboard embedded in the CRM. A bare probability gives a manager nothing to
do, so the design centered on what to act on:

- **Confidence:** predictions were labeled high risk, low risk, or too
  uncertain to call.
- **Dollars:** each prediction showed the forecast revenue loss.
- **What you can change:** the top drivers of each prediction were split into
  ones a manager could influence (engagement, meetings) and ones they couldn't
  (company age, prior contract value).
- **Which way to push:** each driver said whether to increase or decrease it
  to lower the risk, based on partial dependence plots, with SHAP values
  explaining each individual renewal.

## Results

The pilot compared the 3–4 month models with the managers' own forecasts:

| Measure | Model | Renewal Managers |
|---|---|---|
| Full-attrition cases found (recall) | **67%** (2,633 of 3,909) | 7% (289) |
| Precision on full attrition | 44% | 40% |
| Correlation with actual attrition | 0.37–0.38 | 0.11–0.23 |
| "No attrition" cases found | 36% | **78%** |

The model was about three times better at finding total and partial
attrition. The managers were about twice as good at calling safe renewals,
because people tend to assume an account will renew until something looks
wrong.

After the pilot, feedback that individual attributes were too granular led to
grouping them into a few dimensions (license utilization, engagement,
maturity, external factors), and the two-model design was replaced by a single
model that predicts full, partial, or no attrition directly.

## My role

In Customer Success's Digital Technology and Data Analytics team, I led the
front-end workstream: putting the model's
predictions in context in an application Renewal Managers could act on. The
modeling was done by the data science team. I presented how Customer Success
uses data science and Einstein Analytics to drive renewals at Dreamforce, in
"How Salesforce Is Driving Renewals Through Data Science & Analytics".
