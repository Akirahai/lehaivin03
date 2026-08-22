---
layout: page
title: Agentic CoCoT
description: Agentic chain-of-thought video reasoning with Gemini — 1st place, NAISCI 2025 TikTok Track.
img: assets/img/projects/NAISC_TikTok_workflow.jpg
importance: 2
category: competitions
---

**🏆 1st Place — NAISCI 2025, TikTok Track · January 2025**

[Source on GitHub](https://github.com/Team-SeekDeep/SeekDeepSubmission_NewMethod)

Video question answering models can recognize objects well, but often struggle with **temporal reasoning** — understanding what happened, in what order, and over what period of time.

We developed **Agentic Exploratory Chain-of-Chain-of-Thoughts (CoCoT)**, a multi-turn reasoning framework that lets the model explore the video before answering the final question.

{% include figure.liquid
path="assets/img/projects/NAISC_TikTok_workflow.jpg"
alt="Agentic CoCoT pipeline for video question answering."
caption="<strong>Figure 1.</strong> Agentic CoCoT: the model first generates and answers exploratory questions about the video, then uses the accumulated context to answer the main question."
class="img-fluid rounded z-depth-1"
zoomable=true %}

### How it works

**Exploratory reasoning.**
Instead of answering the question immediately, Gemini generates its own questions to identify the information needed to understand the video.

**Iterative context building.**
Answers from each exploratory turn are cached and passed into subsequent turns, allowing the model to progressively build a richer understanding of the video.

**Temporal enhancement.**
Videos are slowed to **0.5× speed** before inference, making fast actions and event ordering easier to capture without re-encoding the video.

### Infrastructure

We built a bulk inference pipeline using **Gemini through Vertex AI and the Gemini API**. Each video was uploaded once and reused across multiple reasoning turns, with asynchronous processing keeping inference at **under 5 seconds per call**.

### Result

**🥇 1st place in the TikTok Track** at the **AI Singapore National AI Student Challenge (NAISCI) 2025**, winning the track's **Grand Prize**.
