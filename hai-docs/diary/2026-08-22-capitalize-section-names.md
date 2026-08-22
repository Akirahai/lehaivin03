# 2026-08-22 (later still) — Capitalising the section names

**Goal:** the site used al-folio's all-lowercase convention (`about`, `news`, `blog`…).
Switch to normal capitalisation.

**Status:** done. Navbar, page headings, and the About page's section headings all capitalised.

---

## 1. Navbar and page headings — front matter

The navbar label and each page's own `<h1>` both come from the same `title:` field, so one edit
per page covered both.

| File | Before | After |
| ---- | ------ | ----- |
| `_pages/about.md` | `about` | `About` |
| `_pages/news.md` | `news` | `News` |
| `_pages/blog.md` | `blog` | `Blog` |
| `_pages/projects.md` | `projects` | `Projects` |
| `_pages/publications.md` | `publications` | `Publications` |
| `_pages/cv.md` | `CV` | unchanged |

Checked first that nothing keyed off the lowercase strings (no `page.title == 'blog'`
conditionals anywhere in `_pages/`, `_projects/`, `_posts/`, `_news/`, `_data/`, or
`_config.yml`) and that no CSS was forcing the case. Clean rename, no side effects.

## 2. About page section headings — CSS

The `news`, `latest posts` and `selected publications` headings on the About page are **not**
front matter. They are hard-coded lowercase strings inside `al_folio_core`'s `about.liquid`:

```liquid
<h2><a href="{{ '/news/' | relative_url }}" style="color: inherit">news</a></h2>
```

Overriding that layout would mean creating `_layouts/`, which `npm run lint:style-contract`
fails CI on. So they are capitalised in CSS instead, in `assets/css/main.scss` (the stylesheet
the site already owns — see the previous entry for why it is that file and not another).

```css
.post > article > h2 > a[href$="/news/"],
.post > article > h2 > a[href$="/blog/"],
.post > article > h2 > a[href$="/publications/"] {
  text-transform: capitalize;
}
```

**Why keyed on the link target** rather than on position: the About layout is the only place
these three hrefs appear as a bare `<h2>` child of `<article>`. It also fails safe — if a future
gem version changes those links, the rule quietly stops applying instead of mis-styling
something else.

**Why blog posts are not affected:** `post.liquid` uses `<article class="post-content">` and
wraps content in `<div id="markdown-content">`, so a post's own `##` headings are never a direct
`article > h2` child. Verified: post headings compute `text-transform: none`, the three About
headings compute `capitalize`.

`$=` (ends-with) is used because `relative_url` prefixes the baseurl, making the real href
`/lehaivin03.github.io/news/`.

## 3. Verification

- Navbar renders `About · News · Blog · Projects · Publications · CV`.
- Page `<h1>`s: News, Projects, Publications, CV.
- About headings render News / Latest Posts / Selected Publications.
- Blog post content headings unchanged (`text-transform: none`).
- All six pages 200, no build errors, style contract and Prettier pass.

## 4. Note

This is a presentational capitalisation — the DOM text is still lowercase, which is fine for
screen readers (both read identically). If you would rather have the real text changed, that
needs a layout override and the CI trade-off described above.
