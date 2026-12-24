---
title: Customer Health Intelligence and the Success Program Recommendations App
summary: 'The front end of Salesforce''s first customer health recommendation engine: near real-time trends and recommendations for Customer Success Managers, with plain-language explanations of an XGBoost attrition model that lifted CSAT by 15%.'
featured: "Put near real-time health trends and plain-language recommendations in front of Customer Success Managers, and lifted CSAT by 15%."
theme: customer-success-score
status: shipped
role: Director, Solution Architecture; led the application design team and wrote the model explanations
start: '2019'
end: '2020'
hero: /images/projects/customer-health-intelligence/diagram.png
heroAlt: 'Diagram: clean program and customer data feed an XGBoost attrition model; its predictions become recommendations on programs and feature usage in the Recommendations App, explained in plain language with stencils (reusable sentence patterns) and tokens (the factors behind each prediction); CSAT rose 15%.'
stack:
  - Python
  - XGBoost
  - Salesforce
  - Natural-language generation
related:
  - label: Success Program Metadata Catalog (project)
    href: /projects/success-program-metadata-catalog/
  - label: 'Attrition Predictor: Forecasting Renewal Risk with Machine Learning'
    href: /projects/attrition-predictor/
  - label: Technical Health Score (project)
    href: /projects/technical-health-score/
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
---

## At a glance

- **What:** the Success Program Recommendations App, the front end of the
  Customer Health Intelligence Application Suite. It put the suite's
  predictions and recommendations in front of Customer Success Managers, in
  plain language.
- **Who it served:** Customer Success teams working Salesforce's roughly
  **$20B** customer base.
- **Outcome:** a **15%** increase in CSAT from explanations people could follow.

## Where it fits

It came after the [Attrition Predictor](/projects/attrition-predictor/) and is
an early ancestor of the
[Customer Success Score](/projects/customer-success-score/) and
[Technical Health Score](/projects/technical-health-score/). Its models were
trained on data made usable by the
[Success Program Metadata Catalog](/projects/success-program-metadata-catalog/),
which has its own page. The pattern I still follow started here: fix the
metadata first, then build the model, then make the model's reasoning
readable.

## The problem

The core of the suite was an attrition model built on XGBoost, which predicted
which customers were at risk and which engagement programs were most likely to
help. It predicted well, but a non-linear model's score on its own gave a
Customer Success Manager nothing to say to a customer and no reason to trust
it. The predictions needed to reach people in the context of their customers,
and in words.

## How it works

### Recommendations in context

I led the application design team that envisioned and built the
Recommendations App, the front end of the Customer Success recommendation
engine. It showed near real-time trends and recommendations on programs and
feature usage, in the context of each customer, so a Customer Success Manager
could see which intervention was most likely to reduce that customer's
attrition risk.

### Stencils and tokens: explaining a non-linear model

To make the predictions readable, I worked in Python on the model's
human-language output. The approach used **stencils**, reusable sentence
patterns, and **tokens**, slots filled from the factors behind each
prediction. That turned a score into a sentence a person could follow and
check, and it kept the explanations consistent across customers instead of
written by hand one at a time.

## Results

- **Trust:** explanations built from stencils and tokens drove a **15%**
  increase in CSAT scores.
- **Reach:** proactive health insights and engagement recommendations across
  Salesforce's roughly $20B customer base, aimed at product adoption, growth,
  and lower attrition.

## My role

I was Director of Solution Architecture for Data Management and Data Science
Products. I led the design team for the recommendations app and wrote and
tuned the Python that produced the model explanations. The data foundation
underneath it is described on the
[Success Program Metadata Catalog](/projects/success-program-metadata-catalog/)
page.
