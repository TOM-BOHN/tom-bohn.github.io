---
title: 'Mapping the Conversation around Nike, Adidas, and Lululemon'
summary: 'Network analysis of about 150,000 tweets mentioning Nike, Adidas, and Lululemon: who the brand ambassadors and cross-brand influencers are, and which topics each brand owns. Nike''s LeBron launch and shoe technologies stood out; the words all three shared were generic.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5800 Network Analysis for Marketing Analytics
repo: TOM-BOHN/MsDS-marketing-network-analysis
start: 2023-10
end: 2023-10
stack:
  - Python
  - NetworkX
  - NLTK
  - Pyvis
  - Twitter API
links:
  - label: MsDS-marketing-network-analysis on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-marketing-network-analysis'
    archived: 'https://web.archive.org/web/20261203161324/https://github.com/TOM-BOHN/MsDS-marketing-network-analysis'
  - label: 'Notebook: marketing_network_analysis.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-marketing-network-analysis/blob/main/marketing_network_analysis.ipynb'
    archived: 'https://web.archive.org/web/20261203161409/https://github.com/TOM-BOHN/MsDS-marketing-network-analysis/blob/main/marketing_network_analysis.ipynb'
  - label: Presentation slides
    url: 'https://docs.google.com/presentation/d/19MQawtFQv2sK_VZn0lhSueZuIDgawSz26zmG6LZdNik/edit?usp=sharing'
    archived: 'https://web.archive.org/web/20261203161532/https://docs.google.com/presentation/d/19MQawtFQv2sK_VZn0lhSueZuIDgawSz26zmG6LZdNik/edit?usp=sharing#slide=id.g21eab610398_0_761'
  - label: NetworkX
    url: 'https://networkx.org/'
    archived: 'https://web.archive.org/web/20261125042311/https://networkx.org/'
  - label: 'Twitter API v1.1: Search Tweets'
    url: 'https://developer.twitter.com/en/docs/twitter-api/v1/tweets/search/api-reference/get-search-tweets'
    archived: 'https://web.archive.org/web/20261203161705/https://docs.x.com/overview'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
hero: /images/projects/marketing-network-analysis/marketing_network_analysis-c108-m1.png
heroAlt: 'Word clusters Nike owns: its LeBron launch (brilliant, innovation), shoe technologies (Air, Flyknit, VaporMax), and a Topps baseball-card giveaway'
notebookFigures:
  - id: marketing_network_analysis-c108-m1
    alt: 'Word clusters Nike owns: its LeBron launch (brilliant, innovation), shoe technologies (Air, Flyknit, VaporMax), and a Topps baseball-card giveaway'
---

## What it is

A marketing analysis of three competing athletic-wear brands built as graphs instead of tables. One graph links Twitter users who mention each other and the brands; another links words that appear together in tweets.

## Why it matters

Social conversation is a network: who talks about a brand, who they influence, and which ideas travel together. Seeing it as a graph answers questions that counts can't, such as who a brand should reward as an ambassador, who reaches fans of every brand at once, and which product attributes customers already associate with one brand and not the others.

## How it works

- **Data:** about 150,000 English-language tweets from the US over 93 days, each @-mentioning Nike, Adidas, or Lululemon, from the Twitter search API.
- **Mention network:** a directed, weighted graph of who mentions whom, with subgraphs per brand. Centrality finds the most connected users; users linked to several brands are the "bridgers."
- **Semantic network:** NLTK cleans and tokenizes the tweets, then words that co-occur become linked nodes, so clusters of words show topics of conversation.
- **Exploration:** NetworkX for the analysis and Pyvis for interactive graph views.

## Results

- **Brand ambassadors:** each brand has a different kind of central voice: a sneaker-deals influencer for Nike, a celebrity for Adidas, and a golf magazine for Lululemon, which suggests a marketing partnership.
- **Bridgers:** a few accounts talk about all three brands, from a fashion-trade outlet with millions of followers to a uniform-design influencer: people already invested in the whole category.
- **Conversation clusters:** the tightest clusters covered LeBron James and Jordan shoe releases, an Xbox gear giveaway, travel bookings, criticism of forced-labor practices, and general enthusiasm for athletic shoes.
- **What each brand owns:** Nike's strongest clusters were its LeBron launch (praised as innovative), its trademarked shoe and fabric technologies, and a trading-card promotion.
- **Shared ground:** the words that bridge all three brands are generic: positive sentiment, timing, shopping, and customer service. Those are the attributes to avoid leaning on in advertising, because they don't set a brand apart.

Lululemon was talked about much less on Twitter than Nike and Adidas, so its picture is thinner.
