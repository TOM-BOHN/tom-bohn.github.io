---
title: Technical Health Score
summary: 'An explainable 0–100 health score for every Salesforce implementation, built from petabyte-scale platform telemetry. Customers who moved from Fair to Excellent opened nearly 20x fewer support cases.'
theme: customer-success-score
status: active
role: Product and engineering lead; co-author of the engineering write-up
start: 2023-10
stack:
  - S3
  - Spark
  - SageMaker
  - dbt
  - Tableau
  - Snowflake
  - Apache Airflow
links:
  - label: 'Engineering Platform Trust: Cutting Customer Case Volume 20x (Salesforce Engineering, Mar 2026)'
    url: 'https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
    archived: 'https://web.archive.org/web/20260811144204/https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
  - label: 'Trailhead: Dive Deeper and Improve Your Score (Technical Health calculation)'
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
    archived: 'https://web.archive.org/web/20261202155754/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
  - label: 'Salesforce Help: Customer Success Score: Signals'
    url: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
    archived: 'https://web.archive.org/web/20261202153541/https://help.salesforce.com/s/articleView?language=en_US&id=000396263&type=1'
  - label: 'Salesforce Help: Customer Success Score: FAQs (Scale Center and THS)'
    url: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
    archived: 'https://web.archive.org/web/20261202153624/https://help.salesforce.com/s/articleView?language=en_US&id=000396262&type=1'
related:
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
archive:
  - file: public/images/blog/measuring-value-for-data-products/ea3f8cd0b3.jpg
    caption: The three-way model used to size the value of THS and PAD
  - file: public/images/blog/measuring-value-for-data-products/839b68e8e4.jpg
    caption: Where hidden data products like THS sit behind the Success Plan wrapper
---

## At a glance

- **What:** a single 0–100 score for the technical health of a customer's
  Salesforce implementation, with a path from the score down to each root cause.
- **Who uses it:** customers on a Success Plan, and the Customer Success teams
  that work with them.
- **Scale:** built from petabytes of platform telemetry across UI activity, API
  traffic, and security configuration.
- **Outcome:** customers who raised their score from Fair to Excellent opened
  nearly **20x fewer** support cases, at roughly **35x lower** support cost.

## Where it fits

The Customer Success Score (CSS) is Salesforce's 360-degree customer health
signal, delivered to every customer on a Success Plan. CSS has three pillars. I
led two of them: the **Technical Health Score (THS)** and **Product Adoption
Depth (PAD)**.

Customers don't buy THS directly. They receive it inside the Success Plan
bundle, which is why measuring its value took a framework of its own (covered
below). The [Customer Success Score](/projects/customer-success-score/) project
covers the full score.

## The problem

Trust in a platform usually comes down to how it feels. That sentiment shows up
too late to help, often only once a customer has opened an escalation. The goal
of THS was to make trust a measured engineering signal, so customers could find
and fix problems on their own before those problems became support cases.

## How the score works

### One taxonomy for every customer

Customers differ widely in industry, architecture, and which clouds they use.
To score them all on one scale, every signal maps to one of five pillars:

1. **Security**
2. **Efficiency**
3. **Operational Excellence**
4. **Customization**
5. **Observability**

Signals are normalized to a common 0–100 scale against the distribution of
peers of similar size and complexity, so a large, complex org isn't penalized
for being large and complex.

### Curate signals instead of ingesting everything

The raw telemetry lives across many databases and logs, and some sources keep
raw data only briefly. Rather than ingest everything, the team curated signals
around the most common sources of pain: limits, errors, and security gaps.
Aggregation runs close to the source to shrink volume early. All analytics run
on an off-core data platform, isolated from live transactional systems, so
scoring never competes with customer workloads.

### Only score what the customer can fix

A score is only useful if the customer can act on it. THS uses a
shared-responsibility model to separate customer configuration from platform
behavior. Every signal must pass an **actionability gate**: if a customer can't
fix it through code or configuration, it doesn't count against their score.

### Explainable by design

The model favors explainability over raw predictive power. That meant a
transparent three-stage pipeline instead of a neural network:

1. **Normalize** each signal onto a common scale using statistical
   distributions.
2. **Weight** signals by how well they predict real outcomes, using Partial
   Least Squares regression on historical data.
3. **Aggregate** with a simple weighted average.

Every top-level score can be traced back to the individual signals and root
causes behind it.

## What customers see

Inside the Customer Success Score, Technical Health carries 30% of the overall
score (Product Adoption 50%, Customer Expertise 20%) and refreshes **weekly**,
faster than the monthly adoption and expertise categories. It currently covers
core platform clouds. Commerce Cloud, Marketing Cloud Engagement and
Personalization, MuleSoft, and Tableau are scored without it.

Each pillar uses the scoring model that suits its signals:

| Pillar | How signals are scored |
|---|---|
| Security | Whether key security features are enabled |
| Efficiency | Error metrics (such as days without errors) and average performance over the month |
| Customization | Enablement and recency |
| Observability | Enablement |
| Operational Excellence | Enablement plus continuous configuration measures |

Signals backed by Proactive Monitoring alerts start at 100 and lose points
for threshold breaches (Exhaust, Critical, Warning) or for patterns that point
to a problem before a threshold trips. Scores fall into the same bands as the
rest of CSS: **Excellent** (60–100), **Good** (31–60), and **Fair** (0–30).

From a low scale signal, such as concurrent Apex errors or row-lock errors, a
customer can jump straight into **Scale Center** with a root-cause
investigation already filled in for that signal. The score becomes the front
door to the platform's diagnostic tools.

## Results

- **Validated against outcomes:** back-testing showed that customers with low
  scores have more high-severity incidents and higher support costs.
- **Fewer cases:** customers who improved from Fair to Excellent opened nearly
  20x fewer cases, at roughly 35x lower support cost.
- **Faster diagnosis:** internal data-gathering for customer health reviews
  dropped from weeks to hours.
- **History customers can use:** customers see 12 months of curated health
  history, which supports proactive refactoring ahead of peak seasons.
- **Built into Customer Success:** the score triggers proactive engagement,
  moving the relationship from reacting to incidents toward preventing them.

## What I did

- Designed the solution architecture for THS and built the initial version.
- Migrated the score onto a modern data stack built on S3, Spark, SageMaker,
  dbt, and Tableau.
- Led the consolidation of four previously separate work-streams (product
  adoption breadth and depth, Technical Health Score, and customer expertise)
  into a single service-oriented architecture on Snowflake, dbt, and Apache
  Airflow.
- Co-authored the Salesforce Engineering write-up of the system with Sanjeevani
  Bhardwaj, Ganesh Prasad, and Sukumar Surya.

## How value was measured

THS and PAD were sized with a three-way model: the market reach of the wrapper
that exposes them, the efficiency gains for Customer Success teams that use
them, and the reliability of the scores themselves. The write-up is in
[Measuring Value for Data Products](/blog/measuring-value-for-data-products/).

## Sources

Each link in the sidebar has an archived copy.

- *Engineering Platform Trust: Cutting Customer Case Volume 20x with
  Petabyte-Scale Health Signals*, Salesforce Engineering blog, March 2026, by
  Sanjeevani Bhardwaj, Ganesh Prasad, Sukumar Surya, and Thomas Bohn. The
  architecture and results above are summarized from it; its diagrams are in
  the original article.
- Trailhead, *Dive Deeper and Improve Your Score* (Technical Health
  calculation), and Salesforce Help articles 000396263 (Signals) and 000396262
  (FAQs: Scale Center and THS).
- [Measuring Value for Data Products](/blog/measuring-value-for-data-products/)
- [My Background](/blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/)
