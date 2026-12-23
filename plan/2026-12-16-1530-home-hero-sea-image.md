# Home Hero Image — 按标题生成东南亚风格配图

- status: `review`
- priority: `P1`
- createdAt: 2026-12-16 15:30
- updatedAt: 2026-12-16 15:50
- scope: 为首页 Hero 区块（`#home-hero`，标题 "Elevate Every Space"）生成与标题相符的东南亚风格配图，替换现有 `ai-hero-family-sea-v9.webp`；图片写入 `static/images/hero/`，并通过 `data/visuals_home.json` 的 `heroImage` / `heroAlt` 覆盖生效。
- outOfScope: 不改动 Hero 文案、按钮、徽章（15Y+）、CSS 布局与暗色渐变；不改动产品/案例/文章页图片；不做全站风格改版。

## tasks

- id: T1
  - priority: P1
  - status: `in_progress`
  - summary: 生成东南亚风格 Hero 候选图（门为主体 + 家庭生活场景各一张）。
  - evidence: 现有 Hero 图为母子在白色门旁玩耍，门本身不突出，与标题 "Elevate Every Space" 关联度弱；用户要求按标题生成且整体走东南亚风格。
  - risk: AI 生成图可能与真实产品外观不符；需人工确认门的款式是否接近碳晶门真实产品。
  - recommendedAction: 生成 2 张候选（纯空间/带人物），由用户挑选。
  - verification: 候选图本地落盘并可查看。

- id: T2
  - priority: P1
  - status: `pending`
  - summary: 将选定图片接入 `data/visuals_home.json`（heroImage + heroAlt）。
  - evidence: `layouts/partials/page-modules.html` 中 `$heroOverride = $visHome.heroImage` 会同时覆盖 CSS 背景 `--section-image` 与 `<img>` 的 `displaySrc`，是唯一生效入口。
  - risk: 只改 `page_modules.yaml` 不会生效（会被 visuals_home.json 覆盖）；需确认只改 visuals_home.json。
  - recommendedAction: 写入 `heroImage` 与英文 `heroAlt`，保持 alt 描述与画面一致。
  - verification: 本地服务器刷新后 Hero 背景与编辑模式缩略图均更新。

- id: T3
  - priority: P2
  - status: `pending`
  - summary: 构图校验——文字在左（深色渐变 105deg），主体需在右侧且左侧留白。
  - evidence: `static/css/enhance.css` `.json-module.is-hero` 使用 `linear-gradient(105deg, rgba(31,36,33,.86) 0%, .5 46%, .08 100%)` + `background-size: cover`。
  - risk: 主体居中会被文字遮挡；16:9 图在宽屏会被上下裁切。
  - recommendedAction: 提示词中要求主体靠右、左侧留白、主体垂直居中。
  - verification: 截图核对标题/副标题/按钮可读。

## findings

- Hero 图生效链路：`data/visuals_home.json` → `page-modules.html`（home 分支 `$heroOverride`）→ CSS `--section-image` 背景 + `json-media` 的 `<img>`（访客视图隐藏，编辑模式显示可点击缩略图）。
- Hero 容器：`min-height: clamp(560px, 82vh, 760px)`，fullBleed，容器宽 1500px，宽屏实际比例约 2.5:1，16:9 图会被上下裁切，主体需垂直居中。
- 站点整体配色：米白 `#F6F2EA` + 深森林绿 `#1E6B4F` + 金 `#D7B27A`，图片宜走暖米白/柚木/藤编/热带绿植的东南亚现代风。

## review

- Plan fit and scope boundaries: 仅替换首页 Hero 配图，不涉及结构与文案。
- Source-of-truth boundaries: 图片覆盖以 `data/visuals_home.json` 为准。
- Public Hugo output: 静态资源，无运行时依赖。
- Editor or management workflow impact: 编辑模式仍可通过 `data-edit-key="heroImage"` 点击换图，链路不变。
- Content and fact safety: AI 图为示意，不作为真实产品承诺；需人工确认门款与真实产品不冲突。
- Assets and media governance: 新图放入 `static/images/hero/`，旧图保留不删。
- Security and secrets: 无。
- Build and validation: Hugo server 热更新即可验证。
- Git and workspace hygiene: 不提交 `public/`、`resources/`。

## verification

- 已生成 2 张东南亚风格候选图（2688x1536，PNG）：
  - `generated-images/hero-sea-door.png`：门为主体、无人物，暖米白墙面 + 柚木地板 + 藤编灯与绿植。
  - `generated-images/hero-sea-family.png`：带人物的东南亚家庭生活场景，门同样在画面右侧。
- 构图符合要求：主体靠右、左侧留白，可承载标题与按钮的深色渐变。
- 预览页：`hero-preview.html`（工作区），模拟网站实际叠加效果。
- 尚未接入站点：等待用户选择候选图后再写 `data/visuals_home.json` 的 `heroImage` / `heroAlt`。
- 注意：候选图为 5MB 级 PNG，接入前建议转 WebP（现有 Hero 图为 348KB WebP）。

## nextPlans

- 若用户希望全站图片统一东南亚风格，可另开计划处理首页分类卡（category1-6）与产品图。
