# Site Logo 替换为新 CHUN HUI 标识

- status: `completed`
- priority: `P1`
- createdAt: 2026-12-16 15:35
- updatedAt: 2026-12-16 15:45
- scope: 将站点 logo 全部替换为用户提供的新标识（红色 H 图形 + CHUN HUI 英文，2071x558 RGBA 透明底）；覆盖页头 logo、Organization JSON-LD logo；文件落地 `static/images/logo-chunhui-2026.png`，配置改 `data/site.yaml` 的 `brand.logo`。
- outOfScope: 不改 `static/favicon.svg`（浏览器标签页图标为独立图形，非页头 logo）；不删旧图 `logo-2026-06-01T14-16-00-614Z-ui-design.png`；不改 `data/visuals_brand.json`（保持空值，继续作为 CMS 覆盖层）；不改页脚（页脚不渲染 logo 图片）。

## tasks

- id: L1
  - priority: P1
  - status: `in_progress`
  - summary: 新 logo 文件落地 `static/images/logo-chunhui-2026.png`（ASCII 文件名）。
  - evidence: 源文件 `b7b8f3ccc33efd75f5b211f995cb5e10.png`，2071x558，RGBA 透明底，757KB；旧图 `logo-2026-06-01T14-16-00-614Z-ui-design.png` 为 954x642。
  - risk: 微信临时目录文件可能过期，需先复制进项目再引用。
  - recommendedAction: 复制到 `static/images/`，文件名保持 ASCII，避免上传文件名检查与编码问题。
  - verification: 文件存在且可访问（HTTP 200）。

- id: L2
  - priority: P1
  - status: `pending`
  - summary: `data/site.yaml` 的 `brand.logo` 指向新文件。
  - evidence: `layouts/partials/header.html` 用 `visuals_brand.logo | default site.brand.logo`；`baseof.html` 的 Organization JSON-LD 用 `brand.logo`。两者同源，改一处即可全站生效。
  - risk: 若 `data/visuals_brand.json` 的 `logo` 非空会覆盖默认值，需确认其为空。
  - recommendedAction: 只改 `site.yaml`；`visuals_brand.json` 保持空值，保留 CMS 覆盖能力。
  - verification: 渲染 HTML 中 `brand-logo` 的 `src` 指向新文件。

- id: L3
  - priority: P2
  - status: `pending`
  - summary: 校验页头显示尺寸与清晰度。
  - evidence: `static/css/enhance.css` `.brand-logo { max-width: 320px; height: 108px; object-fit: contain; }`，移动端 `max-width: 220px; height: 60px`。新图比例 3.71:1，在 320px 宽下高约 86px，可完整显示不裁切。
  - risk: 宽版 logo 在 78px 高的页头中可能偏大，必要时微调高度。
  - recommendedAction: 截图核对，必要时调整 `.brand-logo` 高度。
  - verification: 页头 logo 完整显示、不裁切、不溢出。

## findings

- 旧 logo 路径仅在 `data/site.yaml` 被引用（全项目检索确认），无其他硬编码引用。
- 页脚 `layouts/partials/footer.html` 只输出品牌名文字，不渲染 logo 图片；`footerLogo` 字段为空。
- `favicon.svg` 为独立设计的红底门形图标，与页头 logo 不是同一图形，本次不改。

## review

- Plan fit and scope boundaries: 仅换 logo 资源与一处配置引用。
- Source-of-truth boundaries: 默认 logo 以 `data/site.yaml` 为准，CMS 覆盖层 `data/visuals_brand.json` 保持空。
- Public Hugo output: 纯静态资源替换。
- Editor or management workflow impact: 页头 `data-edit-key="logo"` 编辑钩子不变，CMS 仍可覆盖。
- Content and fact safety: 无文案改动。
- Assets and media governance: 旧图保留，新图 ASCII 命名。
- Security and secrets: 无。
- Build and validation: Hugo server 热更新验证。
- Git and workspace hygiene: 不提交 `public/`、`resources/`。

## verification

- 新 logo `/images/logo-chunhui-2026.png` HTTP 200（758KB）。
- 页头渲染 `class="brand-logo" src="/images/logo-chunhui-2026.png"`；Organization JSON-LD 的 `logo` 同步指向新文件。
- 用户反馈新图标"违和"：源图为不透明白底（alpha 全部 255，背景 RGB≈251,252,254），在米色页头上出现白框。已处理：
  - 抠除与边界连通的白底并做边缘抗锯齿，裁掉四周透明留白，输出 2031x505（4.02:1）透明底 PNG。
  - 页头尺寸由 `max-width:320px; height:108px; margin:-15px 0` 改为 `max-width:210px; height:50px; margin:0`；移动端由 `220px/60px` 改为 `160px/40px`。
  - `enhance.css` 缓存版本号由 `?v=20261216Y` 升为 `?v=20261216Z`，避免浏览器读到旧样式。
- 原始白底图备份：`imgtool/logo-original-white-bg.png`（工作区，未放入站点）。

## nextPlans

- 如需同步浏览器标签页图标（favicon）与社交分享头像，另开计划处理。
