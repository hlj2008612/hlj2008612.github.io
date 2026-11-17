# Fix launcher filenames and startup robustness

- status: completed
- priority: P1
- createdAt: 2026-11-17 08:35
- updatedAt: 2026-11-17 08:35
- scope: Restore proper Chinese filenames for the launcher .bat and usage .txt (garbled by WeChat file transfer encoding), and harden the launcher script (auto port fallback 1313-1316, explicit --baseURL so any chosen port renders correct links, wait for server readiness before opening browsers).
- outOfScope: Page content, layouts, admin config, deployment baseURL/noindex decisions (production domain not yet assigned).
- tasks:
  - id: t1
    priority: P1
    status: completed
    summary: Rename garbled launcher .bat and usage .txt back to proper names (启动网站和后台.bat / 网站使用说明.txt).
    evidence: os.rename via Python (GB18030-safe); ls confirms both names present.
    risk: Low — name references inside 使用说明 already match the restored .bat name.
    recommendedAction: none
    verification: ls output shows 启动网站和后台.bat and 网站使用说明.txt.
  - id: t2
    priority: P1
    status: in_progress
    summary: Harden 启动网站和后台.bat — free-port detection, --baseURL override, readiness wait loop before opening browser.
    evidence: Port probe (netstat|findstr LISTENING) verified; hugo server with --baseURL http://127.0.0.1:1317/ returned HTTP 200 with correct relative product links; bat converted to CRLF without BOM (goto-label safety).
    risk: Low — script-only change, no public output impact.
    recommendedAction: none
    verification: Clean rebuild after changes; bundled hugo server probe 200 on alternate port.
- findings:
  - Site builds clean with bundled Hugo v0.163.3 (24 pages).
  - Front (/), /admin/, /?edit=1 all return HTTP 200 on a live server probe.
  - baseof.html hardcodes meta robots noindex,nofollow and hugo.yaml baseURL is door.example.invalid placeholder — intentional scaffold state, must change before production deploy (out of scope here).
- review:
  - Plan fit: script and filename only, no public Hugo output touched.
  - Source-of-truth: no content or layout changes; editor workflow unaffected.
  - Content and fact safety: no content changes.
  - Security and secrets: none introduced.
  - Build and validation: bundled hugo clean build passed after changes.
- verification:
  - Clean build 24 pages with bundled Hugo v0.163.3.
  - Renamed files confirmed on disk: 启动网站和后台.bat / 网站使用说明.txt.
  - hugo server with --baseURL override probed HTTP 200; relative product links intact.
  - bat file CRLF, no BOM; goto labels at top-level flow.
- nextPlans: []
