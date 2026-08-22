# 2026-08-22 (evening) — Real abstracts and verified DOIs on the Publications page

**Goal:** add the real abstracts to all four papers, and limit each entry to three buttons —
**Abs**, **DOI**, **Bib** (arXiv instead of DOI for the EMNLP paper, which is still in press).

**Status:** done. This closes two open items carried since the redesign entry ("paste real
abstracts", "add the real ITW DOI").

---

## 1. How the buttons work

Each button on a publication comes from one field in `papers.bib`. Read from
`al_folio_core`'s `_layouts/bib.liquid`:

| Field | Button | Link it builds |
| ----- | ------ | -------------- |
| `abstract` | **Abs** | expands inline |
| `doi` | **DOI** | `https://doi.org/<doi>` |
| `arxiv` | **arXiv** | `http://arxiv.org/abs/<id>` |
| `bibtex_show` | **Bib** | shows the entry inline |
| `html`, `pdf`, `code`, `poster`, `slides`, `supp`, `video`, `website` | extra buttons | — |

So getting "only Abs, DOI, Bib" meant **removing the `html` field** from every entry, not adding
anything. The old entries each rendered a fourth "HTML" button. There's now a comment block at
the top of `papers.bib` recording this mapping.

Note `doi` takes a **bare DOI, not a URL** — the layout prepends `https://doi.org/`. Pasting a
full URL there produces a broken double-prefixed link.

## 2. The DOIs — two of the three supplied links weren't DOIs

The links given were publisher PDF URLs, which can't go in the `doi` field:

| Paper | Supplied | Actual DOI |
| ----- | -------- | ---------- |
| CHI | `dl.acm.org/doi/pdf/10.1145/3706599.3720215` | `10.1145/3706599.3720215` (extractable) |
| AAAI | `ojs.aaai.org/.../article/download/42317/46278` | `10.1609/aaai.v40i48.42317` |
| ITW | `ieeexplore.ieee.org/iel8/.../11240270.pdf` | `10.1109/ITW62417.2025.11240270` |

The ITW one is not derivable from that URL — IEEE conference DOIs embed a conference record
number (`ITW62417`) that appears nowhere in the PDF path. I'd deliberately left this blank in
the earlier session rather than guess at it.

**Resolved by querying the Crossref REST API** (`api.crossref.org`), which is the authoritative
DOI registry, rather than inferring. All three were confirmed against it, and the returned
metadata matched the supplied BibTeX exactly — ITW pages 839–844, AAAI vol 40 no 48 pp
41492–41494, CHI pp 1–6. That cross-check is why the volume/page fields are now in the entries
too.

Live link check returned 302 (AAAI), 403 (CHI), 202 (ITW), 200 (arXiv). The 403 and 202 are
ACM's and IEEE's bot protection rejecting a headless request — not bad DOIs. The Crossref
registry lookup is the real verification.

## 3. The ITW abstract had three holes

The supplied text read "given a constraint __ and a design of 1D codes whose codewords satisfy
__" — the math symbols had been stripped by PDF copy-paste.

Rather than invent notation, found the paper on arXiv (**2509.01240**) and pulled the abstract
from there. The missing symbol is **𝓕** (`$\mathcal{F}$`).

Written into the `.bib` as a plain `F` rather than LaTeX: `_config.yml` sets
`bibtex_filters: [latex, ...]`, and its own comment warns that the latex filter can conflict
with MathJax. A plain letter renders reliably; the meaning is unaffected. If you want the proper
script-F, that's the thing to test carefully.

Also repaired two PDF line-break artifacts in the AAAI abstract: `projectionbased` →
`projection-based`, `realworld` → `real-world`.

## 4. Author names — left different on purpose

The three venues genuinely registered the name three different ways, confirmed via Crossref:

- ITW → **Viet Hai Le**
- CHI → **Hai Viet Le**
- AAAI → **Hai Le**
- EMNLP (arXiv) → **Hai V. Le**

Each `.bib` entry keeps the form its venue actually published, so the citation a reader copies
matches the official record. Instead of normalising the entries, widened the matcher in
`_config.yml`:

```yaml
scholar:
  last_name: [Le]
  first_name: [Viet Hai, Hai Viet, Viet H., Hai V., V. H., Hai]
```

Verified all four render with the name emphasised.

## 5. Kept: the co-first-author asterisks

The supplied EMNLP BibTeX has no asterisks, but the entry retains
`Hoang*, Long P. and Le*, Hai V.` plus the `annotation` field, as it had before. Co-first
authorship is worth surfacing, and `bib.liquid` renders the asterisks as superscripts. The
`annotation` field is in `filtered_bibtex_keywords`, so it doesn't appear in the Bib popup.

**Remove the two `*` characters from the author field if you'd rather the entry match the arXiv
BibTeX byte-for-byte.**

## 6. Verification

- Rendered buttons per entry, scraped from the built page:
  - Safety Paradox → `Abs, arXiv, Bib`
  - Unveiling AI Safety → `Abs, DOI, Bib`
  - Towards Multimodal LLMs → `Abs, DOI, Bib`
  - From 1D Codes to 2D Codes → `Abs, DOI, Bib`
- All four abstracts present and expanding.
- Author emphasised in all four.
- EMNLP venue renders as *In Proceedings of the 2026 Conference on Empirical Methods in Natural
  Language Processing (EMNLP), Main Conference*, 2026.
- Three `selected = {true}` papers still appear on the About page.
- All six pages 200, no build errors, style contract and Prettier pass.

## 7. Open items updated

Now closed: real abstracts, real ITW DOI.

Still open from the redesign entry: GitHub username in `_data/socials.yml`, real project images,
finishing the three blog drafts, and reconciling the EMNLP status in the CV PDF (it still says
"Decision Pending" while the site says accepted).
