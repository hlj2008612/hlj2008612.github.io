# Plan: 2026-11-17-0929-admin-v3_1-split-preview-and-groups

- status: completed
- priority: P1
- type: feature
- scope: Admin v3 usability increment per user feedback ("不够方便，也无法预览").
- changes:
  - Editor split view: form column + sticky live preview iframe (same-origin Hugo output); 收起/刷新/新窗口 controls; preview auto-refreshes twice after save (0.9s/2.6s) to catch Hugo watch rebuild.
  - New entries: preview pane replaced by hint until first save (page does not exist yet); after save editor re-routes with preview.
  - Long forms (>8 fields) auto-grouped into collapsible cards: 基础信息 / 图片 / 内容区块 / SEO 与分享 / GEO·FAQ·事实来源 (SEO+GEO collapsed by default).
  - Collection lists: search box filtering by title/filename.
- verification: node --check OK; live server serves updated admin.js; build not required (static assets).
- nextPlans: []
