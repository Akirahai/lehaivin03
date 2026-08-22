# 2026-08-22 (later) — Fixing and beautifying the CV page

**Goal:** the `/cv/` page looked broken. Find out why, then make it look like a real CV.

**Status:** done and verified in light mode, dark mode, and at mobile width, after a clean
full rebuild (which matters — see §3).

---

## 1. What was actually wrong

Three separate problems, only one of which was cosmetic.

### a. Stray bullets and no separators — a Bootstrap dependency that isn't loaded

The CV templates in the `al_folio_cv` gem are written against Bootstrap utility classes:
`.card`, `.list-group`, `.list-group-item`, `.row`, `.col-*`. But `_config.yml` sets:

```yaml
al_folio:
  compat:
    bootstrap:
      enabled: false
```

so Bootstrap never loads. `.row` and `.col-*` happen to survive because al-folio's own
`tailwind.css` reimplements them — but **`.list-group` and `.list-group-item` it does not**.
Those resolved to nothing, so every CV entry fell back to a plain browser `<ul>`:
a disc marker in the left margin, a 40px indent, and no rule between entries. Confirmed by
reading computed styles rather than guessing:

```
.list-group        listStyleType: "disc", paddingLeft: "40px"
.list-group-item   listStyleType: "disc", display: "list-item"
bootstrapLoaded    false
```

### b. Date badges collapsed to "2026 - 2026"

The gem renders a date badge as `start_date | split: '-' | first` — it keeps only the text
**before the first hyphen**. With ISO dates (`2026-05`) that leaves the bare year, so a
May–July role rendered as "2026 - 2026". Useless for a CV where most entries share a year.

### c. "Location: Singapore," with a dangling comma

The contact template emits `{{ city }}, ` unconditionally, so with nothing after it the comma
was left hanging.

## 2. The fixes

**Dates** — rewrote `_data/cv.yml` to use `"May 2026"` / `"Aug 2026"` instead of `2026-05`.
No hyphen means nothing gets truncated, and the badge reads properly.

The trade-off, which is written into a comment at the top of `cv.yml`: the sort filter
(`al_folio_cv/date_sorting.rb`) then falls back to matching a bare year, so entries sharing an
end year are ordered by their **order in the file**. I arranged all of them newest-first and
documented that new entries must be inserted in position, not appended.

**Location** — the `address:` block now sets only `region: Singapore`. The template appends
", " after `street` and `city` but only a space after `region`, so no dangling comma.

**Everything visual** — a block of site-local CSS (see §3 for where it lives) that:

- resets `.list-group` / `.list-group-item` and adds a hairline rule between entries
- turns section headings into small uppercase letter-spaced theme-coloured labels with a rule
  under them, instead of 32px near-black text
- flattens the cards (border + radius, no drop shadow) and gives them real padding
- widens the date rail from ~104px to 10rem so a full range fits on one line, and restyles the
  badge as a pill
- replaces the `ul.items` bullets with small theme-coloured dots
- makes entry titles a consistent colour (they were half link-pink, half black, depending on
  whether the entry happened to have a `url`) with hover carrying the affordance
- stacks the date rail above the content below 640px
- tidies the contact table, skills, and interests

## 3. Where the CSS lives, and the two false starts

This took three attempts. Recording all of them because the failure mode is genuinely
non-obvious and I'd otherwise repeat it.

**Attempt 1 — shadow `assets/css/al-folio-cv.css`.** `assets/css/` is not in the style
contract's forbidden list (unlike `_includes/`, `_layouts/`, `_sass/`), so this looked like the
clean path, and during incremental `--watch` rebuilds **it appeared to work**.

It does not. `al_folio_cv` registers an `AssetsGenerator` that appends its own copy of
`assets/css/al-folio-cv.css` to `site.static_files` on every build at `priority :low`. Being
last, it is written to `_site` last, and silently clobbers a site file at the same path. The
incremental rebuilds masked this; the first clean container restart exposed it. **Any path the
gem ships through that generator cannot be overridden from the site.**

**Attempt 2 — override the Liquid templates.** Not possible: `{% include cv/experience.liquid %}`
resolves through an includes path the gem registers, so overriding needs `_includes/`, which
`npm run lint:style-contract` fails CI on.

**Attempt 3 — shadow `assets/css/main.scss` (what shipped).** `main.scss` is an ordinary theme
file with no generator behind it, so Jekyll's normal theme-override mechanism applies. The site
now owns `assets/css/main.scss`: the gem's `@use` block copied unchanged, then the CV block
appended.

