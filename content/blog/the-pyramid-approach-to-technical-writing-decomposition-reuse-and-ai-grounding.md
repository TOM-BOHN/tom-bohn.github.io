---
title: The Pyramid Approach to Technical Writing
subtitle: 'Decomposition, Reuse, and AI Grounding'
date: '2026-03-01'
excerpt: >-
  A framework for organizing technical and product documentation in four levels,
  from foundational frameworks to executive briefings. Each piece is a reusable
  part. AI and human readers can tailor your ground truth to any audience or
  situation.
dek: >-
  A framework for organizing technical and product documentation in four levels,
  from foundational frameworks to executive briefings. Each piece is a reusable
  part. AI and human readers can tailor your ground truth to any audience or
  situation. The key insight: decompose strategic asks into grounding
  components, then build the story from those raw materials.
mediumUrl: >-
  https://medium.com/@ThomasLBohn/the-pyramid-approach-to-technical-writing-decomposition-reuse-and-ai-grounding-788bb58c179f
heroImage: >-
  /images/blog/the-pyramid-approach-to-technical-writing-decomposition-reuse-and-ai-grounding/221775d8f0.jpg
heroAlt: The Pyramid Approach to Technical Writing
tags:
  - Technical Writing
  - Frameworks
  - AI & Agents
readingTime: 8
moreSections:
  - The Pyramid Framework
  - 'Level 1: Foundational Frameworks (The Base)'
  - 'Level 2: Artifacts'
  - 'Level 3: Strategy Documents'
  - 'Level 4: Executive Briefing (The Top)'
  - 'The Paradigm Shift: Outline Top-Down, Write Bottom-Up'
  - 'The Pyramid in Practice: A Worked Example'
  - Virtualizing Leadership Strategy
  - 6 Ways to Break the Pyramid (Failure Modes)
  - How You Know It Is Working
source: medium
---
## Executive Summary

How do you make technical writing reusable, consistent, and useful for both humans and AI?

Throughout my career, I have watched teams pour effort into one-off decks and documents that never connect to a single source of truth. When a stakeholder or an AI assistant asks “Why?” or “Where is the backup?”, there is rarely a clear path from the presentation slide to the underlying thinking. The result is duplicated work, inconsistent messaging, and AI agents that hallucinate because they cannot ground themselves in how you actually see the world.

The **Pyramid approach** fixes this by applying software-engineering principles of decomposition to technical writing. Documents are organized into four levels. At the base sit **foundational frameworks** (how you see the world). Next are **artifacts** (granular, specific deliverables like TDDs and PRDs). Above those sit **strategy documents** (high-level strategic views). At the top is the **executive briefing** (audience- and purpose-specific messaging).

Each layer serves as a reusable component. Readers and AI can drill one layer deeper whenever they need more detail. This structure virtualizes your leadership strategy, making it accessible to agents like Cursor and Copilot whenever they need to reason over your document structure or answer a complex question.

## The Problem: Docs That Don’t Stack

Over the last decade at Salesforce, we operated as a highly meeting-driven, face-to-face organization. I have created hundreds of strategy decks to speak to various leaders. We routinely move slides around from deck to deck, but we fail to recognize the consistent resources and descriptive information that power those facts.

What is broken might not even be the writing itself. Often, the failure lies in the directory structure and hierarchy for how we store content. We fail to recognize that the story we tell is fundamentally different from how we organize the knowledge powering that story. We tend to store knowledge like verbal storytelling, much like books sitting passively on a shelf. AI and reusable components require a completely different structure. They operate best when we break information down into specific problem-solving themes and frameworks.

With remarkable consistency, these conversations follow a familiar pattern. The documents do not stack.

- **They are Too High-Level**: Persuasive decks and one-pagers lack links to underlying evidence. When asked, “Why do we believe that?”, there is nothing concrete to point to.
- **They are Too Granular**: Teams generate hundreds of TDDs, PRDs, and architecture documents that never get summarized into a durable strategic view. Every executive briefing is built from scratch.

During the generative AI transformation of the last year, I asked myself a fundamental question: *What if we treated technical writing like software?* In software, we decompose systems into layers of abstraction. We do not build one giant blob of code per audience. We build reusable components and compose them. The same principle applies directly to documentation. If we break technical writing into linked levels, we achieve reuse, consistency, and a hierarchy that AI can navigate.

![Figure: The Problem: Docs That Don’t Stack](/images/blog/the-pyramid-approach-to-technical-writing-decomposition-reuse-and-ai-grounding/77434fc529.jpg)

*This is a summary. [Read the full article on Medium](https://medium.com/@ThomasLBohn/the-pyramid-approach-to-technical-writing-decomposition-reuse-and-ai-grounding-788bb58c179f).*
