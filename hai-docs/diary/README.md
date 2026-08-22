# Diary logs

Running record of what changed in this repo and why. Newest first.

| Date | Entry | Summary |
| ---- | ----- | ------- |
| 2026-08-22 | [Live site: headings still lowercase + wrong photo](2026-08-22-live-site-capitalization-and-photo.md) | PurgeCSS (only runs in the deploy pipeline, not locally) was silently dropping the capitalization CSS rule because it can't verify attribute selectors. Fixed via a `greedy` safelist regex, verified by reproducing the CI pipeline locally. Photo issue needs the correct file from the user. |
| 2026-08-22 | [Fix: GitHub Actions deploy failing on Python cache](2026-08-22-fix-deploy-python-cache.md) | First push failed at `Setup Python` because the cleanup deleted `requirements.txt`. Removed the now-pointless Python/`nbconvert` step and `jekyll-jupyter-notebook` plugin instead of restoring the file. |
| 2026-08-22 | [Repo cleanup before first push](2026-08-22-repo-cleanup.md) | Deleted 196 of 227 tracked files — demo assets, upstream docs/tests, 22 of 23 CI workflows — and fixed the config references that deletion broke. |
| 2026-08-22 | [Real abstracts and verified DOIs on Publications](2026-08-22-publications-abstracts-and-dois.md) | Added all four abstracts, trimmed each entry to Abs/DOI/Bib, and resolved the three real DOIs via Crossref (two supplied links were PDF URLs, not DOIs). |
| 2026-08-22 | ["I can't load the page": unpublished container ports](2026-08-22-unpublished-ports-incident.md) | Server was healthy but its ports were never published to the host. Recreated it via compose and documented the failure mode in `Quick_Start.md`. |
| 2026-08-22 | [Capitalising the section names](2026-08-22-capitalize-section-names.md) | `about` → `About` etc. across the navbar and page headings via front matter; the three hard-coded About page headings via a targeted CSS rule. |
| 2026-08-22 | [Fixing and beautifying the CV page](2026-08-22-cv-page-styling.md) | Root-caused the broken `/cv/` layout to Bootstrap classes with Bootstrap disabled. Restyled it via a site-owned `assets/css/main.scss`, fixed the year-only date badges, and raised secondary text to WCAG AA. |
| 2026-08-22 | [Full site redesign around six sections](2026-08-22-site-redesign.md) | Replaced all al-folio demo content with real content across About / News / Blog / Projects / Publications / CV. Moved the CV PDF into `assets/pdf/`, archived template samples to `hai-docs/_template_samples/`. |

## Conventions

- One file per working session: `YYYY-MM-DD-short-slug.md`.
- Record **what changed and why**, not just what changed — the reasoning is the part that
  isn't recoverable from `git log`.
- Call out anything left deliberately incomplete under an "Open items" heading.
