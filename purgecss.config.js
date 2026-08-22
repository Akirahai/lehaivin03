module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
  safelist: {
    standard: [
      "collapse",
      "collapsing",
      "show",
      "dropdown-menu",
      "dropdown-item",
      "table",
      "table-dark",
      "table-hover",
      "table-responsive",
      "af-tooltip",
      "af-popover",
      "font-weight-bold",
      "font-weight-medium",
      "font-weight-lighter",
      // medium-zoom injects these at runtime, so they never appear in the static
      // HTML PurgeCSS scans; without them the zoom overlay's z-index rule is purged
      // and page chrome (scroll-progress bar, ToC) bleeds through a zoomed image.
      "medium-zoom-overlay",
      "medium-zoom-image--opened",
    ],
    // PurgeCSS's default extractor can't verify attribute selectors like
    // `a[href$="/news/"]` against the static HTML it scans, so standard
    // safelisting (which matches by class/id token) can't save them — it
    // silently drops the whole rule. This is what capitalises the About
    // page's "news" / "latest posts" / "selected publications" headings
    // (assets/css/main.scss).
    //
    // Greedy safelisting in this version of PurgeCSS tests its regex against
    // each individual selector *node* (tag/class/id), not the joined string
    // and not attribute-selector text — confirmed experimentally, since
    // /article>h2>a\[href\$=/ never matches even though that literal
    // substring is in the minified selector. A bare tag-name node is the
    // only thing reliably matchable, so anchor on `h2` — greedy semantics
    // keep the *whole* selector (including the attribute condition) once any
    // one node matches, so this is enough. `h2` appears throughout the real
    // pages anyway, so this doesn't meaningfully widen what gets kept.
    greedy: [/^h2$/],
  },
};
