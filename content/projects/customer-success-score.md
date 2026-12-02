---
title: Customer Success Score
summary: 'Salesforce''s 0–100 measure of how well a customer is succeeding on the platform, combining product adoption, customer expertise, and technical health into one self-service score.'
theme: customer-success-score
status: active
role: Led the Technical Health and Product Adoption Depth components; consolidated the score's data pipelines
links:
  - label: 'Trailhead: Customer Success Score (module)'
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score'
    archived: 'https://web.archive.org/web/20261202153236/https://trailhead.salesforce.com/content/learn/modules/customer-success-score'
  - label: 'Trailhead: Get to Know the Salesforce Customer Success Score'
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/get-to-know-the-salesforce-customer-success-score'
    archived: 'https://web.archive.org/web/20260810223838/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/get-to-know-the-salesforce-customer-success-score'
  - label: 'Trailhead: Learn How We Calculate the Score'
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
    archived: 'https://web.archive.org/web/20261202153356/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
  - label: 'Trailhead: Dive Deeper and Improve Your Score'
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
    archived: 'https://web.archive.org/web/20261202155754/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
  - label: 'Salesforce Help: Customer Success Score: Overview'
    url: 'https://help.salesforce.com/s/articleView?id=000396261&type=1'
    archived: 'https://web.archive.org/web/20261202153501/https://help.salesforce.com/s/articleView?language=en_US&id=000396261&type=1'
  - label: 'Salesforce Help: Customer Success Score: Signals'
    url: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
    archived: 'https://web.archive.org/web/20261202153541/https://help.salesforce.com/s/articleView?language=en_US&id=000396263&type=1'
  - label: 'Salesforce Help: Customer Success Score: FAQs'
    url: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
    archived: 'https://web.archive.org/web/20261202153624/https://help.salesforce.com/s/articleView?language=en_US&id=000396262&type=1'
  - label: 'TSIA Takes: Salesforce and the Value of Customer Success (podcast, Jul 2024)'
    url: 'https://www.tsia.com/blog/podcast-salesforce-and-the-value-of-customer-success'
    archived: 'https://web.archive.org/web/20261202155923/https://www.tsia.com/blog/podcast-salesforce-and-the-value-of-customer-success'
  - label: 'Salesforce Support: Customer Success Score Overview (video)'
    url: 'https://www.youtube.com/watch?v=grMiFOg-HRw'
    archived: 'https://web.archive.org/web/20261202153714/https://www.youtube.com/watch?v=grMiFOg-HRw'
related:
  - label: Technical Health Score (project)
    href: /projects/technical-health-score/
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
archive:
  - file: public/images/blog/measuring-value-for-data-products/839b68e8e4.jpg
    caption: Where hidden data products like THS and PAD sit behind the Success Plan wrapper
---

## At a glance

- **What:** one 0–100 score for how well a customer is succeeding with
  Salesforce, for each org (tenant), with a dashboard, trends, and
  recommendations.
- **Who sees it:** Signature Success Plan customers, self-service on Salesforce
  Help. Premier Success Plan customers review it with a Success Guide.
- **What it combines:** Product Adoption, Customer Expertise, and Technical
  Health, weighted 5 : 2 : 3.
- **Coverage:** dozens of products across Sales, Service, Platform, Industries,
  Marketing, Commerce, MuleSoft, Tableau, CRM Analytics, and Agentforce.

## Why it exists

Salesforce runs customer success, support, and training as one experience, with
the Customer Success Manager (CSM) coordinating across them. That model needs a
shared, objective view of each customer's health that everyone works from:
customers, partners, CSMs, and the account team. Salesforce's customer success
leadership has described tying incentives to customer health metrics, so the
score also aligns teams that would otherwise optimize for different things.

The score is framed as **joint accountability**. Customers get a self-service
view of where they stand, and Salesforce gets a common language for business
goals, metrics, and KPIs with them.

## How the score is built

### Categories

