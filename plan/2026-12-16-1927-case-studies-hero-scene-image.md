# 2026-12-16-1927-case-studies-hero-scene-image.md

- status: `done`
- priority: `P1`
- createdAt: 2026-12-16 19:27
- updatedAt: 2026-12-16 19:27

## 背景

用户截图圈出顶部导航的 **Case Studies** 菜单项（当前页，`.nav a.is-active::after` 下划线），
其下方深色横条即 `/case-studies/` 页面 hero（`case-list-hero`）的背景图，要求"换成场景图"。

原图 `/images/banners/case-studies-hero.jpg`（2400×960）裁自 `cases/modern-villa-interior.jpg`，
是**门的近景特写**——门占画面大半、看不出空间关系，不符合"场景图"。

## 变更

- 新增 `static/images/banners/case-studies-hero-scene.jpg`（2400×960，2.5:1）：
  东南亚风格客厅全景——中间两扇胡桃木碳晶门（一扇关、一扇半开露出走廊），右侧柚木地板、
  藤编吊灯、藤椅、亚麻沙发、龟背竹与散尾葵，落地窗配亚麻纱帘；左侧留空米色墙面给标题。
- 删除旧图 `static/images/banners/case-studies-hero.jpg`。
- `data/page_modules.yaml` → `case-list-hero.media[0]` 的 `src` / `displaySrc` / `alt` / `name` / `label`
  改为新路径与新描述。
- `data/visuals_pages.json` → `caseStudiesHero` 改为新路径。

## 关键约束

- hero 区块 class 为 `json-module module-hero is-hero is-page-banner is-dark is-full-bleed has-bg-image`：
  图片是**背景图**（`background-size: cover; background-position: center`），不是 `<img>`；
  `.json-media` 在有背景图时被 `display: none` 隐藏。
- 显示框：`is-page-banner { height: var(--site-banner-height) }` = **520px 高 × 视口全宽**，
  比例随视口在 2.46:1（1280）~ 3.69:1（1920）之间浮动，故图片取 **2.5:1**、主体置于垂直中间带。
- 叠加 `linear-gradient(105deg, rgba(31,36,33,.86) 0%, .5 46%, .08 100%)`：
  **左侧被压暗约 86%**（放白色标题），主体必须放在画面中间偏右，左侧应留空墙面。
- AI 生成图右下角有 "AI生成 WORKBUDDY" 水印（3104×1344 原图约 x≥2920、y≥1250），
  裁切窗口取 `y[8, 1250]`（高 1242 = 3104/2.5）正好把水印排除在外。
- 换图时**同时改文件名**，避免浏览器缓存旧图。

## verification

- `curl http://127.0.0.1:1313/case-studies/` → `--section-image: url('/images/banners/case-studies-hero-scene.jpg')`。
- 新图 HTTP 200（367KB）；`data/` `layouts/` `content/` 中已无 `case-studies-hero.jpg` 残留引用。
- 按 1920×520 实际显示框 + 105° 渐变 + 标题叠加渲染预览核对：标题可读、两扇门完整、右侧客厅场景可见、无水印。
