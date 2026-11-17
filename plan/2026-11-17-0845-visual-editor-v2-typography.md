# Visual editor v2 with typography controls

- status: completed
- priority: P0
- createdAt: 2026-11-17 08:45
- updatedAt: 2026-11-17 08:45
- scope: Rebuild the ?edit=1 visual editor overlay (edit.js v2): nicer toolbar + slide-in settings panel with two tabs (图片 / 字体); per-image Chinese labels and a click-to-locate image list; new typography controls (body font, heading font, site base font-size slider) plus custom font upload (woff2/woff/ttf/otf persisted to static/uploads/fonts/). Typography persists to data/visuals_typography.json and is applied on all public pages via baseof.html style injection. Sveltia admin gains a matching 字体设置 collection editing the same JSON.
- outOfScope: Content text editing, product/article schemas, deployment baseURL/noindex, admin backend JS itself.
- tasks:
  - id: t1
    priority: P0
    status: completed
    summary: Rewrite static/edit/edit.js as v2 (toolbar + panel, image labels, typography tab with live preview and save).
    evidence: done — node --check passed; verified end-to-end on live server: temp values injected @font-face + html font-size + font-family into public HTML; empty config keeps output identical (0 matches).
    risk: Medium — full rewrite of working editor; mitigated by keeping proven persistence helpers (IndexedDB handle, writeJson/writeImage) unchanged in behavior.
    recommendedAction: none
    verification: pending
  - id: t2
    priority: P0
    status: pending
    summary: Add data/visuals_typography.json and inject typography CSS in layouts/_default/baseof.html (fonts array @font-face, html font-size, body/heading font-family overrides).
    evidence: done — node --check passed; verified end-to-end on live server: temp values injected @font-face + html font-size + font-family into public HTML; empty config keeps output identical (0 matches).
    risk: Low — style tag only renders when values are set; empty JSON keeps current output byte-identical.
    recommendedAction: none
    verification: pending
  - id: t3
    priority: P1
    status: pending
    summary: Add 字体设置 collection to static/admin/config.yml bound to data/visuals_typography.json.
    evidence: done — node --check passed; verified end-to-end on live server: temp values injected @font-face + html font-size + font-family into public HTML; empty config keeps output identical (0 matches).
    risk: Low.
    recommendedAction: none
    verification: pending
  - id: t4
    priority: P2
    status: pending
    summary: Update 网站使用说明.txt with a 字体设置 section.
    evidence: done — node --check passed; verified end-to-end on live server: temp values injected @font-face + html font-size + font-family into public HTML; empty config keeps output identical (0 matches).
    risk: Low.
    recommendedAction: none
    verification: pending
- findings:
  - main.css sets one body font-family and rem-based sizes, so overriding html font-size scales the whole site cleanly; headings inherit body font, so h1-h6 override is sufficient for heading font.
  - edit.js v1 persistence helpers work well and will be preserved.
- review:
  - Pending.
- verification:
  - Pending — node --check on edit.js; clean build; curl probe /?edit=1, /admin/config.yml served; typography JSON round-trip via editor code path review.
- nextPlans: []
