# lehaivin03.github.io

Personal academic website of **Le Viet Hai (Alex)** — AI researcher working on AI safety, LLM
alignment, and mechanistic interpretability at the Singapore University of Technology and Design.

**Live site:** <https://lehaivin03.github.io/>

Built on the [al-folio](https://github.com/alshedivat/al-folio) Jekyll theme (v1.x), which
delivers its runtime — layouts, includes, Sass, Liquid tags — through versioned gems rather than
files in this repo.

## Sections

| Section      | Source                                         |
| ------------ | ---------------------------------------------- |
| About        | `_pages/about.md`                              |
| News         | `_news/*.md`                                   |
| Blog         | `_posts/*.md`                                  |
| Projects     | `_projects/*.md`                               |
| Publications | `_bibliography/papers.bib`                     |
| CV           | `_data/cv.yml` + `assets/pdf/LeVietHai_CV.pdf` |

## Running locally

```bash
docker compose up -d
# then open http://localhost:8080/lehaivin03.github.io/
docker compose down
```

The site is served under the `/lehaivin03.github.io` baseurl — the bare root will 404.
See [`hai-docs/Quick_Start.md`](hai-docs/Quick_Start.md) for the full workflow and troubleshooting.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with
`JEKYLL_ENV=production`, purges unused CSS, and publishes `_site/` to GitHub Pages.

## Notes

`hai-docs/` holds personal working notes and a change diary. It is excluded from the build and
never published.

Local override: `assets/css/main.scss` shadows the gem's stylesheet to fix and restyle the CV
page. It is recorded in `.al-folio-overrides.yml` so `al-folio upgrade audit` can flag drift.
