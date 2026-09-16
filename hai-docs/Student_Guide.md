# Student Guide: Building Your Own Site on al-folio

This is a walkthrough for building an academic site like this one, starting from the
[al-folio](https://github.com/alshedivat/al-folio) template. It's written from what actually
went wrong while building *this* repo, not from the template's own README — so it front-loads the
traps rather than the happy path. Read [`Quick_Start.md`](Quick_Start.md) alongside this for the
day-to-day Docker commands; this file is the bigger picture: fork → customize → deploy.

## 0. What you're actually building

al-folio is a Jekyll static site. "Jekyll" means: you write Markdown + YAML front matter, a build
step turns it into plain HTML/CSS/JS, and GitHub Pages serves the result. There is no server, no
database, no backend code you write yourself — every bug you'll hit is either a config/content
mistake or a build-pipeline mistake. Keeping that model in your head cuts most debugging time,
because it tells you where a symptom *can't* come from.

## 1. Fork it and get it running locally

1. Fork [`alshedivat/al-folio`](https://github.com/alshedivat/al-folio) on GitHub, then clone
   *your* fork (not the upstream) locally.
2. Rename it to `<your-github-username>.github.io` if you want it at the root of your GitHub
   Pages domain (`https://<username>.github.io/`) instead of a subpath. This repo kept the
   `lehaivin03.github.io` name but still serves under a `baseurl` subpath — see §3.
3. Run it locally with Docker rather than installing Ruby/Jekyll/Node natively. This repo uses
   Docker Compose (`docker-compose.yml`, `Dockerfile`) so the exact Ruby/gem/Node versions are
   pinned and reproducible — "works on my machine" stops being a category of bug.
4. Follow [`Quick_Start.md`](Quick_Start.md) to bring the container up and view the site at
   `http://localhost:8080/<your-baseurl>/`. Read its **Troubleshooting** section before you hit
   the problem, not after — the three failure modes it lists (unpublished ports, wrong baseurl,
   container exited) look identical in a browser but need completely different fixes.

### If you're on Windows: use WSL, and know why

Docker Desktop on Windows runs containers inside a WSL2 VM regardless of which shell you type
commands into. That has two consequences worth knowing before you're debugging them blind:

- **Run `docker compose up -d` from the repo checked out under WSL's own filesystem
  (`/mnt/c/Users/you/...` if the repo lives on the Windows side, or better, a native
  `~/projects/...` path inside WSL) — never from Docker Desktop's internal staging path
  (`/mnt/wsl/docker-desktop-bind-mounts/...`).** That path produces a hash-named Compose project
  instead of one named after your repo folder, and the bind mount/port publishing stop lining up
  the way the rest of this guide assumes.
- **Line endings.** If you edit files from native Windows tools with autocrlf enabled, shell
  scripts (`bin/entry_point.sh`) can pick up CRLF endings and fail inside the Linux container with
  a cryptic "no such file or directory" pointing at the *shebang* line, not the real problem.
  If a script that clearly exists throws that error, check line endings before anything else.
- Editing files from the Windows side (VS Code, your editor) and running Docker from WSL both
  work fine against the same bind-mounted directory — you don't need to choose one world and stay
  in it. Just always launch `docker compose` from inside WSL, from the repo root, using a WSL-style
  path.

## 2. Decide what to keep, delete, and rewrite

al-folio ships full of demo content: sample publications, sample blog posts, sample projects,
placeholder bios, a `docs/` folder documenting the *template itself* (not your site), and CI
workflows for things you may never use (visual regression tests, upgrade-audit bots). None of
that is "your site" — it's scaffolding to delete or replace.

What this repo actually kept, as a reference split:

| Kind of content | Where it lives | What to do with it |
| --- | --- | --- |
| Site-wide settings (title, nav, plugins, theme flags) | `_config.yml` | Edit every field under **Site settings**; the plugin list further down almost never needs touching |
| About page bio | `_pages/about.md` | Rewrite fully — front matter fields plus the body |
| News items | `_news/*.md` (one file per item) | Delete the samples, add your own; filename date controls sort order |
| Blog posts | `_posts/*.md` (standard Jekyll date-prefixed filenames) | Same pattern as news |
| Projects | `_projects/*.md` | One file per project card |
| Publications | `_bibliography/papers.bib` (BibTeX) | This is the single source of truth for the Publications page — see §4 |
| CV | `_data/cv.yml` (or a PDF under `assets/pdf/`, whichever `al_folio_cv` mode you use) | Structured YAML renders as an HTML CV; a PDF is simpler if you already have one |
| Co-author / venue name normalization | `_data/coauthors.yml`, `_data/venues.yml` | Optional, but fixes author-name/venue-string inconsistencies across bib entries |
| Your own images | `assets/img/` | Replace `prof_pic.jpg` (or whatever the theme names it) with your actual photo — see the note in §6 |
| Template's own contributor docs | `docs/`, most of `.github/workflows/` | Safe to delete once you're not contributing back to al-folio itself; keep only the workflow(s) that actually deploy your site |

Don't delete `_config.yml` fields you don't understand yet just because they look unused — grep
for the key name across `_layouts`/`_includes` (or just try `bundle exec jekyll build` and see
what breaks) before removing anything you're not sure about. A field with no visible effect on
your rendered page is not proof it's dead; it might gate a feature you haven't enabled yet.

## 3. `_config.yml`: the fields that actually matter

The file is long, but only a handful of settings decide whether the site loads at all versus just
looking wrong:

- **`url` and `baseurl`.** `url` is your domain (`https://<username>.github.io`); `baseurl` is the
  subpath, if any (`/lehaivin03.github.io` in this repo, blank if your repo is named
  `<username>.github.io` and served at the domain root). Get this wrong and every internal link,
  every asset path, and the dev-server URL itself breaks — this is the single most common
  first-timer mistake with Jekyll sites in general, not just al-folio.
- **`theme:` and the `plugins:` list.** Don't remove a plugin because you don't recognize its
  name; check what it renders first (search `_layouts`/`_includes` for its output, or check
  al-folio's docs) — several silently gate entire features (search, math typesetting, comments)
  rather than erroring when disabled.
- **`enable_*` flags** (math, dark mode, tooltips, medium-zoom, etc.) are your quickest lever for
  turning features on/off without touching any layout file.
- **`collections:`** — this is what makes `_news`, `_projects` render as pages at all. If you add
  a *new* content type of your own (not covered by the default collections), you register it here
  first, or Jekyll will treat your Markdown files as inert data with no output.

## 4. Publications: BibTeX is the format, not a suggestion

Every publication is one BibTeX entry in `_bibliography/papers.bib`, rendered through
`jekyll-scholar`. A few habits that save real time:

- **Author name spelling must match exactly what each venue actually published**, not what you'd
  prefer to always write. If your name appears as "Hai V. Le" on one paper and "Viet Hai Le" on
  another (this happens more than you'd expect across co-author lists and venue templates), keep
  each `.bib` entry faithful to its source and instead list every variant under `scholar:
  first_name:` in `_config.yml` — that's what makes jekyll-scholar bold your name consistently
  regardless of which spelling a given entry uses.
- **Verify DOIs before trusting a link someone hands you.** A "DOI" that's actually a PDF URL will
  look fine in the raw text and then 404 or point at the wrong resolver once rendered. Resolve it
  yourself (Crossref, the publisher page) rather than pasting through.
- Custom fields on a `@inproceedings`/`@article` entry (`abstract = {...}`, `pdf = {...}`,
  `code = {...}`, `award = {...}`) are what let the theme render an "Abstract" toggle, a PDF link,
  a code-repo badge, etc. — these are documented in al-folio's own `docs/CUSTOMIZE.md` if you kept
  it; if not, grep `_layouts/bib.liquid` for the field names it checks.

## 5. Styling: work with the pipeline, not around it

If you need a CSS change beyond what `_config.yml` flags expose, it goes in `assets/css/main.scss`
(or a Sass partial the theme already includes). Two lessons from this repo, both non-obvious and
both worth internalizing before you write your own custom rule:

1. **The Docker dev server (`docker compose up`) does not run the full production pipeline.**
   `bundle exec jekyll serve` skips whatever your `deploy.yml` runs *after* `jekyll build` — in
   this repo's case, `purgecss` (a step that strips CSS rules it thinks are unused from the final
   build). A rule that works perfectly in the dev server can be silently deleted in production,
   with no error anywhere, if the CSS-purging tool can't "see" that your selector is actually
   used. **If you write a selector that isn't a plain class or id — especially attribute
   selectors like `a[href$="/news/"]`, `:has()`, or anything dynamic/JS-injected — verify it
   against an actual production build, not just the dev server**, or add it to
   `purgecss.config.js`'s `safelist`. See the diary entry
   [`2026-08-22-live-site-capitalization-and-photo.md`](diary/2026-08-22-live-site-capitalization-and-photo.md)
   for the full story of exactly this bug, including a genuinely surprising detail: PurgeCSS's
   `greedy` safelist matches individual selector *tokens* (a bare tag/class/id), never a joined
   selector string and never attribute-selector syntax — so `greedy: [/^h2$/]` works where a
   regex spelling out the actual selector text does not.
2. **Reproduce production locally before trusting a "looks fixed" verdict**, if the change is
   anything CSS/build-pipeline related. That means: `docker exec -e JEKYLL_ENV=production
   <container> bundle exec jekyll build`, then run purgecss against the result, then inspect the
   output CSS directly (`grep` for your rule). This is slower than eyeballing the dev server but
   it's the only way to catch this whole class of bug before pushing.

## 6. Content you cannot fabricate for someone

Some things need to come from the site owner and can't be reasoned about from the repo alone —
most obviously, your actual profile photo. If you ask an AI assistant (or anyone else) to "fix" a
wrong photo, expect them to first confirm it's really wrong (comparing the deployed file against
what's checked into `assets/img/`) rather than guess — and if there's genuinely no correct file
anywhere in the repo, that's a "send me the file" situation, not a bug to hunt for. The same
applies to bios, unpublished-work claims, and anything else that's a fact about you rather than a
fact about the code.

## 7. Deploying

- The repo's own `.github/workflows/deploy.yml` is what builds and publishes on every push to
  `main`/`master`: Ruby setup → Node setup → `npm ci` → `bundle exec jekyll build` (with
  `JEKYLL_ENV=production`) → `purgecss` → push the built `_site/` to the `gh-pages`-serving branch
  via `JamesIves/github-pages-deploy-action`.
- **Only keep steps whose inputs still exist.** This repo hit a real deploy failure from exactly
  this: a `Setup Python` step existed only to install `nbconvert` for `.ipynb`-post support, but
  once every notebook post was deleted from the site, the step's `cache: "pip"` setting broke the
  build outright because it needs a `requirements.txt` that no longer had a reason to exist. The
  fix was deleting the now-pointless step (and the plugin it served), not restoring an empty file
  just to satisfy a cache key. General lesson: **when you delete a category of content, also audit
  the CI workflow(s) for steps that existed only to support it** — a step can go from "working" to
  "silently orphaned" without ever producing an error until the day something else forces it to
  actually run.
- **A push doesn't mean it worked.** Check the Actions tab after pushing, and check the live URL
  itself once the run goes green — a build that succeeds does not guarantee the deployed page
  looks the way you expect (see the PurgeCSS story in §5, which produced a green CI run and a
  visibly wrong live page).

## 8. Habits worth carrying over, regardless of tooling

- **Keep a running diary of non-obvious fixes.** This repo has one at
  [`hai-docs/diary/`](diary/README.md): one dated Markdown file per session, indexed in a README
  table, recording *why* something broke and *why* the fix works — not just the diff. `git log`
  already tells you *what* changed; it doesn't tell you that a Windows-only ESM loader bug in
  PurgeCSS's own CLI made local repro require calling its JS API directly instead, or that
  `jekyll-minifier` strips whitespace around CSS combinators before PurgeCSS ever sees the
  selector. Six months from now, only the diary remembers that.
- **When a bug survives a fix you were sure was correct, suspect a pipeline step you didn't run
  locally** before suspecting your own reasoning. The capitalization bug in this repo wasn't a bad
  CSS rule — the rule was right the whole time. It was a build step (PurgeCSS) that only runs in
  CI, so every local check before pushing was structurally unable to catch it.
- **Confirm identity claims (a photo, a byte-for-byte "is this the same file") with a hash or a
  diff, not a glance.** `md5sum` a live-fetched file against the local one before concluding
  "it's not updating" versus "this genuinely is the file" — those are different bugs with
  different fixes.
