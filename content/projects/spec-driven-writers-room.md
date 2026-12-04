---
title: "Spec-Driven Writer's Room"
summary: 'A Git repository where whitepapers are code: 36 machine-readable rules, checklists, and a nine-phase agentic workflow turn rough diagrams and notes into finished framework articles in hours instead of weeks.'
theme: agentic-workflow
status: shipped
role: Sole author; designed the rules, workflow, and articles
start: '2025-12'
end: '2026-03'
repo: TOM-BOHN/thomas-bohn-articles
hero: /images/blog/the-spec-driven-writing-framework/80cb96887b.png
heroAlt: 'The Spec-Driven Writing Framework: four steps in a row (Specification, Development, Validation, Iteration) with a loop from Iteration back that refines content and updates standards'
stack:
  - Git and GitHub
  - Markdown
  - Cursor rules
  - AI agents
related:
  - label: 'The Spec-Driven Writing Framework'
    href: /blog/the-spec-driven-writing-framework/
  - label: 'The Pyramid Approach to Technical Writing'
    href: /blog/the-pyramid-approach-to-technical-writing-decomposition-reuse-and-ai-grounding/
  - label: Rating the Risk of Every Salesforce User Permission with an LLM (project)
    href: /projects/sfdc-user-permissions-ai/
---

## At a glance

- **What:** a public GitHub repository that runs technical writing like a
  software project: specifications as rules, drafts as Markdown, reviews as
  diffs, and AI agents as collaborators.
- **Scale:** 36 agent rules in ten families (7 core, 29 adapted from my
  agentic development library), nine checklists, and a nine-phase
  content workflow, used to write ten whitepapers and their launch posts.
- **Outcome:** a framework article went from **weeks to hours**, with the same
  structure and voice in every piece.

## The problem

I had years of frameworks in fragments: slide diagrams, half drafts, voice
notes, things I explained the same way in every meeting. Each one took weeks to
turn into an article, so most never got written. Starting from a blank page
with a chat assistant didn't fix it either: the output was generic, and every
article sounded different.

## How it works

The fix was to treat writing the way I treat engineering: define what "good"
means before building, then build against it and check the result.

### Specifications as rules

What a good article looks like is written down as machine-readable rules in
`.cursor/rules/`, which both I and the agents follow. Six of them form the
core of the writing process:

| Rule | What it defines |
|---|---|
| Article structure | An eight-part shape: hook, introduction, elements, integration, application, measurement, conclusion, references |
| Voice and style | First-person and experiential, conversational but professional, problem-first openings |
| Framework development | Every framework needs an origin story, defined elements, a diagram, its sequence, failure modes, and how to measure it |
| Content workflow | The nine phases below |
| Session reflection | Capture what worked after each session and update the rules |
| Version control | Commit messages, versioning, and repository hygiene |

The repository started with seven rules written for it. I later brought in 29
more from my agentic software-development rule library and converted them to
the same format, for 36 in all. They cover neighboring jobs the same way:
compacting text, adding images, writing and reviewing the rules themselves,
solution architecture (C4 diagrams, repo discovery), requirements, and plans.
Several come in writer and reviewer pairs, so an agent that drafts is checked
by one that reviews.

### A nine-phase workflow

Each article moves through the same phases, with a checklist for each:
research, gather artifacts, outline, draft, revise, condense, polish, template
check, and final review. The second phase is the important one: no article
starts from a blank page. The agent starts from my diagrams, notes, and earlier
whitepapers, which show it what my writing sounds like.

### Diffs, not chat

Articles are Markdown files in Git. Every agent edit shows up as a diff I can
accept or reject line by line, and the commit history records how each piece
evolved. Planning work lives in the repository too: the Pyramid Approach
article, for example, has its interview answers, naming workshop, outline, and
pre-publication check under `plans/`.

### The system improves itself

After each session the reflection rule asks what went wrong and which rule or
checklist should change. Each finished article also becomes reference material
for the next, so quality compounds instead of resetting.

### The same pattern at work

The approach didn't stay in this repository. With my engineering team I took
the same path over about a year: AI autocomplete and lookups first, then
shared rules checked into our repositories, then agents with specialized
subagents (for example, for dbt development), each backed by skills that point
at worked examples. We packaged it as a plugin any repository can install. The
lesson matched the writing work: agents need far more explicit process than
people do. Checklists, templates, and standards that would feel excessive for
a person are exactly what make an agent reliable.

## Results

- **Speed:** articles that used to take weeks now take hours.
- **Output:** ten whitepapers and four shorter "ground truth" pieces, with
  launch posts for nine of the whitepapers. Seven are published on Medium and on this
  site's [blog](/blog/).
- **Consistency:** every article follows the same structure and voice, because
  the agent is held to the same written standard every time.

## My role

I designed the framework, wrote the core rules and checklists, adapted the
imported ones, and wrote the articles with agents in the loop. The full method, including the failure modes
and how to set up your own version, is in
[The Spec-Driven Writing Framework](/blog/the-spec-driven-writing-framework/).
The same approach of explicit specs, rubrics, and reviewable output shapes my
[permission-rating pipeline](/projects/sfdc-user-permissions-ai/).
