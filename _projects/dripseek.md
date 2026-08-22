---
layout: page
title: DripSeek
description: Real-time fashion detection and AI shopping assistant — Top 4 of 300+ at the SuperAI Next Hackathon.
img: assets/img/projects/dripseek_workflow.png
importance: 1
category: competitions
---

**🏆 Top 4 — SuperAI Next Hackathon (300+ participants) · June 2025**

[Source on GitHub](https://github.com/CodesByNeeraj/SuperAI-DripSeek)

**DripSeek** is a browser-based AI shopping assistant that turns outfits from streaming videos into purchasable products. Spot something you like in a show, and DripSeek identifies the garment, finds similar products, and lets you preview them with virtual try-on — without leaving the page.

### What we built

**Real-time fashion detection.**
Capture frames directly from streaming video and identify garments using AI models running through a serverless pipeline.

**AI-powered shopping.**
Detected garments are matched with visually similar products, including product images and purchase links.

**Virtual try-on.**
Recommended products can be rendered onto the user using generative AI, helping them visualize the outfit before buying.

{% include figure.liquid
path="assets/img/projects/dripseek_workflow.png"
alt="DripSeek architecture showing the detection, product retrieval, and virtual try-on pipeline."
caption="<strong>Figure 1.</strong> The DripSeek pipeline: <em>Detection</em> identifies garments from captured video frames; <em>Retrieval</em> finds similar purchasable products; and <em>Try-on</em> generates a preview of the selected garment on the user."
class="img-fluid rounded z-depth-1"
zoomable=true %}

### Engineering

The main challenge was **latency**: the system needed to feel real-time while being built within a **36-hour hackathon**.

- **Detection:** Video frames are processed using **Amazon Rekognition** on **Amazon Bedrock**, with **Llama Maverick** interpreting the detected garment. An **AWS Lambda** API handles the pipeline, with **Amazon S3** providing intermediate storage.
- **Retrieval:** The identified garment is matched to real products through the **Amazon Search API**, returning product images and purchase links.
- **Try-on:** Selected products are passed to **PixelCut AI** and **TryOnDiffusion** to generate virtual try-on results.

### Result

**🥇 Top 4 out of 300+ participants** at the SuperAI Next Hackathon.
