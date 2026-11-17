# Editable Site Visuals (Page-Level Images)

- status: `review`
- priority: `P0`
- createdAt: `2026-11-16T21:30:00+08:00`
- updatedAt: `2026-11-16T21:40:00+08:00`
- scope: Make all page-level images (home hero banner, home category images, channel page banners, site logo) editable from the CMS, grouped by purpose for non-technical editors.
- outOfScope:
  - No content fact changes.
  - No deployment.
  - No change to the generated `data/page_modules.yaml` / `homepage.yaml` (complex derived fields; untouched).

## Findings

- Only 3 collections existed (products, case-studies, articles), all pointing to `content/`. No collection managed `data/`, so page-level images were not editable.
- Runtime data source is `data/page_modules.yaml` (`page-modules.html` reads `hugo.Data.page_modules`); `data/homepage.yaml` is an unused generated copy.
- Templates prefer `displaySrc`/`displayImage` and `cssVars --section-image` over `src`, so simply changing `src` would not change the rendered image. Most referenced `/images/...` source files don't exist, so `displaySrc` points at demo placeholders.
- Logo is rendered from `data/site.yaml:8 brand.logo` via `header.html`; not editable in CMS.

## Design

- Added a clean override layer: 3 small data JSON files, each managed by a Sveltia `file` collection, grouped by purpose:
  - `data/visuals_brand.json` <- collection `visuals_brand` (logo, footerLogo)
  - `data/visuals_home.json` <- collection `visuals_home` (heroImage, heroAlt, category1..6)
  - `data/visuals_pages.json` <- collection `visuals_pages` (products/case-studies/about/contact/articles/support heroes)
- Note: Sveltia `file` collections require JSON (`file:` must point to a `.json` path and `format: json`); a `.yaml` file path is rejected at config validation. Hugo reads `data/*.json` into `hugo.Data.<basename>`, so template keys are unchanged.
- Empty value = fall back to existing default; filled value = override. Non-destructive to complex generated data.
- Templates changed to prefer override values:
  - `header.html`: logo uses `visuals_brand.logo | default site.brand.logo`.
  - `page-modules.html`: per-pageType hero override resolved at top; applied to hero `<img>` displaySrc, hero alt, and `cssVars --section-image` via `replaceRE` (with has-bg-image class); home category images overridden by index within `home-product-categories`.
- Image fields use `widget: image` with `media_folder`/`public_folder` under `static/uploads/sveltia-content-desk/`, so uploads are reachable by templates.

## Verification

- Clean build: 24 pages, 32 static files, exit 0 (3 new data files consumed as Hugo data, not copied as static).
- Functional test: temporarily filled heroImage/category1/productsHero/logo with demo image paths, rebuilt, and confirmed those exact paths appear in the generated HTML for home hero `<img>`, `--section-image`, home category image, products hero, and logo. Restored all values to empty afterwards and rebuilt production `public/`.
- Config source and `static/admin/config.yml` are byte-identical; serving confirmed the 3 new collections are present.

## Review

- No generated data files modified; override layer is additive and reversible.
- Empty-by-default means zero visual change until an editor fills a field.
- Back-office grouping is purpose-oriented so non-technical editors can find images quickly.

## nextPlans

- If remote multi-user editing is needed later, add GitHub OAuth (`base_url`) to the git backend.
- Detail-page hardcoded placeholders (article/case/product detail templates) remain out of scope; their main images are already editable via each content entry's image field.
