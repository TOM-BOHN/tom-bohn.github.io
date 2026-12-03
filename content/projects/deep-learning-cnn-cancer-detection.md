---
title: Detecting Metastatic Cancer in Pathology Scans with a CNN
summary: 'A convolutional neural network that flags metastatic tissue in 96×96 pathology image patches, improved step by step from 79.6% to 91.4% validation accuracy.'
theme: data-science
status: completed
role: 'Sole author: data preparation, modeling, and write-up'
repo: TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection
start: 2025-09
end: 2025-09
stack:
  - Python
  - TensorFlow
  - Keras
  - CNN
  - Kaggle
hero: /images/projects/deep-learning-cnn-cancer-detection/deep_learning_cnn_cancer_detection-c83-1.png
heroAlt: Training and validation accuracy and loss over 29 epochs for the final model
notebookFigures:
  - id: deep_learning_cnn_cancer_detection-c83-1
    alt: Training and validation accuracy and loss over 29 epochs for the final model
  - id: deep_learning_cnn_cancer_detection-c22-2
    alt: 'Sample image patches labeled positive: the center of each contains tumor tissue'
links:
  - label: MsDS-deep-learing-cnn-cancer-detection on GitHub
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection'
    archived: 'https://web.archive.org/web/20261203160658/https://github.com/TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection'
  - label: 'Notebook: deep_learning_cnn_cancer_detection.ipynb'
    url: 'https://github.com/TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection/blob/main/deep_learning_cnn_cancer_detection.ipynb'
    archived: 'https://web.archive.org/web/20261203160742/https://github.com/TOM-BOHN/MsDS-deep-learing-cnn-cancer-detection/blob/main/deep_learning_cnn_cancer_detection.ipynb'
  - label: Histopathologic Cancer Detection (competition)
    url: 'https://www.kaggle.com/competitions/histopathologic-cancer-detection'
    archived: 'https://web.archive.org/web/20261203160813/https://www.kaggle.com/competitions/histopathologic-cancer-detection'
  - label: PatchCamelyon (PCam) benchmark
    url: 'https://github.com/basveeling/pcam'
    archived: 'https://web.archive.org/web/20260618152949/https://github.com/basveeling/pcam'
related:
  - label: MS in Computer Science on the Learning page
    href: /certifications/#education
---

## What it is

An image classifier that looks at a small patch cut from a digital pathology slide and predicts whether its center contains metastatic cancer. It's built on PatchCamelyon (PCam), a benchmark of lymph node scans.

## Why it matters

Spotting metastases in lymph node sections is a clinically relevant task, and PCam turns it into a simple yes/no image problem, so it's a practical proving ground for models that could one day help screen slides.

## How it works

- **Data:** 220,025 labeled training patches and 57,458 test patches (7.8 GB). A patch is positive if its center 32×32 pixels hold any tumor tissue. Negatives outnumber positives, but there's plenty of both; I balanced the classes by sampling 80,000 of each before splitting.

  ![Sample image patches labeled positive: the center of each contains tumor tissue](/images/projects/deep-learning-cnn-cancer-detection/deep_learning_cnn_cancer_detection-c22-2.png)

- **Efficient training:** each epoch trains on 10,000 patches instead of the whole set, which kept training fast and helped prevent overfitting.
- **Four models, each adding one improvement:**
  1. A baseline with two convolution blocks.
  2. Four convolution blocks with growing filter depth (32 → 256).
  3. Batch normalization and dropout.
  4. A slower, scheduled learning rate, more epochs, and early stopping.

## Results

| Model | Validation accuracy | Validation loss |
|---|---|---|
| Baseline | 79.6% | 0.445 |
| + 2 more convolution layers | 83.0% | 0.391 |
| + Batch normalization and dropout | 76.2% | 0.589 |
| **+ Learning-rate schedule, early stopping (29 epochs)** | **91.4%** | **0.214** |

The final model reached 91.4% validation accuracy, with training and validation curves that track each other closely, a sign it generalizes rather than memorizes. Batch normalization and dropout alone made results worse; they paid off only once training ran longer with a slower learning rate. On Kaggle's held-out test set the model scored 0.859 (public) and 0.799 (private), so there's still a gap between validation and unseen slides.
