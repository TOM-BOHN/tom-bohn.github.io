---
title: Predicting Human Preference Between Chatbot Answers
summary: 'Fine-tuned DeBERTa v3 on 57,477 Chatbot Arena battles to predict which of two LLM answers a person prefers; a deeper classifier head gave the best log loss (1.026) in 88 minutes, beating a doubled context window that took 6.5 hours.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-deep-learning-llm-classification-finetuning
start: 2025-10
end: 2025-10
stack:
  - Python
  - KerasNLP
  - DeBERTa v3
  - TensorFlow
  - Google Colab (A100)
  - Kaggle
hero: /images/projects/deep-learning-llm-classification-finetuning/deep-learning-llm-classification-finetuning-c153-1.png
heroAlt: 'Confusion matrix for the best model (Experiment 3) across model A wins, model B wins, and tie'
notebookFigures:
  - id: deep-learning-llm-classification-finetuning-c153-1
    alt: 'Confusion matrix for the best model (Experiment 3) across model A wins, model B wins, and tie'
  - id: deep-learning-llm-classification-finetuning-c52-4
    alt: 'Distribution of estimated tokens per example (prompt plus both responses): median 532, long right tail to 5,774'
links:
  - label: MsDS-deep-learning-llm-classification-finetuning on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learning-llm-classification-finetuning'
    archived: 'https://web.archive.org/web/20261203160309/https://github.com/TOM-BOHN/MsDS-deep-learning-llm-classification-finetuning'
  - label: 'Notebook: deep-learning-llm-classification-finetuning.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learning-llm-classification-finetuning/blob/main/deep-learning-llm-classification-finetuning.ipynb'
  - label: LLM Classification Finetuning (competition)
    url: 'https://www.kaggle.com/competitions/llm-classification-finetuning'
    archived: 'https://web.archive.org/web/20261123024254/https://www.kaggle.com/competitions/llm-classification-finetuning'
  - label: Presentation slides
    url: 'https://docs.google.com/presentation/d/1qr1GmFJZB9E0j1sSWFMlXNqUAlwLa5uhcH6i7ciHtHY/edit?usp=sharing'
    archived: 'https://web.archive.org/web/20261203160441/https://docs.google.com/presentation/d/1qr1GmFJZB9E0j1sSWFMlXNqUAlwLa5uhcH6i7ciHtHY/edit?usp=sharing#slide=id.p1'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A model that reads a prompt and two chatbot answers to it, then predicts which answer a person preferred: answer A, answer B, or a tie. It's trained on the Chatbot Arena dataset, where people compare two anonymous LLMs side by side and vote.

## Why it matters

Reinforcement learning from human feedback (RLHF) needs a lot of human judgments, and collecting them is slow and expensive. A model that predicts those judgments well can stand in for some of that labeling, which is one of the main bottlenecks in improving LLMs.

## How it works

- **Baseline:** the Kaggle starter model, a DeBERTa v3 extra-small encoder fine-tuned on prompt-plus-response pairs with a 512-token window, rebuilt as reusable functions that run on both Kaggle and Colab.
- **Exploring the data first** showed why context length matters: the median example is 532 tokens, so a 512-token window cuts off more than half of the inputs.

![Distribution of estimated tokens per example (prompt plus both responses): median 532, long right tail to 5,774](/images/projects/deep-learning-llm-classification-finetuning/deep-learning-llm-classification-finetuning-c52-4.png)

- **Three experiments building on the baseline:**
  1. AdamW with weight decay instead of Adam.
  2. A larger DeBERTa v3 small model with a 1,024-token window.
  3. A deeper, multi-layer classification head with dropout, keeping the 512-token window, with AdamW.
- Scored on validation log loss (the competition metric), accuracy, and F1.

## Results

| Model | Log loss | Accuracy | F1 | Training time |
|---|---|---|---|---|
| Baseline | 1.036 | 46.9% | 45.1% | 68 min |
| 1. AdamW | 1.038 | 46.2% | 44.2% | 61 min |
| 2. Larger context | 1.030 | 47.5% | 46.2% | 6.5 hours |
| **3. Deeper classifier** | **1.026** | **47.6%** | **46.7%** | **88 min** |

The deeper classifier head was the best model on every metric, and it got there in 88 minutes. Doubling the context window also helped, but it multiplied training time by almost six. For a three-way task where people often call it a tie, the gains are modest, and that's the takeaway: architecture changes paid off more than brute-force context, and fine-tuning an existing encoder is a practical way to model human preference. These scores are on the validation split only; submitting to Kaggle was left as a to-do, and the next steps are larger pretrained models and making better use of the A100.
