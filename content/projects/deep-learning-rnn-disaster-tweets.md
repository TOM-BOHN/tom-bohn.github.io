---
title: Spotting Real Disasters in Tweets with an LSTM
summary: 'A bidirectional LSTM with GloVe embeddings that sorts tweets about real disasters from ones that only sound like it, reaching 80.6% validation accuracy and a Kaggle public score of 0.801.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-deep-learing-rnn-disaster-tweets
start: 2025-09
end: 2025-09
stack:
  - Python
  - TensorFlow
  - Keras
  - LSTM
  - GloVe
  - NLTK
  - Kaggle
hero: /images/projects/deep-learning-rnn-disaster-tweets/deep-learing-rnn-disaster-tweets-c94-1.png
heroAlt: Training and validation accuracy and loss by epoch for the final dual-BiLSTM model
notebookFigures:
  - id: deep-learing-rnn-disaster-tweets-c94-1
    alt: Training and validation accuracy and loss by epoch for the final dual-BiLSTM model
  - id: deep-learing-rnn-disaster-tweets-c39-3
    alt: 'Words per tweet for disaster and non-disaster tweets: both classes mostly 10 to 20 words'
    crop:
      left: 0
      top: 0.1
      width: 0.652
      height: 0.9
links:
  - label: MsDS-deep-learing-rnn-disaster-tweets on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-rnn-disaster-tweets'
    archived: 'https://web.archive.org/web/20261203160517/https://github.com/TOM-BOHN/MsDS-deep-learing-rnn-disaster-tweets'
  - label: 'Notebook: deep-learing-rnn-disaster-tweets.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-rnn-disaster-tweets/blob/main/deep-learing-rnn-disaster-tweets.ipynb'
    archived: 'https://web.archive.org/web/20261203160554/https://github.com/TOM-BOHN/MsDS-deep-learing-rnn-disaster-tweets/blob/main/deep-learing-rnn-disaster-tweets.ipynb'
  - label: Natural Language Processing with Disaster Tweets (competition)
    url: 'https://www.kaggle.com/competitions/nlp-getting-started'
    archived: 'https://web.archive.org/web/20261202221533/https://www.kaggle.com/competitions/nlp-getting-started'
  - label: 'GloVe: Global Vectors for Word Representation'
    url: 'https://nlp.stanford.edu/projects/glove/'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A recurrent neural network that reads a tweet and predicts whether it's about a real disaster. "The sky is ablaze" might be a sunset or a wildfire; the model has to tell the difference from the words alone.

## Why it matters

People report emergencies on social media as they happen, so relief organizations and newsrooms want to monitor those posts automatically. The hard part is that disaster words are also everyday metaphors. A useful filter has to catch real events without drowning responders in false alarms.

## How it works

- **Data:** 7,613 hand-labeled training tweets (about 57% not a disaster, 43% disaster) and 3,263 test tweets from the Kaggle competition. Both classes look alike on the surface, mostly 50 to 150 characters and 10 to 20 words.

  ![Words per tweet for disaster and non-disaster tweets: both classes mostly 10 to 20 words](/images/projects/deep-learning-rnn-disaster-tweets/deep-learing-rnn-disaster-tweets-c39-3.png)

- **Light-touch cleaning** that keeps context: the first pipeline cut '#earthquake' tweets down to 'deed reason hashtag allah', so I switched to a smaller stop-word list and spelled numbers out as words.
- **Pretrained GloVe word embeddings** to turn words into vectors that already encode meaning.
- **Two models:** a baseline with one bidirectional LSTM layer, and an improved model with two stacked bidirectional LSTMs, batch normalization, L1/L2 regularization, and frozen embeddings to curb overfitting.
- I also packaged the reusable EDA and text-processing helpers as a small Python module (`nlp_utils`) in the repo.

## Results

| Model | Validation accuracy | Precision | Recall | F1 | Kaggle public score |
|---|---|---|---|---|---|
| Baseline (single BiLSTM) | 81.0% | 85.2% | 67.6% | 0.754 | 0.795 |
| **Improved (dual BiLSTM)** | **80.6%** | **82.8%** | **69.1%** | **0.753** | **0.801** |

Precision and recall are for the disaster class. (The notebook prints them with the arguments reversed, so its "precision" column is recall and vice versa; Keras's own training logs roughly agree with the corrected values.)

The two models finished almost level on validation: the baseline was slightly ahead on accuracy and precision, the regularized dual-LSTM model slightly ahead on recall, with the same F1. The dual model scored better on Kaggle's public test set (0.801 vs 0.795), so it's the one I kept. Both catch about 68 to 69% of real disaster tweets while about 83 to 85% of their disaster flags are correct, which suits a human-in-the-loop monitoring tool that surfaces likely disasters for a person to confirm.
