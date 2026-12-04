---
title: Rating the Risk of Every Salesforce User Permission with an LLM
summary: 'A Gemini pipeline that reads each of the 866 user permissions in a Salesforce org, writes a grounded plain-language description, rates its risk on a weighted eight-criterion rubric, and maps it to an admin category and a cloud, with the reasoning behind every score.'
theme: agentic-workflow
status: shipped
role: 'Sole author; design, prompts, and code'
start: 2025-04
end: '2025-05'
repo: TOM-BOHN/SFDC-User-Permissions-AI
hero: /images/projects/sfdc-user-permissions-ai/diagram.png
heroAlt: 'Diagram: 866 permissions pass through four Gemini prompts (description, risk rating, category, cloud) to produce one enriched row per permission, rated on five risk tiers from General to Mission Critical.'
stack:
  - Python
  - Google Gemini 2.0 Flash
  - Google Search grounding
  - pandas
  - Google Colab
links:
  - label: Security Center Metrics Reference
    url: 'https://help.salesforce.com/s/articleView?id=xcloud.security_center_metrics_reference.htm&type=5'
    archived: 'https://web.archive.org/web/20261203205915/https://help.salesforce.com/s/articleView?language=en_US&id=xcloud.security_center_metrics_reference.htm&type=5'
  - label: User Profile Permission Descriptions
    url: 'https://help.salesforce.com/s/articleView?id=000386319&type=1'
    archived: 'https://web.archive.org/web/20261203205957/https://help.salesforce.com/s/articleView?language=en_US&id=000386319&type=1'
  - label: 10 Crucial Salesforce Permissions You Should Not Assign to Users
    url: 'https://www.salesforceben.com/crucial-salesforce-permissions-you-should-not-assign-to-users/'
    archived: 'https://web.archive.org/web/20260209202925/https://www.salesforceben.com/crucial-salesforce-permissions-you-should-not-assign-to-users/'
related:
  - label: Auto-Tagging Salesforce Help Articles with Supervised NLP (project)
    href: /projects/supervised-nlp-sfdc-auto-classification/
  - label: Spec-Driven Writer's Room (project)
    href: /projects/spec-driven-writers-room/
---

## At a glance

- **What:** an LLM pipeline that enriches the raw list of Salesforce user
  permissions with a description, a risk rating, an admin category, and a
  cloud, each with the model's reasoning.
- **Input:** 866 permissions scraped from the permission set setup pages of two
  orgs (app and system permissions), plus reference lists from Salesforce Help
  and Salesforce Ben.
- **Model:** Gemini 2.0 Flash, with Google Search grounding for the
  descriptions.
- **Output:** one row per permission with structured scores and a short
  rationale, saved as CSV for analysis.

## The problem

A Salesforce org has hundreds of user permissions, and the setup page gives
most of them a one-line description, if any. Nine of the 866 had none at all.
To answer "who in this org can do something risky?" an admin has to know what
each permission actually unlocks, how much damage it could do, and which
product it belongs to. Salesforce's own guidance covers only a slice of the
list: Security Center tracks about 50 permissions, and community lists like
Salesforce Ben's "10 crucial permissions" cover the most obvious ones. The rest
are left to the admin.

## How it works

The notebook runs four enrichment stages over the same permission list. Each
stage is a versioned Markdown prompt template in `src/prompts/templates/` and a
Python module that sends one permission at a time, parses the JSON answer, and
batches the run.

| Stage | What the model returns | How it decides |
|---|---|---|
| Description | An expanded description, the related feature, and its cloud, with citations | Searches only `help.salesforce.com` and `salesforce.com`, then scores its own description for quality |
| Risk rating | A 1–5 tier (General, Controlled, Sensitive, Restricted, Mission Critical) | Scores eight weighted criteria from 1 to 5 and maps the weighted average to a tier |
| Category | One of 15 admin categories, or Unknown | Scores how well the permission matches each category on five criteria |
| Cloud | One of 19 clouds, or Unknown | Same match-scoring approach as the category stage |

### A rubric instead of a guess

The risk prompt asks the model to act as a security assessor and score each
permission on eight criteria before it picks a tier. The weights make the
reasoning explicit and repeatable:

| Criterion | Weight |
|---|---|
| Data sensitivity | 0.25 |
| Scope of impact | 0.20 |
| Configuration authority | 0.15 |
| External data exposure | 0.10 |
| Regulatory obligation | 0.10 |
| Segregation of duties | 0.10 |
| Auditability | 0.05 |
| Reversibility | 0.05 |

The weighted score maps to a tier (4.5 and up is Mission Critical, below 1.5 is
General), and the model must cite the criteria that drove its rating. The
prompt tells it to stay grounded in the description and Salesforce
documentation and not to invent capabilities. Because every criterion score
comes back as its own field, a reviewer can see *why* a permission landed in a
tier and challenge a single score instead of the whole answer.

### Categories that separate admin jobs

The category prompt defines 15 categories by who holds the power and what it
touches: General Admin, Security Admin, User Management Admin, Data Admin,
Import and Export, Agentforce, Einstein and AI, Report and Dashboard,
Developer, User Interface, Object Access, Data Cloud, CRM Analytics, Chatter
and Communities, and Shield and Event Monitoring. Each definition spells out
what belongs in it and what doesn't (Data Admin covers "View All Data", while
Import and Export covers Data Loader and report exports), so the model has a
boundary to reason about.

### Built to run unattended

Long runs hit API quotas, so calls retry automatically on rate-limit errors,
and batches save a checkpoint every ten records and can resume from the last
one. In the sample runs each permission took about 2.4 to 2.9 seconds per
stage.

## Results

On the sample runs the pipeline produced what a security review needs and the
setup page lacks. "Access Application Form-Related Functionality" came back as
*Controlled* (weighted score 2.2), with a rationale pointing at the personal
data that application forms can hold, and "Allows user access activations"
mapped to User Management Admin as a high match.

The samples also showed why the per-criterion scores matter: the same
permission rated *Controlled* (2.0) in one run and *General* (1.0) in another.
With every criterion stored separately, that drift is visible and measurable
instead of hidden in a single label. The project is a working prototype; the
next steps are a full run across all 866 permissions, repeated runs to measure
consistency, and a check of the ratings against Security Center's list and the
Salesforce Ben high-risk permissions.

## My role

I built this on my own: the scraper, the four prompt templates and their
rubrics, the Gemini client code, and the notebook. It follows the same idea as
my [Salesforce Help auto-tagging](/projects/supervised-nlp-sfdc-auto-classification/)
project, applied with an LLM instead of a trained classifier: turn messy
platform metadata into a consistent taxonomy someone can act on.
