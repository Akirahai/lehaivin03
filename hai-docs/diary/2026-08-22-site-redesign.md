# 2026-08-22 — Full site redesign around six sections

**Goal:** turn the stock al-folio demo site into a personal research portfolio with six
sections — About, News, Blog, Projects, Publications, CV — following `hai-docs/Guidance.md`.

**Status:** done and verified. Every page builds with no Liquid errors and returns HTTP 200 on
the local dev server.

---

## 1. Navigation

The navbar now reads exactly: **about · news · blog · projects · publications · CV**.

`about` is hardcoded first by the theme's `header.liquid`; everything else is ordered by
`nav_order` in each page's front matter.

| Page                    | `nav` | `nav_order` |
| ----------------------- | ----- | ----------- |
| `_pages/about.md`       | (auto, permalink `/`) | — |
| `_pages/news.md`        | true  | 1 |
| `_pages/blog.md`        | true  | 2 |
| `_pages/projects.md`    | true  | 3 |
| `_pages/publications.md`| true  | 4 |
| `_pages/cv.md`          | true  | 5 |

## 2. CV

- **Moved the PDF:** `hai-docs/LeVietHai_CV.pdf` → **`assets/pdf/LeVietHai_CV.pdf`**.
  That's the correct home — anything under `assets/` is published with the site, whereas
  `hai-docs/` is now excluded from the build entirely (see §7).
- Pointed both references at the new path: `cv_pdf` in `_pages/cv.md` (the PDF icon on the CV
  page) and `cv_pdf` in `_data/socials.yml` (the CV icon in the social row).
- **Rewrote `_data/cv.yml`** from Albert Einstein's placeholder CV to yours, in the `rendercv`
  schema the `al_folio_cv` gem expects. Sections that now render:
  Contact Information · Professional Summary · Experience · Education · Publications ·
  Projects · Honors and Awards · Skills · Academic Interests · Languages.
- Leadership roles (VNYA, SUTD AI Interest Group) went under `Volunteer:`, which the theme
  merges into the **Experience** block automatically — so they appear in one combined,
  date-sorted timeline rather than a separate section.
- Deleted the placeholder `Certificates` and `References` sections; add them back if you want
  them.

## 3. Publications

- **Rewrote `_bibliography/papers.bib`** with your four papers: EMNLP 2026 (safety paradox),
  AAAI 2026 (quantized safety), CHI'25 LBW (joint attention), IEEE ITW 2025 (bounded-weight).
- Set `scholar.last_name: [Le]` / `first_name: [Viet Hai, Viet H., V. H., Hai]` in
  `_config.yml` so **your name renders italicised** in every author list. Verified on all four.
- The EMNLP entry carries `annotation` for the co-first-author asterisk.
- The three most recent are marked `selected = {true}`, so they show in the
  "selected publications" block on the About page.
- **`_data/venues.yml`** rewritten with EMNLP / AAAI / CHI / ITW badge colours (was AJP /
  PhysRev / Vision).
- **`_data/coauthors.yml`** emptied to a commented-out template (it held Einstein's
  collaborators). Fill it in if you want coauthor names to link to their homepages.

> ⚠️ **Two things I deliberately did *not* fabricate, and you should fill in:**
>
> 1. **Abstracts.** I left `abstract` out of every entry rather than paraphrasing one. Paste
>    the real abstract into each entry and it becomes an expandable block on the page.
>    There's a note at the top of `papers.bib` explaining this.
> 2. **The ITW DOI.** I had guessed one, then removed it — only the IEEE Xplore link you
>    provided is there now. Add the real DOI when you have it.
>
> I also treated the EMNLP paper as **accepted**, per your news entry dated Aug 21 2026. Your
> CV text still says "Decision Pending" — the news item is newer, so I went with it. Worth
> updating the CV PDF to match.

## 4. News

Replaced the three lorem-ipsum announcements with **all 12 real items** from `Guidance.md`,
as `_news/YYYY-MM-DD-slug.md`, all `inline: true`, newest first:

EMNLP acceptance · UGRIP@MBZUAI · RIPS@NUS · Huawei · AAAI UC scholar · Bristol exchange ·
GStar Bootcamp · IEEE ITW · NAISCI Grand Prize · A\*STAR · SUTD start · Vietnam Summer School.

The five most recent also surface in the "news" block on the About page (`limit: 5`).

## 5. Blog

Three **drafts** in `_posts/`, one per topic you listed:

| File | Topic |
| ---- | ----- |
| `2026-08-10-porting-ml-kernels-to-ascend.md` | Huawei / Ascend NPUs / CANN |
| `2026-07-20-what-makes-a-good-security-benchmark.md` | UGRIP / SecSamBench |
| `2026-07-05-llm-as-judge-rag-healthcare.md` | RIPS / LLM-as-judge evaluation |

How they're structured, since you said you'd finish them:

- The prose that *is* there is grounded strictly in facts from your CV — no invented results.
- The parts only you can write are marked with **`<!-- TODO(Hai): ... -->` HTML comments**,
  each with a specific prompt about what would make that section land. These are invisible to
  readers (the minifier strips them from the published HTML — verified), so the posts read as
  short-but-finished rather than as a scaffold.
- Each opens with an italic *"Draft — I'm still expanding this one."* line. Delete that line
  when you finish a post.
- Tags used: `ai-safety`, `llm`, `benchmarks`, `systems`, `rag` — these match the new
  `display_tags` in `_config.yml`, so every tag on the blog index has posts behind it.

Blog header is now **"notes" / "research notes on AI safety, alignment, and the systems
underneath"** (was "al-folio / a simple whitespace theme for academics").

## 6. Projects

Two categories, `competitions` and `research`:

