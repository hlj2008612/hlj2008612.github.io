# Plan Index

Last updated: 2026-11-17

This folder records local implementation plans before code, content, layout, asset, function, configuration, or workflow changes are made.

## Active Plans

- plan: `2026-11-17-1055-analytics-automation.md`
  - status: `completed`
  - priority: `P0`
  - scope: Phase-2 analytics automation - GA4 gtag + GSC verification meta in baseof (config-driven via data/analytics_settings.json), admin data dashboard route (#/dashboard: KPIs, sources, pages, keywords, daily sparkline), admin 数据接入设置 collection, scripts/fetch_analytics.py (GA4 Data API + Search Console API via service account), 拉取统计数据.bat, credentials/ gitignored.
  - blockers: User one-time setup - GA4 property ID, GSC property URL, service account JSON key.
  - verification: node --check OK; YAML valid (13 collections); gtag injection live-tested on/off; graceful no-credentials run tested; deps installed.
- plan: `2026-11-17-1045-admin-live-preview.md`
  - status: `completed`
  - priority: `P0`
  - scope: Admin live preview - debounced auto-save on field/body input (700ms) with silent save + auto iframe refresh (Hugo rebuild <1s verified); preview iframes forced to preview=1 (visitor view, suppresses visual edit mode via sessionStorage flag clear); live sync status indicator in preview bar.
  - blockers: None.
  - verification: node --check both scripts OK; Hugo rebuild latency 1s live-tested; preview=1 returns 200 with edit mode inactive.
- plan: `2026-11-17-1020-edit-mode-link-guard.md`
  - status: `completed`
  - priority: `P0`
  - scope: Edit-mode link guard - global capture click handler blocks accidental navigation in visual editor (Ctrl+click to follow), hero button labels now inline-editable (saved as heroButtons override, live-tested).
  - blockers: None.
  - verification: node --check OK; heroButtons override renders (temp value on screen, restored clean); defaults render after restore.
- plan: `2026-11-17-1010-visual-text-inline-editing.md`
  - status: `completed`
  - priority: `P0`
  - scope: Visual editor v3 - inline text editing on live pages (hero eyebrow/title/subtitle/body via contenteditable, saved to page front matter hero* keys), blue-outline text targets, panel text tab, per-page front matter file mapping.
  - blockers: None.
  - verification: node --check OK; clean build; hero override chain verified earlier.
- plan: `2026-11-17-0945-split-config-sveltia-compat.md`
  - status: `completed`
  - priority: `P1`
  - scope: Config split - Sveltia keeps config.yml (7 JSON-only collections, md file collections unsupported by Sveltia); local admin v3 reads config-admin.yml (full 12 collections incl. page-content).
  - blockers: None.
  - verification: both YAML valid; Sveltia config has 0 md file collections; config-admin.yml served 200.
- plan: `2026-11-17-0935-page-content-collections.md`
  - status: `completed`
  - priority: `P0`
  - scope: Page-level text editing - hero overrides in page-modules.html (front matter heroEyebrow/heroTitle/heroSubtitle/heroBody/heroButtons) + 5 new config.yml file collections (页面内容: 首页/关于/联系/支持/应用); admin.js md-file-collection support.
  - blockers: None.
  - verification: live test TEMP-HERO-TEST override rendered; fallback buttons intact; YAML 12 collections valid; restored clean.
- plan: `2026-11-17-0929-admin-v3_1-split-preview-and-groups.md`
  - status: `completed`
  - priority: `P1`
  - scope: Admin usability increment - split live preview, field grouping, list search.
  - blockers: None.
  - verification: node --check OK; live assets updated.
- plan: `2026-11-17-0910-local-admin-editor-v3.md`
  - status: `completed`
  - priority: `P0`
  - scope: Local admin editor v3 — Sveltia UI pattern + config.yml contract, local File System Access persistence, form engine with 13 widget types, image upload, new-entry creation, Ctrl+S save.
  - blockers: None.
  - verification: build clean; YAML round-trip identical on all content files; /admin/ 200 on live server.

- plan: `2026-11-17-0855-seo-geo-sitewide-restructure.md`
  - status: `completed`
  - priority: `P0`
  - scope: Site-wide SEO/GEO template overhaul — head meta (index,follow, canonical, OG/Twitter), Organization/WebSite/BreadcrumbList JSON-LD, robots.txt + sitemap, visible FAQ partial, related-content internal links, lazy images, neutral default SEO copy.
  - blockers: None.
  - verification: Clean build; robots/canonical/JSON-LD verified in public output across page types; live server probes 200.

- plan: `2026-11-17-0835-fix-launcher-filenames-and-startup-robustness.md`
  - status: `completed`
  - priority: `P1`
  - scope: Restore proper Chinese filenames for launcher .bat / usage .txt (garbled by WeChat transfer encoding) and harden the launcher (free-port fallback 1313-1316, --baseURL override, readiness wait before opening browsers).
  - blockers: None.
  - verification: Clean build 24 pages; renamed files on disk; hugo server with --baseURL override probed HTTP 200; bat CRLF/no-BOM.

- plan: `2026-11-16-2141-visual-image-manager.md`
  - status: `review`
  - priority: `P0`
  - scope: Add a point-and-click visual image manager at /visual/ so non-technical editors can swap page images without knowing field names.
  - blockers: None.
  - verification: Clean build 24 pages/33 static files; inline JS syntax check passed; /visual/ returns 200 with all key elements and thumbnail assets reachable.

- plan: `2026-11-16-2130-editable-site-visuals.md`
  - status: `review`
  - priority: `P0`
  - scope: Expose page-level images (home hero, category images, channel banners, logo) to the CMS via a clean override layer grouped by purpose.
  - blockers: None.
  - verification: Clean build 24 pages/32 static files; functional test confirmed test images propagate to home hero (img + cssVars), category image, product hero, and logo; restored empty values afterwards.

- plan: `2026-11-16-2120-self-contained-cms-backoffice.md`
  - status: `review`
  - priority: `P0`
  - scope: Bundle a self-contained Sveltia CMS back office at /admin/ so the site opens after moving to another computer without the parent workspace.
  - blockers: None.
  - verification: Clean build (24 pages, 32 static files); node --check on CMS script passed; HTTP巡检 all front pages + /admin/ assets returned 200.

- plan: `2026-07-16-1400-contentops-site-repo-boundary.md`
  - status: `review`
  - priority: `P0`
  - scope: Site-owned Door ContentOps/Sveltia contract and framework-update isolation.
  - blockers: None.
  - verification: Boundary audit, HTTP config routing, package exclusion, and Hugo build passed.

## Completed Plans

- plan: `2026-07-14-2304-editor-compatibility-audit.md`
  - status: `completed`
  - priority: `P0`
  - scope: Door compatibility with the latest content editor workflow, including root editor wiring and Door site follow-ups.
  - currentReview: All listed P0/P1/P2 follow-ups were executed and validated locally.
  - completedFollowUps:
    - `P0-001`: Moved editor default/test ports to `5101-5105`.
    - `P0-002`: Added Door articles and media upload support to the lightweight editor workflow.
    - `P0-003`: Wired Door into Admin V2 real content read/review facade path resolution.
    - `P1-001`: Backfilled Door governance/provenance fields for collection entries.
    - `P1-002`: Aligned Door product/case templates with explicit editor fields.
    - `P1-003`: Added Door package scripts, pinned Hugo wrapper, and upload filename gate.
    - `P2-001`: Renamed non-ASCII upload assets and updated references.
  - remainingNotes:
    - Door remains `scaffold` / `build.enabled=false` in the root registry.
    - Admin V2 SVELTIA-08 e2e skips locally because the expected LVK fixture is absent.
    - Human review is needed before committing or promoting Door beyond scaffold status.

## Index Maintenance Rule

Whenever a plan under `plan/` is added, renamed, deleted, or materially updated, update this index in the same change set.

Each index entry must include:

- plan file path
- current status
- priority
- scope summary
- active blockers or high-priority follow-ups

Use bullet-list fields rather than markdown tables so agents can update entries safely.