Consequences, all handled:

- `main.css` loads on every page, but every rule is scoped under `.cv`, so nothing else is
  affected. Verified the home page and content width (`930px`) are unchanged.
- `head.liquid` links `main.css` **before** the gem's `al-folio-cv.css`, so overlapping rules
  win on **specificity, not source order**. Each such rule is deliberately more specific than
  its gem counterpart. There's a note in the file saying to keep it that way.
- **Drift:** if a future `al_folio_core` adds or renames a Sass partial, the copied `@use`
  block goes stale. Ran `bundle exec al-folio upgrade overrides accept assets/css/main.scss`,
  which recorded it in **`.al-folio-overrides.yml`** with the upstream SHA — so
  `al-folio upgrade audit` will flag the drift instead of it going unnoticed.

### A cascade-layers trap worth remembering

Entry titles carry `ml-md-4`, which `tailwind.css` defines as
`margin-left: 1.5rem !important` **inside `@layer components`**. My unlayered
`margin-left: 0 !important` lost — because for `!important` declarations the cascade
**inverts** layer order, so a layered `!important` beats an unlayered one regardless of
specificity. Rather than fight it, I indented `ul.items` by the same 1.5rem so the whole entry
lines up on one left edge (and matched the breakpoint, since `ml-md-4` is 0 below `md`).

## 4. Accessibility

I initially used the theme's `--global-text-color-light` (`#828282`) for secondary text. Measured
it: **3.84:1** on the light card and **4.01:1** on the dark one — both under the WCAG AA 4.5:1
floor for body text.

Replaced it with a `--cv-muted` token that blends the real text colour into the card background
via `color-mix`, so it tracks both themes automatically, with a flat fallback for engines
without `color-mix`. Now **9.29:1 light / 7.19:1 dark**, and it still reads as secondary.

Final measured contrast, both themes:

| Element | Light | Dark | AA (4.5) |
| ------- | ----- | ---- | -------- |
| Date badge | 5.83 | 4.62 | pass |
| Entry title | 21.00 | 12.59 | pass |
| Organisation line | 9.29 | 7.19 | pass |

## 5. Also fixed along the way

**Duplicated copyright in the footer.** The site footer read:

> © Copyright 2026 Viet Hai Le. **© Viet Hai Le.** Built with Jekyll…

`footer.liquid` already emits `© Copyright <year> <name>.` and then appends `site.footer_text`,
so my `footer_text` from the earlier session was repeating it. Removed the duplicate. This was
my own bug from the redesign, not a theme issue.

Worth noting **why it took a while to notice**: `_config.yml` is not hot-reloaded. Jekyll's
`--watch` explicitly ignores it, and the container's `inotifywait` loop only restarts Jekyll if
the container was started via `docker compose up` from the repo root. The container running at
the time had been started outside compose, so config edits were silently not applied. Restarting
under compose picked it up.

## 6. Verification

- Clean container restart (not incremental) — the CV block survives a full rebuild.
- Computed styles checked in **both** light and dark: no stray list markers, headings at
  15.2px in the theme colour, no card shadow, 160px date rail, badge on one line, entry title
  and bullet text left edges both at x=534 (aligned).
- Contrast measured programmatically in both themes (table above).
- Mobile (390px): date rail stacks above the content, location aligns to the same left edge.
- Home page re-checked after taking ownership of `main.scss` — navbar, fonts, and the 930px
  content width all unchanged.
- All six section pages return 200; no Liquid or Sass errors in the build log.
- `node test/style_contract.js` passes; Prettier clean on every file I touched.

## 7. Files changed

| File | Change |
| ---- | ------ |
| `assets/css/main.scss` | **new** — site-owned copy of the gem's main.scss + the CV style block |
| `.al-folio-overrides.yml` | **new** — records the acknowledged override for upgrade auditing |
| `_data/cv.yml` | human-readable dates, `region`-only address, ordering note in the header |
| `_config.yml` | removed the duplicated copyright from `footer_text` |

## 8. Still open

- The date sort is year-granular now; insert new CV entries in the right position in
  `_data/cv.yml` rather than appending. (Noted in the file itself.)
- If you ever set `al_folio.compat.bootstrap.enabled: true`, revisit this block — Bootstrap
  would then supply `.list-group` itself and some of these rules become redundant.
- Everything in the previous entry's "Open items" list still stands.