| File | URL | Category |
| ---- | --- | -------- |
| `_projects/dripseek.md` | `/projects/dripseek/` | competitions |
| `_projects/agentic-cocot.md` | `/projects/agentic-cocot/` | competitions |
| `_projects/confidence-token-routing.md` | `/projects/confidence-token-routing/` | research |

Notes:

- I renamed away from the al-folio `1_project.md` convention because the number leaked into the
  URL (`/projects/1_dripseek/`). Card ordering is driven by the `importance:` field, not the
  filename, so the clean slugs cost nothing.
- **You listed only two projects.** I added the third (Confidence Token Routing, the GStar
  capstone) because a two-item list left the `research` category heading rendering empty. It's
  drawn entirely from your CV. Delete the file if you'd rather not have it — but then also
  drop `research` from `display_categories` in `_pages/projects.md`.
- **Every project card still uses a stock al-folio photo** (`assets/img/3.jpg`, `7.jpg`,
  `9.jpg`). Each file has a `# TODO: replace with...` comment on the `img:` line. Swapping in
  real screenshots/diagrams is the single highest-impact visual upgrade left.

## 7. Config and data

`_config.yml`:

- `title` → `Viet Hai Le`; `first/middle/last_name` → Viet / Hai / Le.
- `description`, `keywords`, `footer_text`, `contact_note` — all rewritten for you.
  Footer dropped the Unsplash credit (no Unsplash photos anymore) and kept Jekyll/al-folio
  attribution.
- Favicon `icon:` ⚛️ → 🧠.
- **`serve_og_meta` and `serve_schema_org` → `true`.** Off by default in the template; turning
  them on means links to your site get proper previews on Slack/X/LinkedIn and your pages
  carry structured metadata for search. Worth having on a site meant to be shared with PhD
  admissions committees.
- `external_sources` — removed the Google Blog demo entry that was injecting a Google
  announcement into your blog feed.
- `disqus_shortname: al-folio` → blank.
- **Added `hai-docs/` to `exclude:`.** This mattered: without it Jekyll was copying your
  personal notes into the published site.
- `display_tags` / `display_categories` updated to real values.

`_data/socials.yml`: real email, `linkedin_username: lehaivin03`, your `scholar_userid`, and
the new CV path. Removed `inspirehep_id` (Einstein's) and the Albert Einstein `custom_social`
entry. Left commented placeholders for `github_username`, `orcid_id`, and
`semanticscholar_id` — **your GitHub username isn't in the CV, so the GitHub icon is
currently missing.** Add it and it appears.

## 8. Demo content — archived, not deleted

Everything the template shipped that isn't yours was **moved to
`hai-docs/_template_samples/`**, not deleted. That directory is excluded from the build, so
none of it publishes, but it's all there if you want a reference for how a feature works.

```
hai-docs/_template_samples/
  _posts/      33 al-folio feature demo posts (math, charts, tikz, jupyter, distill, ...)
  _projects/   9 placeholder projects
  _news/       3 lorem-ipsum announcements
  _books/      the_godfather.md
  _teachings/  2 placeholder courses
  _pages/      about_einstein, books, dropdown, plugins, profiles, repositories, teaching
  example_pdf.pdf
```

`_pages/` now contains exactly seven files: the six sections plus `404.md`.

**Why the pages had to move rather than just get `nav: false`:** `_pages/profiles.md` does an
include of `about_einstein.md`, so once that file moved, profiles.md threw a hard Liquid
exception and killed the build. Hiding it from the navbar wouldn't have been enough.

## 9. Tooling

- Added `hai-docs/**` to `.prettierignore` so archived demo content doesn't trip the Prettier
  CI gate.
- Ran `npx prettier --write` **on the files I changed only** — not repo-wide. Prettier
  currently reports ~137 pre-existing failures in files nobody touched (`README.md`,
  `test/*.js`, `package.json`), almost certainly CRLF line endings from Windows. Formatting
  the whole repo would bury your real changes in a 160-file diff. Worth fixing separately, as
  its own commit.
- `node test/style_contract.js` → **passes**. No gem-owned paths (`_layouts/`, `_includes/`,
  `_sass/`) were created; everything stayed in content and config, per `AGENTS.md`.

## 10. Dev server

Restarted under the correct compose project — the container is now `my-folio-jekyll-1`
instead of the hash-named orphan from the previous session, so plain `docker compose logs` /
`ps` / `down` work again from the repo root. See `hai-docs/Quick_Start.md`.

Site: **http://localhost:8080/lehaivin03.github.io/**

---

## Verification performed

- All 16 URLs return 200: six section pages, three project pages, three post pages, five blog
  tag archives, the year archive, and `feed.xml`.
- Zero Liquid exceptions in the build log.
- Grepped every rendered page for template leakage — `einstein`, `lorem ipsum`, `your city`,
  `example.com`, `555 your`, `A simple, whitespace theme`: **all clean**.
- Confirmed your name renders italicised in all four bibliography entries and that all four
  venue badges (EMNLP/AAAI/CHI/ITW) appear.
- Confirmed the `TODO(Hai)` comments do not appear in the published HTML.

## Open items for you

1. Paste real abstracts into `_bibliography/papers.bib`.
2. Add the real ITW DOI.
3. Add `github_username` (and ORCID, if you have one) to `_data/socials.yml`.
4. Replace the three stock project images with real screenshots/diagrams.
5. Finish the three blog drafts and delete their "Draft" lines.
6. Reconcile the EMNLP status between the CV PDF ("Decision Pending") and the site
   ("accepted").
7. Optionally: repo-wide Prettier/line-ending cleanup as a separate commit.

## Not my changes

`AGENTS.md` and `CLAUDE.md` at the repo root already showed as deleted in `git status` before
this session started — that predates this work and I left it alone.
