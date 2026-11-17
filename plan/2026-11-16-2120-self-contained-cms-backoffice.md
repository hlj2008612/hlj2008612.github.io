# Self-Contained CMS Back Office

- status: `review`
- priority: `P0`
- createdAt: `2026-11-16T21:20:00+08:00`
- updatedAt: `2026-11-16T21:24:00+08:00`
- scope: Make the Door site's content back office self-contained so it opens after moving the package to another computer, without the parent `idwebsite` workspace.
- outOfScope:
  - No public page content or fact changes.
  - No packaging/zip creation (user will package after confirming).
  - No GitHub OAuth / remote collaboration setup (local workflow needs none).

## Findings

- The original zip contained only the Hugo site plus `config/contentops/sveltia.yml` (the CMS contract); it did NOT contain any CMS runtime. Per AGENTS.md and plan docs, the editor runtime lived in the parent workspace `H:/Github/idwebsite` (lightweight editor / portable GUI / Admin V2 on ports 5101-5105). After moving only the Door package, the back office cannot open.
- `static/_redirects` and `public/_redirects` contained `/admin/* /404.html 404`, explicitly blocking any admin path.
- Sveltia CMS is a single-file CDN SPA: an `admin/index.html` plus a sibling `config.yml` is sufficient. Its local workflow needs no proxy, no `local_backend`, and no Git credentials; it uses the File System Access API in Chromium browsers ("Work with Local Repository").

## Tasks

- id: `P0-001`
  - status: `completed`
  - summary: Bundle the CMS runtime into the site at `/admin/`.
  - evidence: Added `static/admin/index.html`, `static/admin/config.yml` (copy of site-owned contract), and a local `sveltia-cms.js` (v0.167.3, 2,611,935 bytes, syntax-verified). index.html loads local script first, falls back to CDN on error.
  - risk: Wrong global-variable detection could force needless CDN loads.
  - recommendedAction: Use script `onerror` fallback rather than probing `window.SveltiaCMS` (the bundle is an auto-running IIFE with no such global).
  - verification: `node --check` passed; page served with correct script tags.

- id: `P0-002`
  - status: `completed`
  - summary: Unblock the `/admin/*` route.
  - evidence: Removed the 404 rule for `/admin/*` from both `static/_redirects` and `public/_redirects`.
  - risk: Leaving the source redirect would reintroduce the 404 on next build.
  - recommendedAction: Keep the rule removed in source.
  - verification: `GET /admin/` returns 200.

- id: `P0-003`
  - status: `completed`
  - summary: Provide portable one-click startup and instructions.
  - evidence: Added `启动网站和后台.bat` (auto-detects bundled Hugo at `.cache/hugo/v0.163.3/win32-x64/hugo.exe`, serves on 1313, opens front + admin) and `使用说明-先看我.txt` (local-workflow steps, Chromium requirement, move-to-new-PC notes).
  - risk: Batch quoting/encoding with a CJK+space+parenthesis path.
  - recommendedAction: Use relative `%HUGO%` path after `cd /d "%~dp0"` and `chcp 65001`.
  - verification: Equivalent Hugo server command tested successfully; static files counted 32 (was 29).

## Verification

- Clean Hugo build: 24 pages, 32 static files, exit 0.
- `node --check static/admin/sveltia-cms.js`: passed.
- HTTP巡检: all front pages, CSS/images, and `/admin/`, `/admin/sveltia-cms.js`, `/admin/config.yml` returned 200.
- Local-edit runtime behavior in-browser (File System Access "Work with Local Repository") requires a Chromium browser on the user's machine; not exercised headlessly here.

## Review

- Public Hugo output unchanged in content; only static admin assets + redirects added.
- Front-end pages do not depend on the CMS at runtime (still pure static output).
- No secrets or credentials added; local workflow needs no auth.
- Back office now travels with the package; removing parent-workspace dependency.

## nextPlans

- Optional: add GitHub OAuth (`base_url` to Sveltia CMS Authenticator) only if remote multi-user editing is later required.
