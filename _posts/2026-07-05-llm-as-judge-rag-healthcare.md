---
layout: post
title: Compiling clinical guidelines into code
date: 2026-07-05 10:00:00+0800
description: How I built a deterministic ground-truth oracle for a clinical RAG system at MOHT, by compiling clinical practice guidelines into executable Python.
tags: rag ai_agents healthcare
giscus_comments: false
related_posts: true
published: true
---

## Who grades the grader?

During **RIPS at NUS**, with the **MOH Office for Healthcare Transformation (MOHT)**, our team built a retrieval-augmented clinical decision support system on top of **22 ACE Clinical Practice Guidelines (CPGs)**. These are long, dense PDFs — narrative recommendations tangled up with tables, decision trees, and dosing algorithms — and the health system maintains hundreds of them, each revised periodically.

We got the extraction pipeline to **>95% fidelity**. But that only tells you the ingredients are right. It says nothing about whether the recommendation the system finally gives for a particular patient is the one the guideline actually calls for.

That's the question clinicians care about, and it's much harder. A wrong chunk boundary in a wiki page is an inconvenience. In a CPG, it can attach the wrong dosage to the wrong condition.

## The problem with the obvious answers

To check whether a recommendation is guideline-concordant, you need a reference answer. Two obvious sources, both dead ends:

- **Ask a clinician every time.** Correct, but unscalable — you can't put a human in the loop for every patient profile across 22 guidelines.
- **Ask another LLM to judge.** Circular. The judge is stochastic and would itself need checking against the source guideline. You haven't removed the uncertainty, just moved it up a level.

I wanted something deterministic: a reference that doesn't drift between runs, and that a clinician verifies _once_ instead of per patient.

## Guideline hard-encoding

The idea is to stop treating a CPG as a document and start treating it as a specification — then compile it.

Each guideline becomes a decision function, `Y = nba_G(X)`, where `X` is a patient's clinical variables (diagnoses, medications, labs, screening history) and `Y` is the recommendation. Every compiled module has two parts:

- a **suitability check** — does this guideline apply to this patient at all?
- a **recommendation function** — if so, what does it say to do?

Splitting those matters more than it looks. Most of a clinician's judgment when reading a guideline isn't picking the treatment, it's deciding whether the guideline is even in scope. Pulling that out as its own explicit check means a clinician can audit the eligibility rule on its own, against the guideline's inclusion criteria, without reading the rest of the module.

## The compiler

To get from 22 guidelines of prose to working modules, I built an **agentic pipeline on Claude Code**. It runs in four stages, each an independently invokable skill:

{% include figure.liquid
   path="assets/img/blogs/Agents_Guideline.png"
   alt="The four-stage guideline hard-encoding agent pipeline: extract, plan, encode, link"
   class="img-fluid rounded z-depth-1" %}
**Figure 1**: Overview of the guideline hard-encoding agent pipeline used to build the ground-truth oracle.

1. **Extract** — pull every table, figure, and decision rule into structured CSVs, so clinical knowledge lives as _data_ rather than hard-coded logic. Unrecognised clinical terms get flagged for clinician review instead of silently accepted.
2. **Plan** — before writing any code, produce an architecture spec and a coverage map tying every recommendation, table, and figure to a planned component. Nothing in the guideline is allowed to go unaccounted for.
3. **Encode** — implement against that map, with each emitted recommendation carrying a reference back to the guideline chunk it came from.
4. **Link** — guidelines overlap heavily (the same lab thresholds recur everywhere), so shared capabilities become verified calls into existing modules, recorded in a delegation graph.

Two decisions did most of the work. The **coverage map** is what turns "did the agent read the whole guideline?" from a vibe into something checkable. And **persistent memory across sessions** — validated vocabulary, verified dependencies, approved architecture — means each new guideline is cheaper to encode than the last.

None of it runs unsupervised. New clinical terms need expert approval, plans are reviewed before implementation, dependencies validated before they're committed, and I reviewed the finished modules by hand against the source CPGs. The agent does the volume; the clinicians hold the correctness bar. Across all 22 guidelines, the modules reached **92% average line coverage**.

## What it bought us

The real shift is what this does to evaluation. Before, "is this recommendation correct?" was subjective and unscalable with one clinician, one case at a time. After, it's a test: run the patient's variables through the module, compare, done. **Hard-encoding turns an evaluation problem into a testing problem.**

It also leaves MOHT with something more durable than a benchmark number: a deterministic asset clinicians can read line by line, rather than a black-box judgment they have to take on faith.

The lesson I took away was about what agent frameworks are actually good for. I'd mostly used them to write general software. The more interesting use turned out to be formalising expert knowledge — taking prose only a clinician can fully interpret and compiling it into something both a machine and a clinician can verify independently. Designing the evaluation artifact mattered as much as designing the pipeline.
