---
layout: post
title: What makes a good security benchmark
date: 2026-07-20 10:00:00+0800
description: Notes from building SecSamBench — and the things that surprised me about measuring whether an LLM preserves security properties.
tags: benchmarks ai-safety llm
giscus_comments: false
related_posts: true
published: false
---

_Draft — I'm still expanding this one._

Benchmarks are opinions with numbers attached. Building one from scratch during **UGRIP at
MBZUAI** made that uncomfortably clear: every decision about what to include, what to exclude,
and what counts as a pass encodes a claim about what the capability actually _is_.

**SecSamBench** measures something narrower than "can an LLM write secure code." It asks
whether an LLM, when transpiling assembly across ISAs, _preserves_ the security properties the
original code had — specifically around overflow, null checks, and memory scrubbing.

<!-- TODO(Hai): state the distinction between "generates secure code" and "preserves security
     properties" more sharply up front. It's the framing the whole post rests on. -->

## Building the dataset

The artifacts came from two directions: manual construction and **LLVM-pass generation**. The
mix matters — hand-written cases are targeted but few; generated ones are plentiful but risk
being trivially patterned.

<!-- TODO(Hai): what did the LLVM passes catch that manual construction missed, and vice versa?
     Any case where a generated sample turned out to be degenerate? -->

## Measuring two things at once

A transpilation can be correct and insecure, or secure and wrong. So the evaluation had to
separate **transpilation ability** from **security preservation**, and we benchmarked frontier
models across feedback-guided correction and test-time scaling iterations.

<!-- TODO(Hai): the interesting result is presumably what happens to the two metrics as you
     scale test-time compute. Do they move together? Does correction ever *remove* a security
     property while fixing correctness? That would be the headline. -->

## What surprised me

<!-- TODO(Hai): the promised payoff. Be concrete — one surprising model behaviour beats three
     general observations. -->

## What I'd tell someone building their first benchmark

<!-- TODO(Hai): 3–4 bullets. Suggested: define the negative case before the positive one;
     decide early what a "pass" means; assume your first metric is measuring something
     adjacent to what you meant. -->
