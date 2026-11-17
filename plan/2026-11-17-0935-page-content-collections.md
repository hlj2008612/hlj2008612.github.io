# Plan: 2026-11-17-0935-page-content-collections

- status: completed
- priority: P0
- type: feature
- scope: Make page-level titles and hero text editable from the admin (user request: "标题内容也要可以修改").
- changes:
  - layouts/partials/page-modules.html: hero copy override layer — page front matter keys heroEyebrow / heroTitle / heroSubtitle / heroBody / heroButtons take precedence over data/page_modules.yaml section text; default buttons remain the fallback when heroButtons empty.
  - static/admin/config.yml: 5 new file collections 页面内容 · 首页/关于我们/联系我们/服务支持/应用场景 (file: each content/*/_index.md, format yaml-frontmatter).
  - static/admin/admin.js: file collections may be Markdown front matter (parse via splitFM, body textarea, joinFM on save); per-collection preview URL map for page-content entries.
- verification: live test — front matter heroTitle/heroSubtitle TEMP values rendered on / (h1 + subtitle), default buttons intact; TEMP values restored; YAML valid with 12 collections; clean build.
- nextPlans: []
