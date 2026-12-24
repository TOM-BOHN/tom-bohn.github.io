---
title: Technical Health Score
summary: An explainable 0–100 health score for every Salesforce implementation, built from petabyte-scale platform telemetry. Customers who moved from Fair to Excellent opened nearly 20x fewer support cases.
featured: "Customers who moved from Fair to Excellent opened nearly 20x fewer support cases."
theme: customer-success-score
status: shipped
role: Product and engineering lead; co-author of the engineering write-up
start: '2025'
end: '2025'
stack:
  - S3
  - Spark
  - SageMaker
  - dbt
  - Tableau
  - Snowflake
  - Apache Airflow
heroFigure: mission
figures:
  - id: mission
    src: 'https://engineering.salesforce.com/wp-content/uploads/2026/03/image_451a6a.png?w=1400'
    alt: 'Mission framework: Technical Health as a transparency layer that turns platform trust from sentiment into a measured engineering signal, with a continuous feedback loop toward customer independence'
    caption: Technical Health as a transparency layer, turning trust from a feeling into a measured signal customers can act on.
    credit: Salesforce Engineering
    source: 'https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
  - id: architecture
    src: 'https://engineering.salesforce.com/wp-content/uploads/2026/03/image_334785.png?w=1400'
    alt: 'Architecture for petabyte-scale telemetry: curated signals aggregated near the source and processed on an off-core analytics platform, isolated from customer workloads'
    caption: Curated signals, aggregated near the source and scored on an off-core analytics platform, so scoring never touches customer workloads.
    credit: Salesforce Engineering
    source: 'https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
  - id: pipeline
    src: 'https://engineering.salesforce.com/wp-content/uploads/2026/03/image_d57fe8.png?w=1400'
    alt: 'Signal qualification and explainable scoring pipeline: an actionability gate, then normalize, weight, and aggregate, with an audit trail from score to root cause'
    caption: The actionability gate and the explainable scoring pipeline, with an audit trail from score to root cause.
    credit: Salesforce Engineering
    source: 'https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
  - id: signal-detail
    src: 'https://prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com/00D30000000XsfGEAS/kA0Hx0000002uVx/ka0hi000000Kzwz/00NHx00000005DB-0EMHx00000XHj8z'
    alt: 'Technical Health signal detail for Apex CPU Time Out Errors showing score, value, benchmark, a twelve-month trend, and links to Proactive Monitoring and Scale Center'
    caption: A Technical Health signal in the Customer Success Score, with its value against a benchmark, its trend, and links into Proactive Monitoring and Scale Center.
    credit: Salesforce Help
    source: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
  - id: scale-center
    src: 'https://prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com/00D30000000XsfGEAS/kA0Hx0000002uVx/ka0hi000000Kzwz/00NHx00000005DB-0EMHx00000XHXW2'
    alt: 'Scale Center Start a New Analysis dialog with analysis type Concurrent Apex and a time window filled in'
    caption: Following a low scale signal opens a Scale Center investigation with the analysis type and time window already filled in.
    credit: Salesforce Help
    source: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
links:
  - label: 'Engineering Platform Trust: Cutting Customer Case Volume 20x with Petabyte-Scale Health Signals (Mar 2026)'
    url: 'https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
    archived: 'https://web.archive.org/web/20260811144204/https://engineering.salesforce.com/engineering-platform-trust-cutting-customer-case-volume-20x-with-petabyte-scale-health-signals/'
  - label: Dive Deeper and Improve Your Score (Technical Health calculation)
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
    archived: 'https://web.archive.org/web/20261202155754/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
  - label: 'Customer Success Score: Signals'
    url: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
    archived: 'https://web.archive.org/web/20261202153541/https://help.salesforce.com/s/articleView?language=en_US&id=000396263&type=1'
  - label: 'Customer Success Score: FAQs (Scale Center and Technical Health)'
    url: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
    archived: 'https://web.archive.org/web/20261202153624/https://help.salesforce.com/s/articleView?language=en_US&id=000396262&type=1'
related:
  - label: Customer Success Score (project)
    href: /projects/customer-success-score/
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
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

Technical Health is one of the three scored categories of the
[Customer Success Score](/projects/customer-success-score/), Salesforce's
0–100 measure of customer success for Success Plan customers. It carries 30% of
the overall score, next to Product Adoption (50%) and Customer Expertise (20%),
and refreshes **weekly**, faster than the monthly categories. It covers the
core platform clouds today; Commerce Cloud, Marketing Cloud Engagement and
Personalization, MuleSoft, and Tableau are scored without it.

## The problem

Trust in a platform usually comes down to how it feels. That sentiment shows up
too late to help, often only once a customer has opened an escalation. Technical
Health makes trust a measured engineering signal, so customers can find and fix
problems on their own before they become support cases.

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
raw data only briefly. Rather than ingest everything, Technical Health curates
signals around the most common sources of pain: limits, errors, and security
gaps. Aggregation runs close to the source to shrink volume early. All
analytics run on an off-core data platform, isolated from live transactional
systems, so scoring never competes with customer workloads.

{{figure:architecture}}

### Only score what the customer can fix

A score is only useful if the customer can act on it. Technical Health uses a
shared-responsibility model to separate customer configuration from platform
behavior. Every signal must pass an **actionability gate**: if a customer can't
fix it through code or configuration, it doesn't count against their score.

### Explainable by design

The model favors explainability over raw predictive power, so it uses a
transparent three-stage pipeline instead of a neural network:

1. **Normalize** each signal onto a common scale using statistical
   distributions.
2. **Weight** signals by how well they predict real outcomes, using Partial
   Least Squares regression on historical data.
3. **Aggregate** with a simple weighted average.

Every top-level score can be traced back to the individual signals and root
causes behind it.

{{figure:pipeline}}

## What customers see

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
rest of the Customer Success Score: **Excellent** (61–100), **Good** (31–60),
and **Fair** (0–30).

{{figure:signal-detail}}

From a low scale signal, such as concurrent Apex errors or row-lock errors, a
customer can jump straight into **Scale Center** with a root-cause
investigation already filled in for that signal. The score becomes the front
door to the platform's diagnostic tools.

{{figure:scale-center}}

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

## My role

I designed the solution architecture for Technical Health, built its first
version, and moved it onto the modern data stack listed in the sidebar. I also
co-authored the Salesforce Engineering write-up with Sanjeevani Bhardwaj,
Ganesh Prasad, and Sukumar Surya. How I thought about building and valuing it
is in [Measuring Value for Data Products](/blog/measuring-value-for-data-products/)
and [My Background](/blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/).
