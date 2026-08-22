---
layout: page
title: Confidence Token Routing
description: A lightweight LLM delegation framework — 85% on math_500 at a fraction of frontier-system cost.
importance: 3
category: research
published: false
---

**GStar Bootcamp capstone, New Turing Institute · September – November 2025**
[Source on GitHub](https://github.com/Akirahai/Orchestrator-Sub-Model-Delegation-Framework)

Not every query needs a frontier model. The question this project asks is how a system can
know that _before_ paying for the expensive call.

Confidence Token Routing is a lightweight delegation framework: a small model emits a
confidence signal as part of its own generation, and that signal decides whether the query is
answered locally or escalated to a stronger model. The routing decision is therefore cheap and
made in-band, rather than requiring a separate classifier pass.

### Result

**85% accuracy on math_500** — comparable to Gemini-based systems at significantly lower cost.

### Context

Built during the GStar Bootcamp, a fully funded 12-week AI research programme (17% acceptance)
with mentorship from researchers at Google DeepMind, OpenAI, and Stanford, covering transformer
architectures, pre-/post-training, AI safety evaluation, and agentic AI.
