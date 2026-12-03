---
title: Finding Wellness Articles for Contextual Advertising
summary: 'A DistilBERT classifier that finds health and wellness news for a wellness brand''s ad placements, beating the target on recall (94.6% vs. 89%) with precision and F1 above 90%.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
course: DTSA 5798 Supervised Text Classification for Marketing Analytics
repo: TOM-BOHN/MsDS-marketing-text-classification
start: 2023-09
end: 2023-09
stack:
  - Python
  - ktrain
  - DistilBERT
  - TensorFlow
  - Hugging Face Transformers
hero: /images/projects/marketing-text-classification/marketing_text_classification-c92-1.png
heroAlt: 'The model''s predicted probability for true wellness articles (all wellness articles in the dataset, including training data), almost all near 1.0'
notebookFigures:
  - id: marketing_text_classification-c92-1
    alt: 'The model''s predicted probability for true wellness articles (all wellness articles in the dataset, including training data), almost all near 1.0'
  - id: marketing_text_classification-c29-1
    alt: 'The 20 largest of 41 HuffPost categories, with Wellness and Healthy Living highlighted'
links:
  - label: MsDS-marketing-text-classification on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-marketing-text-classification'
    archived: 'https://web.archive.org/web/20261203162551/https://github.com/TOM-BOHN/MsDS-marketing-text-classification'
  - label: 'Notebook: marketing_text_classification.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-marketing-text-classification/blob/main/marketing_text_classification.ipynb'
    archived: 'https://web.archive.org/web/20261203162702/https://github.com/TOM-BOHN/MsDS-marketing-text-classification/blob/main/marketing_text_classification.ipynb'
  - label: Presentation slides
    url: 'https://docs.google.com/presentation/d/1BZGyeEuisYugheSnQGIpPwpbeDQ205HmnHk6fI6f2y8/edit?usp=sharing'
    archived: 'https://web.archive.org/web/20261203162755/https://docs.google.com/presentation/d/1BZGyeEuisYugheSnQGIpPwpbeDQ205HmnHk6fI6f2y8/edit?usp=sharing#slide=id.g21eab610398_0_761'
  - label: 'News Category Dataset (HuffPost headlines, 2012 to 2018)'
    url: 'https://drive.google.com/file/d/1jnucfZWLPmxG4UzPtgd-dRe_Z9tPo60V/view?usp=sharing'
  - label: ktrain
    url: 'https://github.com/amaiya/ktrain'
    archived: 'https://web.archive.org/web/20260626060637/https://github.com/amaiya/ktrain'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A deep learning model that reads a news headline and short description and predicts whether the story is about health and wellness, so a media buyer can place a wellness brand's ads next to the right articles.

## Why it matters

Contextual advertising places ads by what a page is about rather than who's reading it. In the project's scenario, a wellness device maker asks its media-buying partner to find as many health and wellness articles as possible. Missing a relevant article is a lost placement, so the model is judged on recall: of the true wellness articles, how many it finds.

## How it works

- **Data:** about 200,000 HuffPost headlines from 2012 to 2018 across 41 categories, with Wellness and Healthy Living relabeled as the positive class.

  ![The 20 largest of 41 HuffPost categories, with Wellness and Healthy Living highlighted](/images/projects/marketing-text-classification/marketing_text_classification-c29-1.png)

- **Balancing:** sampled the data so wellness and non-wellness examples were even for training.
- **Model:** DistilBERT, a compact transformer, fine-tuned through ktrain (a wrapper around TensorFlow, Keras, and Hugging Face).
- **Tuning:** a learning-rate finder plot guided the choice; the final run trained with a maximum learning rate of 3e-5 and early stopping.
- **Explaining predictions:** ktrain's explainer highlights the words that push a headline toward or away from wellness.

## Results

Scored on 4,000 held-out validation headlines (balanced from a 40,000-headline sample, 20,000 per class):

| Metric | Target (expected baseline) | Model |
|---|---|---|
| **Recall** | 89% | **94.6%** |
| Precision | 85% | 91.4% |
| F1 | 87% | 93.0% |

The model beat every target, finding about 95% of wellness articles while keeping precision above 90%, so most placements it suggests are on-topic. The explanations show where it still slips: a story about the opioid epidemic scored 99% wellness on words like "prescriptions" and "overdose". Healthcare and drug-use coverage would need more examples to be told apart from wellbeing before a brand relied on it.
