---
title: Customer Health Intelligence and the Success Program Metadata Catalog
summary: 'The data foundation and explanation layer behind Salesforce''s first customer health recommendations: a metadata catalog that improved record-level data quality by 75%, and template-based explanations of an attrition model that lifted CSAT by 15%.'
theme: customer-success-score
status: shipped
role: Director, Solution Architecture; led the metadata solution and the recommendations app design
start: '2019-12'
end: '2020-09'
hero: /images/projects/customer-health-intelligence/diagram.png
heroAlt: 'Diagram: engagement program records with metadata gaps go into the Success Program Metadata Catalog, which feeds an XGBoost attrition model, whose predictions are explained in plain language with stencils and tokens; 75% better record-level data quality and a 15% CSAT increase.'
stack:
  - Python
  - XGBoost
  - Salesforce
  - Metadata and reference data management
related:
  - label: 'Attrition Predictor: Forecasting Renewal Risk with Machine Learning'
    href: /projects/attrition-predictor/
  - label: Technical Health Score (project)
    href: /projects/technical-health-score/
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: Data Governance and Data Management Maturity (project)
    href: /projects/data-governance-and-dmm/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
---

## At a glance

- **What:** two connected pieces of Salesforce's Customer Health Intelligence
  Application Suite: the **Success Program Metadata Catalog**, which cleaned up
  the data the models trained on, and the **Recommendations App**, which put
  the models' predictions in front of Customer Success Managers in plain
  language.
- **Who it served:** Customer Success teams working Salesforce's roughly
  **$20B** customer base.
- **Outcome:** **75%** better record-level data quality in the targeted
  programs, and a **15%** increase in CSAT from explanations people could
  follow.

## Where it fits

It came after the [Attrition Predictor](/projects/attrition-predictor/) and is
an early ancestor of the
[Customer Success Score](/projects/customer-success-score/) and
[Technical Health Score](/projects/technical-health-score/). It came out of the
[data governance program](/projects/data-governance-and-dmm/) I had founded in
Customer Success the year before, and it set the pattern I still follow: fix
the metadata first, then build the model, then make the model's reasoning
readable.

## The problem

Customer Success runs engagement programs for its customers, and the data
science team wanted to learn which of them moved customer health. The records
describing those programs had gaps in their metadata and reference data, so
there was no reliable way to tell which program a customer had actually
received. The models couldn't be trained until that was fixed.

The second problem came after the model. The core of the suite was an
attrition model built on XGBoost. It predicted well, but a non-linear model's
score on its own gave a Customer Success Manager nothing to say to a customer
or a reason to trust it.

## How it works

### A catalog for program metadata

I architected the Success Program Metadata Catalog as a data product: one
governed definition of each engagement program, with aligned reference data,
so every record pointed at the same program in the same way. Fixing the
existing records was only half of it. I also designed the business processes
that kept the metadata complete going forward, by scaling enablement out to
the operations teams who logged program activity, so they captured the
expanded metadata the models needed as part of their normal work.

### Recommendations in context

On top of the cleaned data, I led the application design team for the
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

- **Data quality:** about **75%** improvement in record-level data quality in
  the targeted engagement programs.
- **Models unblocked:** the cleaned metadata and reference data were the
  prerequisite for training and deploying the suite's algorithms, which
  produced proactive health insights and engagement recommendations across the
  customer base.
- **Trust:** explanations built from stencils and tokens drove a **15%**
  increase in CSAT scores.

## My role

I was Director of Solution Architecture for Data Management and Data Science
Products. I architected the metadata catalog and its supporting processes, led
the design team for the recommendations app, and wrote and tuned the Python
that produced the model explanations. The lesson I took from it, that a
recommendation engine is only as trustworthy as the metadata feeding it, is
the thread through
[My Background](/blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/).
