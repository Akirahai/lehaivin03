# 2026-08-22 — Fix: GitHub Actions deploy failing on Python cache

**Symptom:** first push to GitHub, `deploy.yml` failed at the `Setup Python 🐍` step:

```
Error: No file in /home/runner/work/lehaivin03.github.io/lehaivin03.github.io matched to
[**/requirements.txt or **/pyproject.toml], make sure you have checked out the target repository
```

## Root cause

`actions/setup-python@v5` was configured with `cache: "pip"`, which needs a `requirements.txt` or
`pyproject.toml` in the repo to key its cache off of. The repo cleanup earlier today deleted
`requirements.txt` as unused upstream scaffolding — but the workflow still referenced it
indirectly through the cache setting, and the fact that it would break wasn't visible locally
(Docker dev server never runs this workflow).

The Python step itself existed for exactly one purpose: `pip3 install --upgrade nbconvert`, used
by the `jekyll-jupyter-notebook` plugin to render `.ipynb` notebooks into blog posts. That
demo content (`assets/jupyter/`, the notebook-based demo post) was already deleted in the
cleanup — so by the time this broke, nothing in the repo actually needed Python at all.

## Fix

Rather than restoring an empty `requirements.txt` to satisfy the cache key, removed the now-dead
dependency chain entirely:

- **`.github/workflows/deploy.yml`** — deleted the `Setup Python 🐍` step and the
  `pip3 install --upgrade nbconvert` line from `Install and Build 🔧`.
- **`_config.yml`** — removed `jekyll-jupyter-notebook` from `plugins:`. It's a Ruby gem
  (installed via `Gemfile`/`bundle`, not pip), so removing it from the active plugin list is
  safe on its own — no `Gemfile` edit or `bundle install` needed since the gem was never
  activating anything (no `.ipynb` files exist to trigger it).

## Verification

Forced a full container recreate (`docker compose up -d --force-recreate`) and confirmed:

- Clean build, zero errors, no `nbconvert`/Python step in the log.
- All six sections return 200: `/`, `/news/`, `/blog/`, `/projects/`, `/publications/`, `/cv/`.

This only fixes the **local** reproduction of the failure mode (same Ruby/Jekyll build the
Action runs). The actual GitHub Actions run needs to be re-triggered by pushing this fix to
verify end-to-end — I can't run the hosted workflow myself.

## Why not just restore `requirements.txt`

That would have kept a dependency (Python + pip cache + `nbconvert`) alive for a workflow step
that has had nothing to do since the Jupyter demo content was removed. Cutting the whole chain
is consistent with the cleanup's approach: prefer deleting the now-pointless step over patching
around a stale file reference.
