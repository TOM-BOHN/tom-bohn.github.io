---
title: Success Program Metadata Catalog
summary: 'A governed catalog of Customer Success engagement programs: one master definition per program, aligned reference data, and capture processes at the source that improved record-level data quality by 75% and unblocked Salesforce''s first customer health models.'
theme: data-management-best-practices
status: shipped
role: Director, Solution Architecture; architected the catalog and its business processes
start: '2019-12'
end: '2020-09'
hero: /images/projects/success-program-metadata-catalog/diagram.png
heroAlt: 'Diagram: engagement program records logged by operations with missing and inconsistent metadata are matched to one governed master definition per program with aligned reference data; operations teams capture the expanded metadata when they log activity; the result is 75% better record-level data quality, which unblocked the Customer Health Intelligence models.'
stack:
  - Master data management
  - Metadata management
  - Reference data management
  - Data quality
  - Salesforce
related:
  - label: Customer Health Intelligence and the Success Program Recommendations App (project)
    href: /projects/customer-health-intelligence/
  - label: Data Governance and Data Management Maturity at Salesforce (project)
    href: /projects/data-governance-and-dmm/
  - label: 'My Background: Ten Years at the Intersection of Product, Architecture, and Engineering'
    href: /blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/
---

## At a glance

- **What:** a metadata catalog, run as a data product, for the engagement
  programs Customer Success delivers to its customers: one governed master
  definition of each program, aligned reference data, and the business
  processes that keep the source records complete.
- **Who it served:** the data science team that needed clean program data to
  train models, and the operations teams who record program activity.
- **Outcome:** about **75%** better record-level data quality in the targeted
  programs, which unblocked the models behind
  [Customer Health Intelligence](/projects/customer-health-intelligence/).

## Where it fits

This was one of the strategic data management projects of the
[Customer Success data governance program](/projects/data-governance-and-dmm/),
and the data foundation for
[Customer Health Intelligence](/projects/customer-health-intelligence/), the
application suite that turned that data into recommendations. This page covers
the data side; the application has its own page.

## The problem

Customer Success runs engagement programs for its customers, and the data
science team wanted to learn which programs moved customer health. The records
of those programs, logged by operations teams in the source systems, had gaps
in their metadata and reference data. With no reliable way to tell which
program a customer had actually received, the models couldn't be trained.

Cleaning the existing records once would not have been enough. As long as new
records were captured the same way, the gaps would come back.

## How it works

### One master definition per program

I architected the catalog as a data product: a single governed definition of
each engagement program, so every record pointed at the same program in the
same way. That is master data management applied to a small but important
domain. The catalog, not each team's spreadsheet or naming habit, became the
authority on what a program was.

### Aligned reference data

The values that describe a program were aligned to shared reference data, so a
program recorded by one team could be compared with the same program recorded
by another, and the data science team could group and join records reliably.

### Fix it at the source

The lasting fix was in the business process, not the data. I designed the
processes, and scaled enablement out to the operations teams who log program
activity, so that they captured the expanded metadata the models needed as
part of their normal work. New records arrived complete instead of being
repaired downstream.

## Results

- **Data quality:** about **75%** improvement in record-level data quality in
  the targeted engagement programs.
- **Models unblocked:** resolving the metadata and reference data gaps was the
  prerequisite for training and deploying the algorithms of the
  [Customer Health Intelligence](/projects/customer-health-intelligence/)
  suite, which produced proactive health insights and engagement
  recommendations for Salesforce's roughly **$20B** customer base.
- **Durable:** because the capture processes changed at the source, the quality
  held for new records, not just the ones that were cleaned.

## My role

I was Director of Solution Architecture for Data Management and Data Science
Products. I architected the catalog, aligned its reference data, and designed
the business processes and enablement that kept the source data complete. The
lesson I took from it, that a model is only as trustworthy as the metadata
feeding it, is the thread through
[My Background](/blog/my-background-ten-years-at-the-intersection-of-product-architecture-and-engineering/).