| Category | Measures | Weight | Refresh |
|---|---|---|---|
| Product Adoption | Use of licenses, credits, and features across products | 50% | Monthly |
| Customer Expertise | Engagement with learning resources, Success Plan features, and certifications | 20% | Monthly |
| Technical Health | Health of the implementation across five pillars | 30% | Weekly |
| Product Outcomes (beta) | Adoption paths tied to business outcomes | Not scored | Weekly |

Where Technical Health isn't available yet (Commerce Cloud, Marketing Cloud
Engagement and Personalization, MuleSoft, Tableau), the overall score uses
Product Adoption and Customer Expertise alone, at 5 : 2 (roughly 70% / 30%).

### Signals

Each category is built from **signals**: individual metrics scored 0–100
against Salesforce best practices. The model is *absolute*: a signal reflects
the customer's own activity and year-over-year trend, not a ranking against
others, though customers can optionally compare themselves with anonymous peers
of similar size. There are four kinds of signal:

1. **Ratio:** a clear numerator over a denominator. 67% of licenses activated
   scores 67.
2. **Growth:** this period against a 12-month baseline, multiplied by 50. A
   value 1.22x the 12-month average scores 61; 0.88x scores 44.
3. **Indicator:** whether something was done, or how recently. An annual review
   in the last 12 months scores 100; none scores 0. Recurring reviews can step
   0 / 50 / 100.
4. **Technical Health:** pillar-specific models, described below and in the
   [Technical Health Score](/projects/technical-health-score/) project.

### Score bands

| Band | Range | Meaning |
|---|---|---|
| Excellent | 61–100 | Strong performance |
| Good | 31–60 | Adequate, with room to optimize |
| Fair | 0–30 | Needs improvement |

The same bands apply to every signal, category, and the overall score.

## Technical Health inside the score

Technical Health covers five pillars: **Security, Efficiency, Customization,
Observability, and Operational Excellence**. Each uses the scoring model that
fits it:

- **Security:** whether key security features are enabled.
- **Efficiency:** error metrics (for example, days without errors) and average
  performance over the month.
- **Customization:** enablement and recency measures.
- **Observability:** enablement measures.
- **Operational Excellence:** enablement plus continuous configuration measures.

Signals tied to Proactive Monitoring alerts start at 100 and lose points for
threshold breaches (Exhaust, Critical, Warning) or for patterns that suggest a
problem below the threshold. Low scale signals, such as concurrent Apex errors
or row-lock errors, link straight into **Scale Center** with a pre-filled
root-cause investigation.

## Using the score

Customers open the score from **My Success Plan** on Salesforce Help, pick an
org, and drill from the overall score into categories, subcategories, signal
groups, and products. A **Trending Signals** view highlights the biggest movers
since last month, and **Ask Agentforce** gives guidance tailored to the org's
weakest signals.

The intended use is prioritization, not a perfect 100:

- Pick the signals that matter most to the business, and balance quick wins
  (for example, training that lifts Customer Expertise) against larger
  technical work that lifts Technical Health.
- Work the plan with the CSM, who can bring in coaching and other Success Plan
  services.
- Revisit regularly. Monthly categories refresh around the 15th of each month,
  so recent activity can take a cycle to show up.

## What I did

- Led two of the score's components: the **Technical Health Score** (see its
  [project page](/projects/technical-health-score/)) and **Product Adoption
  Depth**.
- Led the consolidation of four previously separate work-streams (product
  adoption breadth and depth, Technical Health Score, and customer expertise)
  into a single service-oriented architecture on Snowflake, dbt, and Apache
  Airflow.
- Built the value case for these hidden data products. Customers receive them
  inside the Success Plan rather than buying them directly. See
  [Measuring Value for Data Products](/blog/measuring-value-for-data-products/).

## Sources

Summarized from Salesforce's public documentation and coverage. Each link in the
sidebar has an archived copy.

- Trailhead module *Customer Success Score* (three units).
- Salesforce Help articles 000396261 (Overview), 000396263 (Signals), and
  000396262 (FAQs).
- TSIA, *TSIA Takes: Salesforce and the Value of Customer Success*, July 2024:
  Thomas Lah with Jim Roth, President of Customer Success at Salesforce.
- Salesforce Support, *Customer Success Score Overview* (YouTube, September
  2026).
