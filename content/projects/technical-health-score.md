---
title: Technical Health Score
summary: >-
  The technical pillar of Salesforce's Customer Success Score: a data product
  that turns org telemetry into a health signal customers and Customer Success
  teams can act on.
theme: customer-success-score
status: active
role: Product and engineering lead
start: '2023-10'
stack:
  - S3
  - Spark
  - SageMaker
  - dbt
  - Tableau
  - Snowflake
  - Apache Airflow
related:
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

## What it is

The Customer Success Score (CSS) is Salesforce's 360-degree customer health
signal, distributed to every customer on a Customer Success plan. CSS has three
pillars. I led two of them: the **Technical Health Score (THS)** and **Product
Adoption Depth (PAD)**.

Customers don't buy THS directly. They receive it as part of a Success Plan
bundle, which is why measuring its value took a framework of its own.

## What I did

- Designed the solution architecture for THS and built the initial version.
- Migrated the score onto a modern data stack built on S3, Spark, SageMaker,
  dbt, and Tableau.
- Led the consolidation of four previously separate work-streams (product
  adoption breadth and depth, Technical Health Score, and customer expertise)
  into a single service-oriented architecture on Snowflake, dbt, and Apache
  Airflow.

## How value was measured

THS and PAD were sized with a three-way model: the market reach of the wrapper
that exposes them, the efficiency gains for Customer Success teams that use
them, and the reliability of the scores themselves. The write-up is in
[Measuring Value for Data Products](/blog/measuring-value-for-data-products/).
