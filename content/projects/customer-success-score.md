---
title: Customer Success Score
summary: Salesforce's 0–100 measure of how well a customer is succeeding on the platform, combining product adoption, customer expertise, and technical health into one self-service score.
theme: customer-success-score
status: shipped
start: '2024-01'
end: '2026-07'
role: Led the Technical Health and Product Adoption Depth components; consolidated the score's data pipelines
heroFigure: dashboard
figures:
  - id: dashboard
    src: 'https://res.cloudinary.com/hy4kyit2a/f_auto/fl_lossy/q_70/learn/modules/customer-success-score/learn-how-we-calculate-the-score/images/721016e075dbe4583145ef70a16db1db_kix.rvonezhdwmop.png'
    alt: 'Customer Success Score dashboard on Salesforce Help showing an overall score of 61, Excellent, with category scores for Product Adoption, Customer Expertise, and Technical Health'
    caption: The Customer Success Score dashboard on Salesforce Help, with the overall score and each category.
    credit: Trailhead
    source: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
  - id: category-detail
    src: 'https://res.cloudinary.com/hy4kyit2a/f_auto/fl_lossy/q_70/learn/modules/customer-success-score/learn-how-we-calculate-the-score/images/6d884b2c7ddf0129e6268b47474d1a39_kix.6t6hre3pe8rr.png'
    alt: 'Product Adoption detail page with a score gauge, a twelve-month score trend, and per-product scores and trends'
    caption: Drilling into a category shows its trend and a score for each product.
    credit: Trailhead
    source: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
  - id: signal-details
    src: 'https://prod-or-s3-cdssf-storage.s3.us-west-2.amazonaws.com/00D30000000XsfGEAS/kA0Hx0000002uXZ/ka0Hx000002Nh9Z/00NHx00000005DB-0EMHx00000KKbPh'
    alt: 'Sales and Service Cloud capability scores and a Signal Details table with value, benchmark, score, and score trend for each signal'
    caption: Each product breaks down into capabilities and scored signals, with the customer's value next to a benchmark.
    credit: Salesforce Help
    source: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
  - id: trending-signals
    src: 'https://res.cloudinary.com/hy4kyit2a/f_auto/fl_lossy/q_70/learn/modules/customer-success-score/learn-how-we-calculate-the-score/images/9d86608136608ab843c27c1bddaffec7_kix.213bb8phh1lr.png'
    alt: 'Trending Signals panel listing the biggest signal movers for Product Adoption, Customer Expertise, and Technical Health'
    caption: Trending Signals highlights the biggest movers since last month in each category.
    credit: Trailhead
    source: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
links:
  - label: Customer Success Score (module)
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score'
    archived: 'https://web.archive.org/web/20261202153236/https://trailhead.salesforce.com/content/learn/modules/customer-success-score'
  - label: Get to Know the Salesforce Customer Success Score
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/get-to-know-the-salesforce-customer-success-score'
    archived: 'https://web.archive.org/web/20260810223838/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/get-to-know-the-salesforce-customer-success-score'
  - label: Learn How We Calculate the Score
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
    archived: 'https://web.archive.org/web/20261202153356/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/learn-how-we-calculate-the-score'
  - label: Dive Deeper and Improve Your Score
    url: 'https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
    archived: 'https://web.archive.org/web/20261202155754/https://trailhead.salesforce.com/content/learn/modules/customer-success-score/dive-deeper-and-improve-your-score'
  - label: 'Customer Success Score: Overview'
    url: 'https://help.salesforce.com/s/articleView?id=000396261&type=1'
    archived: 'https://web.archive.org/web/20261202153501/https://help.salesforce.com/s/articleView?language=en_US&id=000396261&type=1'
  - label: 'Customer Success Score: Signals'
    url: 'https://help.salesforce.com/s/articleView?id=000396263&type=1'
    archived: 'https://web.archive.org/web/20261202153541/https://help.salesforce.com/s/articleView?language=en_US&id=000396263&type=1'
  - label: 'Customer Success Score: FAQs'
    url: 'https://help.salesforce.com/s/articleView?id=000396262&type=1'
    archived: 'https://web.archive.org/web/20261202153624/https://help.salesforce.com/s/articleView?language=en_US&id=000396262&type=1'
  - label: 'TSIA Takes: Salesforce and the Value of Customer Success (podcast, Jul 2024)'
    url: 'https://www.tsia.com/blog/podcast-salesforce-and-the-value-of-customer-success'
    archived: 'https://web.archive.org/web/20261202155923/https://www.tsia.com/blog/podcast-salesforce-and-the-value-of-customer-success'
  - label: Customer Success Score Overview (Salesforce Support video)
    url: 'https://www.youtube.com/watch?v=grMiFOg-HRw'
    archived: 'https://web.archive.org/web/20261202153714/https://www.youtube.com/watch?v=grMiFOg-HRw'
related:
  - label: Salesforce Health Insights (project)
    href: /projects/salesforce-health-insights/
  - label: Technical Health Score (project)
    href: /projects/technical-health-score/
  - label: Measuring Value for Data Products
    href: /blog/measuring-value-for-data-products/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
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

{{figure:category-detail}}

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

{{figure:signal-details}}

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
root-cause investigation. The
[Technical Health Score](/projects/technical-health-score/) page goes deeper.

## Using the score

Customers open the score from **My Success Plan** on Salesforce Help, pick an
org, and drill from the overall score into categories, subcategories, signal
groups, and products. A **Trending Signals** view highlights the biggest movers
since last month, and **Ask Agentforce** gives guidance tailored to the org's
weakest signals.

{{figure:trending-signals}}

The intended use is prioritization, not a perfect 100:

- Pick the signals that matter most to the business, and balance quick wins
  (for example, training that lifts Customer Expertise) against larger
  technical work that lifts Technical Health.
- Work the plan with the CSM, who can bring in coaching and other Success Plan
  services.
- Revisit regularly. Monthly categories refresh around the 15th of each month,
  so recent activity can take a cycle to show up.

## My role

I led two of the score's components, the
[Technical Health Score](/projects/technical-health-score/) and Product
Adoption Depth, and consolidated the score's separate data pipelines into one
platform. How I approached building and valuing them is in
[Measuring Value for Data Products](/blog/measuring-value-for-data-products/)
and [My Background](/blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/).

## What came next

In 2026 the score evolved into
[Salesforce Health Insights](/projects/salesforce-health-insights/), which
builds on the same telemetry but leads with ranked recommendations instead of a
score.
