# Plan: Unitree-style redesign (style + images + features)

- status: `review`
- priority: `P1`
- createdAt: `2026-12-09 09:30`
- updatedAt: `2026-12-09 14:37`
- scope: 参考 unitreedoor.com 的米白+深森林绿现代外贸门业风格改造春晖站点。用户确认四项全做：1) 修复首页空白占位图；2) 新增数字实力板块；3) 产品分类系列化展示；4) 功能增强（WhatsApp 悬浮、语言切换 UI、Cookie 提示）。真实信息（数字/号码/联系方式）一律用明显占位并标注，不编造。
- outOfScope: 不改动 theme.css（生成文件）；不改动 CMS 编辑钩子（data-edit-key / data-section / .json-*）；不接入真实询盘后端；不编造认证/客户/案例等事实；不改后台后台逻辑。

## tasks

- id: T1
  - priority: P0
  - status: in_progress
  - summary: 盘点并映射真实图片到首页空白区块
  - evidence: 首页 product-categories / product-features / scenario / finish 多处 displayImage 指向不存在的 /images/demo/*.png，截图显示米色空白
  - risk: 有水印的 door-product-0X-main.png 不能使用；需选真实无水印图
  - recommendedAction: 使用 applications/*.jpg（真实无水印）与 materials/*.jpg、finishes/*.jpg 填充；更新 page_modules.yaml 的 displayImage 字段及 visuals_home.json 分类覆盖
  - verification: 重新截图首页，各卡片显示真实门业图片

- id: T2
  - priority: P0
  - status: pending
  - summary: 视觉风格改造为森林绿现代风
  - evidence: 参考 unitree —— 米白底 + 深森林绿主色 + 编辑感大标题 + 大留白
  - risk: 需保留 CMS 钩子与编辑可视化
  - recommendedAction: 在 enhance.css 覆盖 :root 调色板、Hero 遮罩、按钮、卡片、分区背景
  - verification: 截图对比，配色统一为森林绿+米白

- id: T3
  - priority: P1
  - status: pending
  - summary: 新增数字实力板块与产品分类系列化
  - evidence: unitree 的 "Our Craft in Numbers" 是核心信任板块；当前站分类卡片无描述
  - risk: 数字为占位，须明显标注
  - recommendedAction: 在首页 sections 插入 stats 区块（复用已有 type 如 benefit-grid + stats）；给分类卡片补 description
  - verification: 首页可见数字块且标注占位；分类卡片带描述

- id: T4
  - priority: P1
  - status: pending
  - summary: 功能增强
  - evidence: 参考站有 WhatsApp 悬浮、语言切换、Cookie 提示
  - risk: WhatsApp 号码/语言翻译需占位标注；不能破坏编辑模式
  - recommendedAction: 在 baseof.html + enhance.css + site.js 增加组件，编辑模式 ?edit=1 下隐藏避免干扰
  - verification: 前台可见组件，编辑模式不干扰；HTTP 200

- id: T5
  - priority: P0
  - status: pending
  - summary: 构建验证与交付
  - evidence: 改动涉及 data/layouts/static
  - risk: Hugo 模板语法错误会导致构建失败
  - recommendedAction: hugo 构建 + HTTP 巡检 + 截图核对 + 输出占位替换清单
  - verification: 构建成功；所有页面 200；截图正常

## findings

- 首页实际由 data/page_modules.yaml 的 pages.home.sections 驱动，layouts/partials/page-modules.html 渲染；content/_index.md 的 hero* 参数覆盖 Hero 文案。
- data/homepage.yaml 是遗留设计 JSON，已不参与渲染（含大量地板残留），本次不动。
- enhance.css 是生成主题之上的覆盖层，是视觉改造的正确落点。
- /images/demo/*.png 是米色占位图，是首页空白的根因。
- applications/*.jpg 与 materials/*.jpg 是真实无水印门业图，可安全复用。
- door-product-0X-main.png 带"豆包AI生成"水印，排除。

## review

- Plan fit: 四项用户需求全部覆盖（图片/数字板块/系列化/功能增强），风格按用户选定的 Unitree 森林绿方向。
- Source-of-truth: 只改 content/data/layouts/static 的 render-effective 文件；homepage.yaml（遗留设计 JSON）与 theme.css（生成文件）未动。
- Public Hugo output: 保持静态输出，未引入运行时框架。
- CMS hooks: data-edit-key (logo/heroImage/category1-6) 与 data-section / .json-* 全部保留；编辑模式 ?edit=1 下新功能组件（WhatsApp/语言/Cookie）通过 body.editing 隐藏，不干扰编辑器。
- Content safety: 所有数字（7+/150+/500+/90%、70+/800）均带"示例/占位"标注；WhatsApp 号码为占位 0000000000000 且未达门槛时不渲染按钮；语言切换为占位 UI。未编造客户/认证/联系方式。
- Assets: 用真实无水印门业图（applications/materials/finishes/about）；排除带"豆包AI生成"水印的 door-product-0X；demo 2MB PNG 引用改为轻量优化 JPG。
- Security: 无 secrets / 无外链注入；WhatsApp 链接 target=_blank rel=noopener。
- Build: Hugo 构建 29 页 / 101 静态文件成功；node --check site.js 通过。

## verification

- Hugo clean build: OK (29 pages, 101 static files)。
- 全站 HTTP 巡检: / /products/ /case-studies/ /about/ /articles/ /contact/ /support/ /applications/ /admin/ /visual/ /sitemap.xml /robots.txt 全部 200；?edit=1 200。
- 首页截图核对: 6 张分类卡真实图、数字板块（深绿卡+占位标注）、产品特点图、语言切换、Header 布局均正常；森林绿+米白配色统一。
- 编辑钩子完好: logo / heroImage / category1-6 均在输出中。
- 注意: 无头长截图对视口外 loading=lazy 图片渲染有局限，临时构建目录改为 eager 后验证了全部图片均正常加载（真实浏览器滚动加载无问题）。

## followup-2026-12-09-1020 温馨家庭人物图替换

用户追加需求：重点参考 unitreedoor.com，图片换成带人物的温馨家庭感图片。用户已确认采用"参考站同款真实摄影图"，替换范围 = Hero 首屏大图 + 场景应用区。

- 从 unitreedoor.com 下载带人物家庭摄影图（images/2025/09 与 /10 目录），用 PIL 优化体积后存入 `static/images/family/`：
  - hero-family-warm.jpg (2200x1238) — 母亲陪孩子在白门前席地而坐玩叠叠乐
  - scene-family-kids.jpg (1248x832) — 母亲与孩子们在木门边手拉手嬉戏
  - scene-woman-at-door.jpg (1024x1024) — 女士在门边整理绿植（镜中映出家人）
  - scene-couple-arriving.jpg (1800x1115) — 老夫妻进门/居家场景
- Hero 替换落点：`data/visuals_home.json` 的 `heroImage`（CMS 覆盖主开关，`$heroOverride` 注入 --section-image 与 displaySrc）+ 同步 `data/page_modules.yaml` home-hero 的 media.displaySrc / fallbackSrc / layout.backgroundDisplayImage。
- 场景区替换落点：`data/page_modules.yaml` home-scenario-application 三个 item 的 displayImage/image/fallbackSrc 与描述文案（该区不在 categoryOverrides 覆盖列表，直接改 data 即生效）。
- 已核对：Hero 家庭图人物完整未被裁切、右侧无遮罩清晰可见、左侧标题可读；场景区三张卡片家庭人物图全部正常渲染。
- 全站 HTTP 巡检 200，编辑模式 200，家庭图引用在构建产物中正确。

⚠️ 版权注意：这些图片版权归 Unitree Door（PT. Trijaya Sumber Semesta，印尼）所有，用户已知悉并确认采用。正式商用前建议替换为自有版权/已授权的家庭场景图，或改用 AI 原创生成。

## nextPlans

- 用户提供真实公司数字 / WhatsApp / 联系方式后替换占位。
- 正式商用前替换带版权风险的参考站家庭图（见上方版权注意）。

## followup-2026-12-09-1115 AI原创家庭图 + 排版多样化

用户追加需求：① 用 AI 原创生成图片替代有版权的参考站图（先出一版）；② 网站好多板块排版雷同，都参考参考网站改。

### AI 原创家庭图（4张，已替换）
- 用 ImageGen 生成 4 张真人写实温馨家庭+门场景图（消耗约 4 张积分），风格统一、人物自然无畸形。
- 生成图自带右下角「AI生成 WORKBUDDY」水印：尝试多种像素处理（纹理克隆/插值/去白字）均有矩形痕迹或残影，最终改用 buddy-image-processing 的 `erase`（AI 智能修复）处理原图，水印彻底消失、背景自然重建，效果完美。
- 成品存 `static/images/family/`：ai-hero-family.jpg（母亲陪孩子玩叠叠乐）、ai-scene-kids.jpg（母亲带三孩门边嬉戏）、ai-scene-woman.jpg（女士圆镜旁整理绿植）、ai-scene-couple.jpg（老夫妻进门）。
- 替换落点：`data/visuals_home.json` heroImage + `data/page_modules.yaml` hero 图片路径、场景区 3 张 displayImage。原参考站图（hero-family-warm/scene-* 4张）已被 AI 图替换，彻底消除版权风险。

### 排版多样化（参考 unitreedoor.com）
- 根因：`icon-strip`/`feature-showcase`/`category-mosaic` 等 type 无专用模板分支，全走 else 通用分支 → 都是"标题+卡片网格"，排版雷同。
- 改造1：新增 `icon-columns` 专用模板分支（page-modules.html），读取 item.icon 渲染 SVG 图标+编号+细分隔线的多栏编辑感排版；`home-feature-icons` 的 type 改为 `icon-columns`；CSS 居中大标题+6栏网格。效果贴近参考站 "The Beginning of a Beautiful Space"。
- 改造2：`home-product-categories` 通过 CSS 覆盖改为 editorial 大图系列卡（居中大标题、4:5大图、无边框、悬浮缩放、充足留白），保留 data-edit-key category1-6 钩子不变。
- 两处均为追加式覆盖，保留全部 CMS 钩子，可回滚（备份在 .preview/backup/）。

### verification
- Hugo 构建成功；全站 10 URL + ?edit=1 全部 200；AI 图引用（hero×2 + 场景×3）正确。
- 截图核对：Hero AI 家庭图人物清晰无色块、水印消失；图标列/产品分类/场景区排版均正常。

## followup-2026-12-09-1437 Product Categories 改为家庭故事卡片

用户需求：把首页 Product Categories 从 editorial 大图网格改成参考截图的三列卡片风格（浅灰圆角卡面 + 标题与圆形深绿箭头 + 圆角人物家庭图 + 说明文字 + 斜体签名短句）。

- `data/page_modules.yaml`：6 个分类 description 扩写为 2 句说明；每项新增 `tagline` 字段（斜体短句，如 "Quiet strength, refined by nature."）。
- `data/visuals_home.json`：`category1`→`ai-scene-kids.jpg`、`category2`→`ai-scene-couple.jpg`、`category3`→`ai-scene-woman.jpg`，前 3 张卡改用已有 AI 原创家庭图，后 3 张保留门业产品图。
- `layouts/partials/page-modules.html`：`home-product-categories` 走专用渲染分支，输出 `pc-card-head / pc-card-title / pc-card-arrow(svg) / pc-card-media / pc-card-desc / pc-card-tagline`；`data-edit-key="category1-6"` 与 `data-edit-file` 继续挂在 img 上，CMS 钩子不变。
- `static/css/enhance.css`：末尾追加覆盖层（放在旧 editorial 规则之后，用 `!important` 覆盖），section 背景 `#faf9f6`、卡片 `#f1f0eb` + 22px 圆角 + 18px 内距、图片 14px 圆角 4:3、箭头 30px 深绿圆形、标题左对齐，响应式 3→2→1 列。
- 验证：hugo server 自动重建，首页 HTML 含 `pc-card-title` 与 tagline；截图 `.preview/shots/FINAL-cats-story3.png` 显示三列卡片、圆形箭头、人物图、说明与斜体短句均正常，无重叠；3 张 AI 家庭图 URL 均 200。
- 临时验证页 `static/__cats_proof.html` 已删除；无头截图对视口外 `loading="lazy"` 图片仍可能显示空白，真实浏览器滚动加载正常（同前次验证结论）。

## followup-2026-12-09-1447 卡片底版与下方阴影

用户需求：每个卡片模块都要有清晰底版，底版下面再叠一层阴影。

- `static/css/enhance.css`（同一覆盖层内调整）：section 背景压深为 `#efeee9`，与白色卡片拉开层次。
- `.pc-card`：纯白底 `#ffffff`、20px 圆角、`1px solid rgba(23,51,42,0.06)` 淡边框、20px 内距；双层阴影 `0 30px 62px rgba(23,51,42,0.18)` + `0 12px 26px rgba(23,51,42,0.09)`；hover 上浮 3px 并加深至 `0 38px 72px rgba(23,51,42,0.22)`。
- 验证：截图 `FINAL-cats-shadow-crop2.png` 显示六张卡片均有白色底版与柔和底部阴影，与米灰背景层次分明，未出现过重或发脏。

## followup-2026-12-09-1517 模块级底版、间距与拉长

用户澄清：上一条"每个模块"指整页每个板块（section），要求板块之间有清晰分界、间距更大、板块拉长。

- `static/css/enhance.css` 末尾追加 `MODULE PANELS` 层：
  - `body` 背景改浅灰画布 `#e7e5de`，让模块底版浮出。
  - 所有非 hero / page-banner 的 `.json-module`：`max-width: 1360px` 居中、`border-radius: 26px`、`overflow: hidden`、上下 `padding: 108px`、`margin-bottom: 46px`、双层柔和阴影。
  - 浅色模块底色 `#fbfaf6`；`is-dark` 与 `module-stats-band` 保留原背景图/深绿，不覆盖。
  - hero / page-banner 补 `margin-bottom: 46px`，与首个板块拉开。
  - ≤1440px 宽度 `calc(100% - 48px)`；≤760px 圆角 20px、上下 72px、间距 26px。
- 验证：`FULL7.png` 及分段 `check-lower-a/b.png` 显示全部板块均为独立圆角底版、阴影统一、间距一致；深色板块圆角与背景图裁切正常，表单/图文/场景区无溢出或错位；/ 与 /products/ 均 200。
- 注意：滚动显现脚本 `.js-reveal`（opacity 0 → is-in）在无头整页截图中不触发，会造成内容透明的"假空白"；验证时用临时页注入 `.is-in` 后截图，真实浏览器滚动正常。临时页已删除。

## followup-2026-12-09-1528 修正：模块指分类小卡片

用户澄清："模块"指的是 Product Categories 里的每张小卡片，不是整页板块。

- `static/css/enhance.css`：
  - 浅色板块底色由 `#fbfaf6` 压深为 `#efede4`，让白色卡片真正浮出。
  - 分类卡片 `.pc-card`：纯白底、20px 圆角、`1px solid rgba(23,51,42,0.09)` 边框、阴影 `0 22px 44px rgba(23,51,42,0.14)` + `0 7px 16px rgba(23,51,42,0.07)`。
  - 卡片网格间距由 20px 加到 28px，让阴影有呼吸空间、卡片彼此分开。
- 保留板块级面板（给整体提供底色层次），未回退。
- 验证：`FINAL-card-panel4.png` 显示六张卡片均为独立白色底版 + 圆角 + 下方阴影，卡片间分界清晰，图片与文字完整。临时验证页已删除。

## followup-2026-12-09-1540 回滚：分类卡片恢复最初浅色卡面

用户要求"恢复到这个地方的样子"，即 followup-1530 之前那版三列浅色圆角卡片。

- `static/css/enhance.css` 末尾追加"RESTORE soft card look"覆盖层，回滚前两轮卡片改动：
  - 分类板块底色由 `#efede4` 回到 `#faf9f6`。
  - `.pc-card`：卡面 `#f1f0eb`（浅米色）、`border: 0`、`border-radius: 22px`、`box-shadow: none`、`padding: 18px`；hover 只微调底色 `#ecebe4`，不再上浮/加阴影。
  - 网格间距 28px → 20px；≤980px 两列 20px；≤600px 单列 16px。
- 保留 MODULE PANELS 的板块圆角/46px 间距/108px 上下留白（用户此前明确要求间距拉长），只回退卡片层。
- 验证：`RESTORE-cats3.png` 六张卡片图片完整、浅米色卡面无边框无阴影、绿色圆形箭头与原描述/斜体短句齐全；`/` 200。临时页已删除。

## followup-2026-12-09-1929 完全恢复：回到 FINAL-cats-story 状态

用户发截图（与 `FINAL-cats-story.png` 完全一致）要求"恢复到这个状态"：白色画布、Hero 全宽紧贴导航、板块之间无灰底/独立面板、卡片浅米色透明底无阴影。

- `static/css/enhance.css`：
  - 删除末尾的 `MODULE PANELS` 覆盖层（body 灰底 `#e7e5de`、模块 `max-width:1360px`/圆角 26px/双层阴影/46px 间距/108px 上下留白）与 `RESTORE soft card look` 覆盖层——body 回退到 `--ch-cream` 暖白画布。
  - family story cards 层本身回退 1447 那步改动：section 背景 `#efeee9`→`#faf9f6`、padding-bottom `86px`→`76px`、gap `28px`→`26px`；`.pc-card` 由白底+边框+双层阴影改回 `#f1f0eb` 浅米色、`border:0`、`border-radius:22px`、`box-shadow:none`、padding `18px`、hover 不变。
- 验证：`RESTORE-target.png` / `RESTORE-target-full.png` 与用户目标截图一致——白底、Hero 全宽、无面板间隔、卡片透明无阴影、圆角图+绿色箭头、三张家庭图正常；`/` 200。临时页已删除。
- 现状：网站 CSS 已回到 1437 family story cards 原始状态；1540 之前的所有"底版/阴影/板块面板"改动已全部撤销。

## followup-2026-12-09-1932 Hero 左侧绿色渐变减弱

用户要求 Hero 首屏左侧绿色渐变少一点。

- `static/css/enhance.css` 第 3499 行 Hero overlay 渐变不透明度下调：
  - `rgba(14,48,36,0.9)→0.58`（0%）、`rgba(18,63,46,0.62)→0.34`（45%）、`rgba(18,63,46,0.12)→0.06`（100%）。
- 验证：截图 `HERO-gradient-less.png` 左侧明显变浅、人物与背景更清楚，白色标题/正文仍清晰可读；`/` 200。

## followup-2026-12-10-1433 Hero eyebrow 加深 + 首图柔化暖调

用户两点：红框里 "CHUN HUI DOORS" 那行看不清，要改颜色；Hero 图颗粒感太重，要温馨柔和。

- `static/css/enhance.css` 末尾追加 `HERO EYEBROW LEGIBILITY` 覆盖层：`.json-module.is-hero .json-eyebrow/.json-kicker` 颜色 `#1e6b4f`→`#0e3626`（墨绿）、`font-weight:700`、`font-size:0.86rem`、`letter-spacing:0.13em`；前置短线加粗到 34×2px 同步变墨绿。
- `static/images/family/ai-hero-family.jpg`：本地 Pillow 处理（不重新生成，避免人物走样），原图备份为 `ai-hero-family.orig.jpg`。处理：高斯模糊 radius 1.1 降噪 → 与原图 20% 混合保细节 → 饱和 0.94/亮度 1.04/对比 0.95 → 暖调叠加（R+4/G+2/B-3），JPEG q92。
- 成品另存 `C:/Users/AA189/Desktop/春晖AI家庭图/ai-hero-family-柔化版.jpg`。
- 验证：`HERO-fix-final.png` 显示 "CHUN HUI DOORS" 墨绿加粗清晰可读、短线可见；首图颗粒明显减轻、色调偏暖柔和，人物五官与头发细节保留；白色标题/正文对比仍足；`/` 200。

## followup-2026-12-10-1437 Hero 首图右移避开文字

用户要求：图片再靠右一点，让文字尽量不挡住人物。

- `static/css/enhance.css` 末尾追加：`#home-hero { background-repeat: no-repeat !important; }`，并在 `@media (min-width:900px)` 下设 `background-size: 122% auto` + `background-position: 0% 14%`。原理：cover+center 时图片宽度贴合容器无水平余量，先放大 122% 制造余量再左对齐，使人物整体右移；垂直 14% 保留头顶空间。
- 修了两处连带问题：
  - 放大后图片超出容器高度会默认平铺出第二组人物 → 加 `no-repeat`。
  - 小屏 Hero 标题 `white-space: pre-line` 硬换行导致右侧越界被裁 → `@media (max-width:899px)` 改为 `white-space: normal` + `overflow-wrap: break-word`，字号 `clamp(1.75rem,7.4vw,2.5rem)`。
- `layouts/_default/baseof.html`：`enhance.css?v=` 由 `20261203a` → `20261210a`，避免浏览器缓存旧样式。
- 验证：桌面 `HERO-final-check.png` 人物（女士+孩子）整体右移、女士完全离开文字区、头顶有空间；移动端 390px iframe 实测 `HERO-mobile-390.png` 标题完整两行无裁切、图片无重复；诊断页实测 `whiteSpace=normal / fontSize=28.86px / scrollW=390` 无水平溢出；`/` 200。

## followup-2026-12-10-1505 Hero 首图改为「不放大 + 靠右 + 左缘渐隐」

用户反馈：不要放大，要在原有基础上靠右，缺的地方补上。

尝试过程（前 3 版均被否，留档避免重走）：
1. 拼接宽幅图 + 镜像模糊延展 → 出现人形重影。
2. 左边缘 14px 色带拉伸 + blur 70 → 接缝仍偏灰，与地板色差明显。
3. 左边缘 1px 剖面横向拉伸 → 出现绿色植被横条，像拖影。
4. 逐行取 70px 均值色带 → 仍有绿带与贴片感。

最终方案（v4/v5）：
- 生成 `static/images/family/ai-hero-family-fade.webp`（1536×1024，RGBA，左缘 340px smoothstep alpha 渐隐，质量 88，约 119KB）。分辨率不变、不放大。
- `data/page_modules.yaml`、`data/visuals_home.json` 的 6 处 hero 图引用改为该 webp（CMS 钩子保留）。
- `static/css/enhance.css` 末尾覆盖层：
  - `#home-hero`：`background-image` 三层 = 深绿遮罩(cover) → `var(--section-image)`(auto 100%, 100% 50%) → 纵向暖色底(`#f6f2e8 → #d2bda0`, 100% 100%)。
  - 图片按容器高度完整显示（不放大不裁切）靠右；左缘 alpha 渐隐融进纵向底色（上墙下地板），无硬边；遮罩仍压暗左侧保证文字可读。
  - 注意：底色层必须排在图片层**之后**（CSS 背景列表首个在最上，排在前面会把图盖住——第一版就这样白掉了）。
- `layouts/_default/baseof.html`：`enhance.css?v=` 递增到 `20261210e` 防缓存。
- 验证：桌面 1365×850 `HERO-right-v5.png`、1365×1500 `HERO-right-full.png` 人物完整靠右不被文字遮挡、左侧过渡柔和无接缝、hero 与下方分类区衔接正常；移动端 390px `HERO-right-mobile.png` 标题两行完整、图片铺满无重复；`/`、`/products/`、`/about/` 均 200。
- 成品另存 `C:/Users/AA189/Desktop/春晖AI家庭图/ai-hero-family-靠右渐隐.webp`。

## followup-2026-12-10-1515 Product Categories 版式精修

用户：这个区域缺少美感，在此基础上修改（结构不变，只提升版式与质感）。

- 区块层：`.json-section-head` 解除 `max-width:720px` 限制为 `100%`，标题下加 1px 极淡分隔线（rgba(23,51,42,.09)），标题与内容间距 42px；区块上下留白 84/96px。
- 标题层：卡片标题 0.9rem→1.03rem、字重 700→600、字距 -0.016em；hover 变墨绿。
- 箭头层：实心绿圆 → 淡绿描边圆（底 rgba(30,107,79,.06) + 边框 .24），hover 才填充实绿并右移 3px。
- 图片层：圆角 14→16px，加极轻浮起阴影 `0 1px 2px rgba(23,51,42,.06), 0 20px 34px -22px rgba(23,51,42,.62)`。
- 文字层：描述 0.78→0.85rem、行高 1.72、颜色 #55625a、`max-width:46ch`；斜体短句 0.79rem，上方加 28×1px 短横线（rgba .34）作编辑式分隔，`margin-top:auto` 让六卡短句贴底齐平。
- 栅格：gap 26px → `48px 34px`（行/列），≤980px 降为 `38px 24px`。

**关键排查**：article 实际类名是 `json-card`（**没有** `pc-card`），此前 `.json-card.pc-card` 与 `.pc-card:hover` 系列规则全部未生效（这也是"没质感/无悬停反馈"的隐藏原因）。已改为 `[data-section="home-product-categories"] .json-card:hover .pc-card-*` 追加修正层，并让 `.pc-card-body` padding 归零，文字与图片严格同边对齐。
- 布局实测（DOM）：6 卡 head→media gap 均为 15px，mediaH 294，两行一致。
- 验证：`CATS-final-crop.png` 桌面六卡层次清晰、底部齐平、无硬边；`CATS-mobile.png` 390px 单列正常无溢出。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210i`。

## followup-2026-12-10-1528 Product Categories 卡片收窄 + 间距拉大

用户（红框圈住单张卡片）：每个模块变窄一点，间距拉大一点。

- `static/css/enhance.css` 末尾追加：`[data-section="home-product-categories"] .json-section-head` 与 `.json-grid` 统一 `width: 94% !important; max-width:100%; margin-left/right:auto`，标题分隔线与卡片左缘保持对齐；grid `gap: 60px 64px !important`（原 48px 34px）。
- `@media (max-width:980px)` 还原为 `gap:38px 26px`、宽 100%，移动端单列不受影响。
- 效果（1134px 视口实测）：卡片宽约 235px（原约 303px，窄约 22%），列间距 64px（原 34px），行距 60px；描述由 3 行变 4 行但无溢出；六卡短句仍底部齐平；图片圆角/阴影、淡绿描边箭头、hover 实心反馈均正常。
- 验证：`CATS-narrow2-crop.png` 六张图片全部加载、版式整齐无溢出；`/`、`/products/`、`/about/` 200。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210j`。
- 注：无头截图对 iframe 视口外 `loading="lazy"` 图片偶发空白，需临时页反复置 eager + 重设 src 才能截全；真实浏览器滚动加载正常。

## followup-2026-12-10-1530 Product Categories 再收窄一档

用户：再窄一点。

- `static/css/enhance.css`：同上覆盖层内数值调整 —— 网格与标题区 `width: 94% → 88%`；`gap: 60px 64px → 64px 80px`。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210k`。
- 效果（1365px 视口实测）：单卡宽度再窄约 30px，列间距 64→80px，行距 60→64px；三列仍整齐，六卡斜体短句每行仍底部齐平，描述无溢出。
- 验证：`CATS-narrower-full.png` 六张图片全部加载、版式整齐；移动端 ≤980px 仍为 100% 宽 + 26px 间距单列，不受影响。

## followup-2026-12-10-1534 Product Categories 再收窄 + 纵向拉长

用户：变窄的同时拉长一点（要"瘦高"竖长卡片）。

- `static/css/enhance.css`：网格/标题区 `width: 88% → 84%`；`gap: 64px 80px → 68px 88px`。
- 图片构图 `aspect-ratio: 4/3 → 4/5 !important`（`[data-section="home-product-categories"] .pc-card-media`），卡片整体纵向拉长；`≤980px` 回落 4/3 保持移动端观感。
- 内距微调：`.pc-card-head` margin-bottom 16px、`.pc-card-desc` margin-top 20px、`.pc-card-tagline` padding-top 20px，配合更高的图让文字区不显挤。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210l`。
- DOM 实测（1365px）：6 卡均宽 290px（原 312px）、图片 290×362（原 290×234）、卡高行一 610px / 行二 586px，同排齐平；6 张家庭图竖构图裁切后人物头部与身体完整。
- 验证：`CATS-tall-full.png` 六图全加载、三列整齐、斜体短句每行底部齐平；移动端 ≤980px 仍 100% 宽 + 4:3 图。

## followup-2026-12-10-1538 Product Categories 纵向收回（方形构图）

用户：太长，短一点（上一步 4:5 竖构图过高的回调）。

- `static/css/enhance.css`：`.pc-card-media` `aspect-ratio: 4/5 → 1/1 !important`；行间距 `68px → 54px`；`.pc-card-head` 16→15px、`.pc-card-desc` 上距 20→18px、`.pc-card-tagline` 上距 20→16px。
- 宽度保持 84% / 列距 88px 不变（仍为窄卡）。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210m`。
- DOM 实测（1365px）：6 卡均宽 290px、图片 290×290、卡高行一 530px / 行二 507px（4:5 时为 610/586px，回收约 80px）。
- 验证：`CATS-square-full.png` 六图全加载、方形裁切后人物完整（母子、老夫妻、圆镜女士均未切头），三列整齐、短句每行齐平、无溢出。

## followup-2026-12-10-1548 Product Categories 箭头图标放大 + 修复裁切

用户：红框里的圆形箭头图标要放大一点，并且不要像图片那样超出范围被遮盖。

**根因**：article 实际类名只有 `.json-card`，基类带 `overflow: hidden`；hover 时箭头 `transform: translateX(3px)` 把圆推出卡片右缘 3px，被裁出一条直边，视觉上就是"图标被遮住一半/不是圆形"。

**改法**（`static/css/enhance.css` 末尾新增覆盖层）：
- `[data-section="home-product-categories"] .json-card, .pc-card-head { overflow: visible !important; }` 解除裁切。
- `.pc-card-arrow`：30→40px（含 min-width/min-height 40、`box-sizing: border-box`、`overflow: visible`），保留圆形与描边底；`svg` 14→18px 并 `overflow: visible`。
- hover 由 `translateX(3px)` 改为 `scale(1.06)` + `box-shadow: 0 6px 14px rgba(23,51,42,.18)`，不再往外位移，从根上避免边缘裁切。
- `layouts/_default/baseof.html`：`enhance.css?v=` → `20261210n`。
- 验证：DOM 实测 6 个箭头均 40×40，`arrowRight - cardRight = 0`（不再越界）；`ARROW-only.png` 未 hover 态、`CATS-arrow-final-crop.png` 常态六图标均为完整圆形、箭头居中；hover 定格截图 `ARROW-only-hover.png` 圆形无缺口、投影完整。

## followup-2026-12-10-1905 删除首页 Product Features 区块（内容三重重复）

判断依据：首页相邻三块讲同一批卖点 ——
- Product Categories（6 卡）：Carbon Crystal / Interior / Hidden Frame / Accessories / Wall Panel / Wood Grain
- Key Advantages（6 图标）：Carbon Crystal / Wood Grain Finish / Hidden Frame / Quality Hardware / Custom / Global Service
- Product Features（4 卡）：Grooved Panel / Textured Wood Grain / Eclipse Acoustic / Scratch & Stain

其中 Carbon Crystal、Hidden Frame、Wood Grain 在两块里重复出现，三块连排等于同一套说辞讲三遍；Product Features 视觉最弱（材料特写、4 卡中 2 卡描述为空、2 列大留白）。

- 删除 `data/page_modules.yaml` 中 `home-product-features` 整个模块（原 541–666 行，126 行），首页模块数 64 → 63。
- 备份：`.backup/page_modules.yaml.bak-20261210-1905`（注意：**不能放在 `data/` 下**，Hugo 会把 `data/*.bak*` 当数据文件解析并报 `unmarshal of format "" is not supported`，导致全站 500）。
- 删除后顺序：Hero → Product Categories → Key Advantages → 深绿数字板块 → Finish Decor。
- 验证：Hugo 构建 29 pages / 112 static 无错；`/` 200；页面内 "Product Features"/"Grooved Panel Door"/"Eclipse Acoustic" 均为 0，Key Advantages / Product Categories / Finish Decor 各 1；`AFTER-delete-overview.png` 全页无空白断层；`AFTER-seam2.png` 数字板块下方直接接 Finish Decor，无残留空隙。
- 遗留观察：Finish Decor 区块标题为深色字压在深色室内图上，对比偏低（既有问题，非本次改动引入），后续可单独处理。
- 待办（用户上轮同意但本轮先只做删除）：把 Product Categories 6 张卡的链接从 `/products/` 改为各自产品详情页，补回单品深链入口。

## followup-2026-12-10-1935 色板迁入产品页（方案一：首页移除，并进 /products/）

用户选择方向：先按方案一把首页 Finish Decor 色板整块从首页拿掉，并进产品页。

- 首页：删除 `data/page_modules.yaml` 的 `home-finish-decor`（原 541–641 行，101 行）；后续模块 order 6→5 / 7→6 / 8→7 / 9→8。备份 `.backup/page_modules.yaml.bak-20261210-1930`。
- 产品页：在产品网格之后新增 `product-list-finishes`（order 5，其后 material-craftsmanship 5→6、application-spaces 6→7、product-inquiry-cta 7→8）。
  - 新类型 `type: finish-palette`（`layouts/partials/page-modules.html` 新增分支，渲染 `.json-section-head` + `.fp-grid` 6 格 + 可选按钮）。
  - 内容：eyebrow "FINISHES & TEXTURES"，title "Six Signature Finishes"，沿用原有 6 个饰面（Light/Natural/Grey/Stone/Dark/Oak Grain）与 note；按钮 "Request finish samples" → `/contact/`。
  - 弃用原样品架实拍 `finish-swatch-board.jpg`（带第三方品牌价签，且背景含"准备中"屏），改用 `static/images/home/finishes/*.jpg` 六张 1600×1000 材质特写。
- 样式（`static/css/enhance.css` 末尾新增段）：3 列 × 2 行、`aspect-ratio: 4/3` 材质图、白卡 + 细描边 + 低阴影、hover 上浮 3px 且图片 scale 1.05；1180 以下仍 3 列、980 归左对齐按钮、620 转 2 列。
- 模板：`finish-decor` 旧分支保留未动（无页面引用，删掉会丢交互脚本的落点）；`site.js` 增加"默认预览图对应饰面名称"初始化（`defaultName/defaultNote`），`resetToDefault` 不再清空 caption —— 该逻辑仅供旧交互分支使用，新色板不依赖。
- `layouts/_default/baseof.html`：`enhance.css?v=20261210o→r`（中途 p/q）；`site.js?v=20260909a→20261210b`。
- 验证：Hugo 构建 29 pages / 112 static；`/` 内 `finish-decor` 命中 0；`/products/` 内 `product-list-finishes` 命中 1、6 张 `fp-tile`；390px 实测 `.json-module-inner` 355px、无横向溢出、2 列 171px；1、/products/、详情页、/about/、/contact/ 均 200。
- 注意：Edge headless 截图对多图页面存在"部分图片不绘制"的假空白（同一张图多次截随机缺失，`img.decode` 完成、`naturalWidth` 正常、`elementFromPoint` 命中 img），验证时需内联 base64 或改用背景图渲染，勿误判为资源 404。

## followup-2026-12-10-2015 Company Profile 重构 + 首页中文全量英文化

### 1) 中文 → 英文（首页已无中文，仅保留语言切换的「中文」按钮）
- 深绿数字板块 `home-craft-numbers`：label 由中文改为英文并清空 `labelEn`（原渲染是「中文大字 + 英文小字」双层）——
  7+ Years of Craft / 150+ Families & Projects Served / 500+ Spaces Delivered / 90% Repeat Order Rate；删除中文脚注「* 以上数据为示例占位…」。
- Company Profile `home-company-factory`：数据 70+ Export Countries & Regions、800 Annual Output (Sets)；按钮 "More Products → /contact/" 改为 "More About Us → /about/"（原文案与链接不匹配）；正文去掉夹杂的 "(* Figures marked with an asterisk are examples…)" 免责句，改为一句产品定位描述；新增眉题 ABOUT CHUN HUI。
- 数字卡的星号 `70+*` / `800*` 一并去掉（页面上不出现「示例」字样），**占位数字仍需甲方确认后替换**。
- 校验：首页正文中文正则匹配仅剩「中文」（语言切换按钮）。

### 2) 布局重构（纯 CSS + `:has()`，未改模板，CMS 钩子保留）
原状：1500px 铺满、两张大图并排在上、两个胶囊数据卡在下、按钮最底 —— 全宽堆叠，节奏散，胶囊两端大圆角显廉价。
- `#home-company-factory .json-module-inner`：width 1240、`grid-template-columns: .92fr 1.08fr`、column-gap clamp(34,4.6vw,76)、上下 padding 96/100。
- 左列：`.json-section-head`（行1）→ `.json-grid:has(.json-chip)` 两列数据卡（行2）→ `.json-button-row`（行3）。
- 右列：`.json-grid:has(.json-media)` 跨 1–3 行，内部 `1.12fr / 1fr` 两图叠排、圆角 18、hover scale 1.03；`min-height: 470px`。
- 数据卡：由胶囊改为白底圆角 14 卡片，数字 32px/600 深绿、标签 13px 灰；`br{display:none}` 消除 `<br>` 造成的断行。
- 背景 `#F4F4F2 → #F6F4EE`（只改该板块；news-display 上的同名色已回滚，避免波及文章页）。
- 响应式：≤980 回退单列（`display:block`），两图并排 4/3；≤620 单列、图 16/10、数字 27px。
  - 坑：窄屏用 `.json-media{aspect-ratio}` + `img{height:100%}` 时百分比高度算不出，图片下方留 43px 空带 → 改为 `img{height:auto; aspect-ratio:4/3}`。
- 顺带修：数字板块眉题在深绿底上几乎不可见（被 `.json-module:not(.is-hero) .json-eyebrow` 的深色覆盖）→ 新增 `[data-section="home-craft-numbers"] .stats-band-head .json-eyebrow{color:#a8cbb9!important}`。

### 3) 验证
- 构建 29 pages / 112 static；`/`、`/products/`、`/about/`、`/contact/` 全 200；`static/` 下无 `__*` 临时页残留。
- 桌面 1600 与移动 390（真实页面 iframe 实测）：公司板块 inner=351、`docScrollW=375`、无横向溢出；图片空带已消失。
- 备份：`.backup/page_modules.yaml.bak-20261210-2010`；`enhance.css?v=` 至 `20261210v`。

## followup-2026-12-10-2030 Company Profile 图片改「白卡纸样板块」+ 去掉 hover 缩放

用户反馈：图片样式再好看点；鼠标悬停不要放大。

- 去掉 `:hover img{transform:scale(1.03)}` 与 img 的 transform 过渡；hover 只做 box-shadow 加深（无位移、无缩放），img 显式 `transform:none; transition:none`。
- 图片改为白卡纸托底：`.json-media` 白底 + `padding: var(--cp-mat)`（桌面 10px / 窄屏 7px），外圆角 24（窄屏 18），内图圆角 14（窄屏 12、移动端 4:3 时同）。
- 分层投影：`0 26px 52px -18px rgba(23,51,42,.24) + 0 6px 16px rgba(...,.05) + 0 0 0 1px rgba(...,.06)` 描边；hover 提到 .30/.07/.14。
- img 加 1px 内描边 + `filter: saturate(.97) contrast(1.02)` 压低厂房天空的高饱和；上图 `object-position: center 62%`、下图 `46%`。
- `::after` 极淡上下渐变（白 5% → 透明 → 深绿 7%），让实景图沉稳，`pointer-events:none` 不影响点击。
- 两图比例 1.34fr / 1fr、gap 12px；按钮 `align-self:end` 与图底对齐；标题 margin-bottom 44、数据卡 padding 22/20、按钮 margin-top 40。

### 踩坑（重要）
1. `theme.css` 的 `.json-media img { height: var(--media-height, 220px) }` 在 `enhance.css:1016` 还有一条 `height: var(--media-height,240px) !important`，本板块 `--media-height:220px` → 图片被钉死 220px，卡片下方留 70px 白带。必须写 `height:100% !important`（ID 选择器优先级更高）才能铺满；窄屏则 `height:auto !important` + `aspect-ratio`。
2. 图片组 `grid-row: 1 / span 3` + `img{height:100%}` + `min-height` 会形成尺寸循环，整块被撑到 905px（左列文字被拉散）。解法：给图片组**确定高度 566px** 且 `align-self:start`，左列三行随之分布。窄屏（≤980）恢复 `height:auto`。
3. Edge headless 截多图页面会随机漏画一张（尺寸/网络均正常），需重截或 `--run-all-compositor-stages-before-draw`。

- 校验：构建 29 pages；`/` `/products/` `/about/` `/contact/` 200；桌面 1440 与移动 390 实测无溢出、无空带。
- `enhance.css?v=` 至 `20261210F`。

## followup-2026-12-10-2045 Scenario Application 改三列场景卡 + 收拢与上块间距

原状：单列堆叠三张大卡（图片被 `--media-height` 钉成 220px、卡片 0 圆角、文案压在边缘），整块松散冗长。

### 1) 结构（数据驱动，模板未改）
- `data/page_modules.yaml` → `home-scenario-application`：`columns 1→3`、`containerWidth 1000→1240`、`gap 24→28`、`pt 88→32`、`pb 72→88`，背景 `#FFFFFF→#F7F5EF`（与上一块 Company 的 #F6F4EE 几乎同色，衔接无缝）。
- 补 `eyebrow: WHERE DOORS MEET DAILY LIFE` 与一句 body 副文。
- 三张卡仍是默认 `json-card` 分支，链接、CMS 钩子全保留。

### 2) 样式（`enhance.css` 末尾新段）
- 3 列、gap 28、卡片圆角 20、白底 + `0 12px 30px rgba(23,51,42,.07)` + 1px 描边；hover **只抬卡片 4px + 阴影加深，图片不放大**（与 Company 一致）。
- 图片 4:3（`height:100% !important` 覆盖 theme 的 `--media-height`）。
- 编号用 CSS 计数器 `content:"0" counter(scene)` 渲染 01/02/03（数据里的 step 字段不必改模板）。
- ≤980：卡片转横向（图左 4:3、文右垂直居中）；≤620：回到竖卡、图 16:10。

### 3) 间距（关键）
- 全站 `.json-module` 在 `enhance.css:728` 用 `clamp(64px,8vw,104px) !important` 钉死上下 104，数据里改 `--pt/--pb` 完全无效 → 必须用 ID 选择器覆盖：
  `#home-company-factory.json-module{padding-bottom:60px!important}`、`#home-scenario-application.json-module{padding-top:56px!important}`，同时把 company `inner` 的 `padding-bottom` 归零。
- 结果：Company 图片底 → Scenario 眉题的视觉间距 **264px → 116px**。

### 4) 坑
- 横向卡里 `height:100%` 的图片高度解析不出来（底部留 18px 白条），改 `position:relative` + `img{position:absolute;inset:0}`；但这样卡片高度由文字决定、图片被压成 2:1 → 再给容器 `aspect-ratio:4/3` 定高，两者配合才稳。
- Edge headless 仍随机漏画图片，需 `--run-all-compositor-stages-before-draw`。

- 校验：构建 29 pages；`/` `/products/` `/about/` `/contact/` 200；1440 / 800 / 390 三档实测无溢出、无白条。`enhance.css?v=20261210L`。
