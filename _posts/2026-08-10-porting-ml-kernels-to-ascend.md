---
layout: post
title: What I learned implementing ML algorithm in unfamiliar hardware.
date: 2026-08-10 10:00:00+0800
description: Three months of 3D Gaussian Splatting on Ascend NPUs.
tags: systems ai_agents
giscus_comments: false
related_posts: true
published: true
---

Most of my research runs on GPUs, which means most of my instincts about performance are
really instincts about CUDA. Spending three months at the Norbert Wiener Research Center
implementing **3D Gaussian Splatting** pipeline to **Ascend NPUs** (CANN / EasyAscend) was
the first time I had to separate "how ML works" from "how ML works on AI accelerator."

For context: 3D Gaussian Splatting (3DGS) represents a scene not as a mesh, but as hundreds of
thousands of 3D Gaussians. Compared with earlier neural rendering methods, 3DGS achieves significantly
faster rendering while maintaining high visual quality. As a result, it has become an important technique
in the field of neural rendering and computer vision. To render a frame, you project every Gaussian
into screen space, sort them by depth, bin them into tiles, and alpha-composite them per
pixel.

However, despite its advantages, several challenges remain when deploying 3DGS algorithms in practical computing environments. One challenge is the hardware-specific optimization required for different computing architectures. While existing implementations of 3DGS, like Gsplat by NerfStudio, are highly optimized for GPU execution, adapting these algorithms to NPU presents new challenges, particularly in kernel design, memory management, and computation efficiency.

## Getting oriented

My first weeks were spent on things that produced no performance improvement whatsoever.

The first task was not to make anything faster but to work out why the pipeline was
misbehaving: the Gaussian feature dimensions had drifted out of alignment with a newer
rasterization codebase the team had integrated, so the splats reaching the rasterizer no
longer matched what it expected. Nothing crashed. The output was just quietly wrong.

I also spent two weeks reading, and the useful discovery there was that the state-of-the-art
paper was the wrong place to start. The original 3DGS paper is written for readers who already
have the splatting background. So I walked backwards through its introduction until I hit
_EWA Volume Splatting_ (Zwicker et al., 2001) and read that instead.

Then I reimplemented the gsplat rendering pipeline in pure PyTorch operations, with no custom
kernels underneath. Useless from a performance standpoint, and one of the most valuable things
I did — writing it forced me to understand every stage of the rasterizer properly, and a
kernel-free reference gave the team something to work with when large scenes hit out-of-memory
failures.

All of that was groundwork for my research at Huawei.

## Memory was the constraint, not arithmetic

The original pipeline carried every Gaussian through every stage; hundreds of thousands of
them; whether or not it ended up on screen. Gaussians outside the camera frustum, and
Gaussians too faint to see, were sorted, binned and rasterized alongside the ones that
mattered. I realized that they cost memory everywhere and contribute to nothing.

The change that mattered most was **Gaussian compaction at the projection stage**, to drop them before they
reached any of the later kernels (projection stage). Projection is the earliest point where culling is
_possible_: until a Gaussian is projected you don't know where it lands or how large it is, so
you have no grounds to call it invisible. It's also the last point where culling is cheap,
because every stage after projection sizes its buffers to the number of Gaussians still alive.

In practice, my implementation dropped around **60% of Gaussians** and cut peak memory by roughly **50%**.

## Converting the pipeline to the A5

Everything above was on the A2. Partway through, the team moved to the **A5** for better
efficiency — faster hardware, but a substantially different programming model, down to how the
assembly is written. It is not a quick thing to pick up, and not much of what I'd learned
about getting code onto the A2 carried over.

So the final stretch was a different kind of work: developing and using **EasyAscend**, an AI agent tool, to
convert components of the PyTorch pipeline into a form the A5 could execute, based on multiple documents and examples works from the team. I finished the conversion of the projection forward pass, the Gaussian filter and the Gaussian sort, then profiled kernel execution times across the converted components and optimised the ones the
profile pointed at.

Two of the three didn't fully land. The filter and the sort converted, but hit compatibility
issues on the A5 that I didn't resolve before the internship ended.

Some of that is the nature of the tool. An agent working from a handful of documents and
examples can carry a conversion a long way, but not the whole way. So I wrote everything up carefully: what converted cleanly, where it broke, and what the agent fail to reason about.
That serves two things at once. The team can continue the A5 port, and
they can feed the gaps back into EasyAscend itself.

## What I learned

**3DGS, end to end.** Scene initialisation, Gaussian parameterisation, differentiable
rasterization, gradient-based optimisationl, a full pipeline algorithm I've been familiar with to rebuild myself.

**GPUS vs NPU** CUDA is **SIMT** — single instruction, multiple threads — while CANN kernels are **SIMD** — single instruction, multiple data. On the GPU you write from the point of view of one thread handling one Gaussian among thousands. On the NPU you write from the point of view of a block of Gaussians moving through together.

Control flow is where causes the main problem. A per-element `if`/`else` is natural to express in CUDA in thread/ tile-based programming. On the NPU the same branch splits a block that wants to stay whole, and it costs resources for it in jumps and masking.

**Where you intervene may matter more than what you change.** Compaction is, in the end, one
filter for the Gaussians. The work was locating the single point in the pipeline where that filter is both
possible and cheap.
