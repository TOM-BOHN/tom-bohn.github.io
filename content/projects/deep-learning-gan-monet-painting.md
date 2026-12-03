---
title: Turning Photos into Monet-Style Paintings with a CycleGAN
summary: 'A CycleGAN that turns ordinary photos into Monet-style paintings, trained on unpaired images; its Kaggle score (lower is better) improved from 85.2 to 56.2 as training grew from 5 to 40 epochs.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-deep-learing-gan-monet-painting
start: 2025-09
end: 2025-09
stack:
  - Python
  - TensorFlow
  - Keras
  - CycleGAN
  - Kaggle TPUs
  - Google Colab
hero: /images/projects/deep-learning-gan-monet-painting/deep-learing-gan-monet-painting-c75-1.png
heroAlt: 'Kaggle public score by training epochs: lower is better, falling from 85.2 at 5 epochs to 56.2 at 40'
notebookFigures:
  - id: deep-learing-gan-monet-painting-c75-1
    alt: 'Kaggle public score by training epochs: lower is better, falling from 85.2 at 5 epochs to 56.2 at 40'
links:
  - label: MsDS-deep-learing-gan-monet-painting on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-gan-monet-painting'
    archived: 'https://web.archive.org/web/20261203161107/https://github.com/TOM-BOHN/MsDS-deep-learing-gan-monet-painting'
  - label: 'Notebook: deep-learing-gan-monet-painting.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-gan-monet-painting/blob/main/deep-learing-gan-monet-painting.ipynb'
    archived: 'https://web.archive.org/web/20261203161157/https://github.com/TOM-BOHN/MsDS-deep-learing-gan-monet-painting/blob/main/deep-learing-gan-monet-painting.ipynb'
  - label: I'm Something of a Painter Myself (competition)
    url: 'https://www.kaggle.com/competitions/gan-getting-started'
    archived: 'https://web.archive.org/web/20261115232102/https://www.kaggle.com/competitions/gan-getting-started'
  - label: 'Monet CycleGAN Tutorial, by Amy Jang'
    url: 'https://www.kaggle.com/code/amyjang/monet-cyclegan-tutorial/notebook'
    archived: 'https://web.archive.org/web/20261203161250/https://www.kaggle.com/code/amyjang/monet-cyclegan-tutorial/notebook'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

A generative model that repaints photographs in the style of Claude Monet: his palette, brushwork, and light. It produces the 7,000 to 10,000 Monet-style images the Kaggle competition asks for.

## Why it matters

Style transfer is a clear, visual test of whether a model can learn something as loose as an artist's style. Most methods need matched before-and-after pairs, which don't exist for paintings. A CycleGAN learns from two unrelated piles of images, 300 Monet paintings and 7,028 photos, which makes the approach practical for art education, digital art tools, and entertainment.

## How it works

CycleGANs weren't covered in the course, so I worked from Amy Jang's Kaggle tutorial in a "see one, do one" spirit, then built on it:

- Two generators (photo → Monet, Monet → photo) built from U-Net style down- and up-sampling blocks, and two discriminators that judge real versus generated images.
- **Cycle consistency:** a photo turned into a Monet and back should match the original, which keeps the content while the style changes.
- I reorganized and documented the code, modernized library calls from the five-year-old tutorial, made it run on both Kaggle TPUs and Colab GPUs, saved models and results to persistent storage, and added loss-curve charts.
- The main experiment was training time, within the project's 12-hour time box.

## Results

| Run | Epochs | Training time | Public score (lower is better) |
|---|---|---|---|
| 1 | 5 | 14 min | 85.2 |
| 2 | 10 | 17 min | 75.7 |
| 3 | 15 | 21 min | 74.7 |
| 4 | 20 | 25 min | 64.6 |
| **5** | **40** | **41 min** | **56.2** |

Once the architecture was sound, more training was the most effective tuning: every longer run scored better. That fits how a GAN learns, as a game between generator and discriminator that both improve with more rounds. The best run placed 8th on the public leaderboard, but only training length was tuned within the 12-hour time box, and the score was still falling at 40 epochs.
