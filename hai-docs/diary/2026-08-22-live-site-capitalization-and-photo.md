# 2026-08-22 — Live site: headings still lowercase + wrong profile photo

User report from the deployed site (https://leviethai.me/lehaivin03.github.io/):
1. Profile picture is wrong.
2. "news" / "latest posts" / "selected publications" headings on the About page are still
   lowercase, despite the capitalization fix from earlier today.

## 1. Profile picture — needs input from you, not a bug

Fetched the live image and compared it byte-for-byte (`md5sum`) against
`assets/img/prof_pic.jpg` in the repo: **identical**. The site is correctly serving exactly the
file that's checked in — this isn't a caching or deploy problem. I also checked for any other
candidate photo anywhere under `assets/img/` in case the right one existed but wasn't wired up:
there isn't one. The boat/canal photo currently in the repo is the only image available to me.

**I can't fix this myself** — I don't have your correct photo. Send me the file (or its path if
it's sitting somewhere I haven't looked) and I'll swap it into `assets/img/prof_pic.jpg`.

## 2. Heading capitalization — real bug, root-caused and fixed

### Why the earlier fix didn't survive

The CSS rule added earlier today (`assets/css/main.scss`) was correct and *is* present in the
Jekyll build output. But `deploy.yml`'s last step runs `purgecss -c purgecss.config.js` on
`_site/assets/css/*.css` — a step that never runs in the local Docker dev server, so this was
invisible in every check I ran before pushing.

PurgeCSS decides whether to keep a CSS rule by checking whether its selector's tokens appear in
the static HTML it scans. That works fine for plain class/id selectors (`.cv .badge` survived
untouched), but the capitalization rule uses **attribute selectors** —
`a[href$="/news/"]` — and PurgeCSS's extractor can't verify those against HTML at all. Rather
than keep the rule when unsure, it silently drops it. Confirmed directly: the live
`assets/css/main.css` had **zero** occurrences of `capitalize`.

### Why the first attempted fix (a `greedy` safelist regex) also failed

`purgecss.config.js` already safelists a couple of runtime-injected classes (`medium-zoom-*`) for
exactly this class of problem, so the fix was to add a `greedy` regex safelist entry too. First
attempt — a regex matching the literal minified selector text
(`/article>h2>a\[href\$=/`) — still didn't work. Reproduced PurgeCSS locally (via its JS API,
run inside the Docker container's Node runtime to match CI's environment) and isolated the cause
experimentally: PurgeCSS v8's `greedy` safelist tests its regex against each **individual
selector node** (`post`, `article`, `h2`, `a`) — not the joined selector string, and not
attribute-selector text at all. A regex spanning two nodes, or targeting the attribute condition
itself, can never match; only a regex matching a single bare tag/class name can.

### The actual fix

`greedy: [/^h2$/]` in `purgecss.config.js`. Greedy safelisting keeps the **whole** selector
(attribute condition included) once *any* one node in it matches — so anchoring on the `h2` tag
node is sufficient, and `h2` legitimately appears throughout the real site anyway so this doesn't
meaningfully widen what PurgeCSS keeps elsewhere.

**Verified the fix, not just the theory.** `npx purgecss` fails outright on this machine (a
Windows-specific ESM path bug in PurgeCSS's own CLI loader — unrelated to this repo), so I
reproduced the full pipeline instead: production Jekyll build inside the Docker container →
PurgeCSS's JS API run directly via a scratch Node script (Node 20, matching CI) → confirmed the
rule survives. Also diffed selector-for-selector against a run *without* the `h2` safelist entry
to check for unwanted bloat: only 6 selectors are retained because of it — our 3 target rules,
plus 3 harmless, pre-existing `blockquote.block-{tip,warning,danger} h2` callout-box rules from
the theme that simply aren't exercised by current blog content. Total cost: **+333 bytes** on a
33KB file.

## What actually changed

- `purgecss.config.js` — `safelist` changed from a flat array to `{ standard: [...], greedy: [...] }`
  form; added `greedy: [/^h2$/]` with a comment explaining why (so nobody "simplifies" it back to
  the broken attribute-selector regex later).

## Verification

- Reproduced the exact CI pipeline locally (production Jekyll build + PurgeCSS) rather than
  trusting the dev server, since the dev server never runs PurgeCSS and would have hidden this
  bug the same way it did the first time.
- Confirmed `.post>article>h2>a[href$="/news/"]` (and the `/blog/`, `/publications/` variants)
  survive in the purged `main.css`, with `text-transform:capitalize` intact.
- Confirmed no unexpected bloat via a selector-level diff against an unsafelisted run.

## Open item

The profile photo is still the boat/canal picture — waiting on you to send the correct file
before I can update `assets/img/prof_pic.jpg`.
