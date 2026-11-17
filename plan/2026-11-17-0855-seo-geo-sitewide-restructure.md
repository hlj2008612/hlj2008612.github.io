# Site-wide SEO/GEO restructure

- status: completed
- priority: P0
- createdAt: 2026-11-17 08:55
- updatedAt: 2026-11-17 08:55
- scope: Template-level SEO/GEO overhaul across all pages, per user approval ("整个网页结构可以按你思路修改，所有页面，配合后面SEO和GEO"). Head overhaul (remove noindex, canonical, OG/Twitter, site-wide Organization/WebSite JSON-LD), robots.txt with sitemap + admin disallow, breadcrumb JSON-LD, visible FAQ section (GEO), related-content internal links on product/article/case detail pages, image lazy-loading, neutral default SEO copy in data files.
- outOfScope: Product/article factual copy (needs human source approval per AGENTS.md), production baseURL/domain, sveltia admin JS.
- tasks:
  - id: t1
    priority: P0
    status: completed
    summary: baseof.html head overhaul — index,follow (respect content robots front matter), canonical, OG/Twitter, Organization + WebSite JSON-LD.
    evidence: done — verified in public/ output
    risk: Medium — removing noindex changes crawlability by design (user requested SEO).
    recommendedAction: none
    verification: pending
  - id: t2
    priority: P0
    status: completed
    summary: layouts/robots.txt with Sitemap ref and /admin /edit /visual disallow.
    evidence: done — verified in public/ output
    risk: Low.
    recommendedAction: none
    verification: pending
  - id: t3
    priority: P1
    status: completed
    summary: Visible FAQ section partial (geo.questions/faq front matter) wired into product/article/case detail templates; GEO FAQ needs visible Q&A, not just JSON-LD.
    evidence: done — verified in public/ output
    risk: Low.
    recommendedAction: none
    verification: pending
  - id: t4
    priority: P1
    status: completed
    summary: Internal links — render related products on product detail (data computed but unused), related articles on article detail, related cases on case detail; BreadcrumbList JSON-LD on all detail/list pages.
    evidence: done — verified in public/ output
    risk: Low.
    recommendedAction: none
    verification: pending
  - id: t5
    priority: P2
    status: completed
    summary: Perf — loading=lazy on non-hero images, fetchpriority=high on hero; neutral default SEO copy in data/seo.yaml / site.yaml / hugo.yaml.
    evidence: done — verified in public/ output
    risk: Low.
    recommendedAction: none
    verification: pending
- findings:
  - Content front matter already carries robots: index,follow; baseof hardcoded noindex overrode it.
  - product-detail computes $related but never renders it — main internal-linking gap.
  - geo-jsonld.html is a solid per-page contract (Article/Product/Offer + FAQPage + HowTo) but is only wired into unused single-article.html; detail templates never emit it.
  - faq.html is an empty stub — GEO answers have no visible content.
- review:
  - Pending.
- verification:
  - Pending.
- nextPlans: []
