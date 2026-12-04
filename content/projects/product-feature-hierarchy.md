---
title: Product Feature Hierarchy and Product Adoption Depth
summary: 'A taxonomy that maps every Salesforce product feature to the customer job it serves, and the Adoption Depth score built on it, which measures how deeply a customer uses Sales Cloud and Service Cloud against similar customers.'
theme: customer-success-score
status: shipped
role: Architected the Product Feature Hierarchy; led Product Adoption Depth from solution architecture to production
start: '2023'
end: '2023'
stack:
  - Snowflake
  - dbt
  - Apache Airflow
  - Python
heroFigure: signal-details
figures:
  - id: signal-details
    src: 'https://prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com/00D30000000XsfGEAS/kA0Hx0000002uXZ/ka0Hx000002Nh9Z/00NHx00000005DB-0EMHx00000KKbPh'
    alt: 'Sales and Service Cloud capability scores and a Signal Details table with value, benchmark, score, and score trend for each signal'
    caption: 'Product Adoption in the Customer Success Score, broken down by product and capability, with each signal''s value next to a benchmark.'
    credit: Salesforce Help
    source: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
  - id: category-detail
    src: 'https://res.cloudinary.com/hy4kyit2a/f_auto/fl_lossy/q_70/learn/modules/customer-success-score/learn-how-we-calculate-the-score/images/6d884b2c7ddf0129e6268b47474d1a39_kix.6t6hre3pe8rr.png'
    alt: 'Product Adoption detail page with a score gauge, a twelve-month score trend, and per-product scores and trends'
    caption: 'The Product Adoption category, with its twelve-month trend and a score for each product.'
    credit: Trailhead
    source: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
links:
  - label: 'Customer Success Scorecard (CSS) Mini: open-source scoring code'
    url: 'https://github.com/salesforce/css-mini'
    archived: 'https://web.archive.org/web/20241013003144/https://github.com/salesforce/css-mini'
  - label: Learn How We Calculate the Score
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
    archived: 'https://web.archive.org/web/20261203220046/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
  - label: 'Customer Success Score: Signals'
    url: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
    archived: 'https://web.archive.org/web/20261203220131/https://help.salesforce.com/s/articleView?language=en_US&id=000396263&type=1'
related:
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: Auto-Tagging Salesforce Help Articles with Supervised NLP (project)
    href: /projects/supervised-nlp-sfdc-auto-classification/
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
---

## At a glance

- **What:** the **Product Feature Hierarchy (PFH)**, a taxonomy of Salesforce
  product content and features, and **Product Adoption Depth**, a score built
  on it that measures how much of a product a customer actually uses.
- **Where customers see it:** inside the Product Adoption category of the
  [Customer Success Score](/projects/customer-success-score/), which carries
  half of the overall score.
- **Scope:** Sales Cloud and Service Cloud, with adoption measured at the
  feature level against benchmark groups of similar customers.

## Where it fits

The Customer Success Score has three categories: Product Adoption (50%),
Customer Expertise (20%), and Technical Health (30%). I led two of the data
products underneath it: the
[Technical Health Score](/projects/technical-health-score/) and Product
Adoption Depth. As I describe in
[Measuring Value for Data Products](/blog/measuring-value-for-data-products/),
both are "hidden" data products: customers never buy them directly, but they
power what customers see in the score.

## The problem

Measuring adoption by licenses or logins says a customer is *on* the
platform, not how well they use it. Two customers with the same licenses can
use very different parts of Sales Cloud. To measure depth, you first need an
agreed list of everything a customer can use and a way to group it that means
something to the customer: a single view of everything a customer can
interact with on the platform.

## How it works

### One hierarchy for every feature

I architected the Product Feature Hierarchy as a data management solution: a
taxonomy that organizes Salesforce product content and features into feature
sets, maps them to the customer **jobs to be done** they serve, and rolls them
up to clouds. It gives one view of everything a customer can interact with on
the platform, so product content and adoption data point at the same feature
in the same way.

The public Product Adoption view follows the same kind of shape: each product
breaks into capabilities, and each capability into scored signals, with the
customer's value next to a benchmark.

{{figure:signal-details}}

### Adoption depth, not just breadth

On top of the hierarchy, I designed and engineered the adoption features and
data science models for Sales Cloud and Service Cloud. Adoption is measured at
the lowest level of the hierarchy, the smallest piece of functionality a
customer can actually use, so the score reflects what customers do with a
product rather than whether they activated its licenses. Each customer's
adoption is compared *against benchmark groups* of similar customers. Across
the Customer Success Score, benchmarks aren't a single fixed goal: a model
learns from historical distributions what an "Excellent" target looks like for
a customer of a given size and tenure. The models were
tuned for one goal: make the score a better predictor of attrition risk and
other negative outcomes, so a low score is a reason to act.

{{figure:category-detail}}

### From architecture to production

I led Product Adoption Depth from solution architecture through the software
and data engineering to bring it to production. It runs on the same unified
platform as the rest of the Customer Success Score: four previously separate
workstreams (adoption breadth, adoption depth, Technical Health, and customer
expertise) consolidated onto Snowflake, dbt, and Airflow, with features and
models defined in configuration files so they can change without new code.

## Results

- **A single feature taxonomy** for Sales Cloud and Service Cloud, used by the
  adoption models and the score customers see.
- **Adoption measured at the feature level** against benchmark groups, tuned
  to predict attrition risk.
- **One platform instead of four:** consolidating the score's workstreams is
  estimated to cut duplicate engineering by more than half.

Salesforce has also published a miniature version of the score's scoring
code as open source,
[css-mini](https://github.com/salesforce/css-mini): a Python package that
scores numeric signals and rolls them up through a hierarchy, with Terraform
and a step-by-step tutorial for building your own version.

## My role

I architected the Product Feature Hierarchy, designed the adoption features
and models, and led Product Adoption Depth from architecture to production. I
used the same three levels in coursework: my
[Salesforce Help auto-tagging](/projects/supervised-nlp-sfdc-auto-classification/)
project classifies articles by cloud, job to be done, and feature, the same
three levels the hierarchy uses.
