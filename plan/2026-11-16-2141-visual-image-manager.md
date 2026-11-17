# Visual Image Manager

- status: `review`
- priority: `P0`
- createdAt: `2026-11-16T21:41:00+08:00`
- updatedAt: `2026-11-16T21:47:00+08:00`
- scope: Provide a point-and-click, visual page for swapping all page-level images so non-technical editors never need to understand CMS field names.
- outOfScope:
  - No change to data model or template override logic from plan 2026-11-16-2130.
  - No deployment.

## Findings

- Editors could not tell which CMS field mapped to which on-page image (`heroImage`, `category1..6`, etc.). A visual, layout-like UI is needed.

## Design

- Added `static/visual/index.html` -> served at `/visual/`.
- Pure static, self-contained (inline CSS/JS, no external deps, offline-capable).
- Uses the File System Access API (`showDirectoryPicker`) — same mechanism as Sveltia local workflow — so it writes real project files with no proxy/backend:
  - user authorizes the project root (folder containing `.git`) once;
  - on image change: writes the file to `static/uploads/visuals/<field>_<timestamp>.<ext>`, updates the matching key in `data/visuals_*.json`, then refreshes a live preview iframe.
- Layout mimics the real homepage: a large hero banner slot + a 3x2 grid of category image slots, plus channel banners and a site-logo slot. Each slot shows the currently effective image (custom value or default) and a "customized/default" badge.
- Live preview iframe with a page selector for on-the-spot verification.
- Shares the same three JSON files as the CMS `visuals_*` collections, so the two UIs stay in sync.

## Verification

- Inline JS extracted and `node --check` passed.
- Clean build: 24 pages, 33 static files (was 32), exit 0.
- `GET /visual/` returns 200 and HTML contains all key elements; default thumbnail assets return 200.
- Browser-level File System Access write flow cannot be exercised headlessly; requires a Chromium browser + user folder authorization (same limitation as Sveltia local workflow).

## Review

- Additive only; no changes to existing data/templates from prior plan.
- Startup bat and 使用说明 updated to surface `/visual/` as the recommended way to change images.
- No secrets or credentials added.

## nextPlans

- If editors need remote multi-user image editing, add GitHub OAuth to the git backend and switch this page to use the CMS API instead of direct file writes.
