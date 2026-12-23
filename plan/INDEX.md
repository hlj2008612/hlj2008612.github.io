# Plan Index

Last updated: 2026-12-23

This folder records local implementation plans before code, content, layout, asset, function, configuration, or workflow changes are made.

## Active Plans

- plan: `2026-12-23-0915-contact-email.md`
  - status: `review`
  - priority: `P1`
  - scope: 将真实联系邮箱 `chh.mr.deng@gmail.com` 写入网站：联系页 Contact Info 邮箱卡片与表单脚注、页脚 Contact Us 栏 mailto 链接、Organization JSON-LD `email`。
  - blockers: 无。
  - verification: 构建 36 pages/190 static files/0 error；/contact/ 邮箱卡片与表单脚注均为新邮箱；26 个公开页面页脚 mailto 与 Organization JSON-LD email 均存在；public 无 `carboncrystaldoor.com` 残留。

- plan: `2026-12-22-0835-seo-longtail-optimization.md`
  - status: `review`
  - priority: `P0`
  - scope: 依据 MIHORAY SEO 分享会 PPT 做长尾关键词体系与全站 SEO 优化：语言标记纠错、TDK/meta keywords、搜索意图→长尾词→承接页映射、激活 AEO/GEO 的 FAQ+JSON-LD、图片 SEO、内链与结构化数据、技术 SEO。
  - blockers: 真实域名/联系方式/认证/案例数据仍为占位，需甲方上线前替换；AI 不编造。
  - verification: 构建 36 pages/190 static files/0 error；head 语言标记纠错 + meta keywords + hreflang + Product JSON-LD；26 页写入长尾词/seoTitle/seoDescription，产品/文章/案例激活 FAQ+FAQPage/HowTo；图片 sitemap 26 URL/51 image，XML 合法；本地 14 URL 全 200；结构化数据无重复。

- plan: `2026-12-17-0836-remove-dashed-edge.md`
  - status: `completed`
  - priority: `P1`
  - scope: 去掉产品图门框两侧细密横纹（虚线）。定位为 v4 柔和投影层在缩放时产生的周期条带伪影（x=526 列像素 185–240 交替），非门本身造型。移除投影层重出 v5，白门靠自身门框边线仍可辨。
  - blockers: 无。继续用新文件名 `-v5.jpg` 破缓存。
  - verification: v5 该列全为 255；16 张联系表无虚线；产品页/详情页 src 全部 v5；全站 10 页 200，无旧路径残留。备份 `_backup_v4/`。
- plan: `2026-12-17-0832-white-background-enlarge.md`
  - status: `completed`
  - priority: `P1`
  - scope: 产品卡片与首页新品图底色换成纯白，门放大到接近满幅、居中、门高一致。目录图门高 920→1040（画布 1400×1096），新品图门高→1160（画布 900×1200）；白底加柔和投影保证白门可辨。修复脚本 `extractChannel("a")`→`extractChannel(3)`，补跑完上次中断的 5/5 张新品图。
  - blockers: 无。已用 `-v4.jpg` 新文件名破缓存（模板 `fileExists` 不支持查询参数）。
  - verification: 16 张联系表目视白底纯净、无场景阴影残留、门高一致；产品页/详情页 11 张 src 全部 `-v4.jpg`，新品区块 5 张全部 `-v4.jpg`；全站 12 页 200，无旧路径残留；备份在 `_backup_v3/`。
- plan: `2026-12-16-2000-product-catalog-scene-removed.md`
  - status: `completed`
  - priority: `P1`
  - scope: 产品目录 11 张图去场景、门居中、门高统一、底色统一。修复上一版 3 处缺陷：Horizon/Nova/Verona 底部地面阴影残留、Horizon 右侧阴影色块、Atlas/Horizon 与其余 9 张底色不一致。底边改用「强边缘投影」（差异 >120）判定门的实边，框外一律纯底色不再柔边混合。
  - blockers: 无。用户浏览器可能仍缓存旧图，本次已改文件名为 `-v3.jpg` 破缓存。
  - verification: 11 张统一 1400×1096 画布、门高 920px、垂直居中 top=88、水平居中、底色 `#EEECE8`；线上拉取 4 张目视确认无场景无阴影；全站 18 页（7 个列表页 + 11 个产品详情页）全部 200；`content`/`data`/`layouts` 无旧路径残留。
- plan: `2026-12-16-1945-product-catalog-match-copy.md`
  - status: `completed`
  - priority: `P1`
  - scope: 产品目录 11 张卡片图逐张核对文案；Horizon Hidden Door（文案 White，图为浅灰）与 Nova Custom Door（文案 Beige，图为橙棕橡木）不符，AI 重新生成并按统一规格裁切；同步更新两条 `imageAlt`。
  - blockers: 无。用户浏览器仍缓存旧图，需硬刷新。
  - verification: 11 张门高 926–941、顶部 56–60、中心 x 696–700；全站 7 页 + 11 个产品详情页全部 200；11 张图 200。**事故**：曾给 `image` 字段加 `?v=2` 导致全站 500（`product-detail.html` 用 `fileExists (printf "static%s")` 校验，查询参数使 Windows 判定文件名非法），已全部回滚。
- plan: `2026-12-16-1927-case-studies-hero-scene-image.md`
  - status: `completed`
  - priority: `P1`
  - scope: `/case-studies/` 页面 hero 背景图由「门的近景特写」换成「东南亚风格客厅场景图」；同步更新 `page_modules.yaml` 与 `visuals_pages.json`，并改文件名规避浏览器缓存。
  - blockers: 无。
  - verification: 新图 `static/images/banners/case-studies-hero-scene.jpg` 2400x960（2.5:1，适配 520px 高全宽背景框），HTTP 200；页面 `--section-image` 已指向新图；无旧路径残留引用；按 1920x520 + 105° 渐变叠加标题渲染核对通过。
- plan: `2026-12-16-1940-faq-images-match-questions.md`
  - status: `completed`
  - priority: `P2`
  - scope: 联系页 `faq-quick` 区块 5 个问题的配图逐条核对图与问题是否相符；03（样品）与 05（安装图纸）不符，重新生成并替换；01/02/04 相符保留。
  - blockers: 无。Support 页 `support-faq` 的侧图仍为占位图，未处理。
  - verification: 新图 `static/images/faq/faq-samples.jpg`、`faq-installation.jpg` 均为 2400x800（3:1，适配 `.fq-media img` 约 3.3:1 显示框），HTTP 200；`/contact/` 渲染 5 项图片路径正确；按实际显示框渲染核对无水印、无接缝。
- plan: `2026-12-16-1925-page-banners-per-topic.md`
  - status: `completed`
  - priority: `P1`
  - scope: Products / Case Studies / About Us / News / Contact 五个页面 banner 背景图按主题分别替换（原来共用同一张占位图 `demo-wide.jpg`），全部使用项目现有实拍图。
  - blockers: 无。
  - verification: 5 张新图 `static/images/banners/*.jpg` 均为 2400x960；`data/visuals_pages.json` 与 `page_modules.yaml` 已同步；5 个页面 `--section-image` 均指向新图且 HTTP 200。
- plan: `2026-12-16-1852-product-catalog-uniform-doors.md`
  - status: `completed`
  - priority: `P1`
  - scope: 产品目录（All Products）11 张门图按卡片文案重选门型并统一门高、顶部位置与水平居中；缺的两张双开门按用户要求 AI 生成。
  - blockers: 无。
  - verification: 11 张图均为 1400x1096，门高 940px、上边距 58px、水平居中；`/products/` 渲染正常、HTTP 200；原图备份在 `static/images/products/catalog/_backup/`。
- plan: `2026-12-16-1540-new-product-launch-images.md`
  - status: `completed`
  - priority: `P1`
  - scope: 产品页「新产品发布」区块 5 张门图替换为产品册同色系门图，统一门的位置与大小；同步修正第 3 张卡片文案。
  - blockers: 无。
  - verification: 5 张新图均 900x1200、门体 x[190,710] y[45,1199]（宽 521）完全一致；`/products/` 渲染出 5 张新图与更新文案；图片 HTTP 200。
- plan: `2026-12-16-1535-site-logo-replace.md`
  - status: `completed`
  - priority: `P1`
  - scope: 站点 logo 替换为新 CHUN HUI 标识，抠除不透明白底并缩小页头尺寸。
  - blockers: 无。
  - verification: 页头与 Organization JSON-LD 均指向 `/images/logo-chunhui-2026.png`（透明底 2031x505，HTTP 200）；页头尺寸改为 210x50（移动端 160x40）；样式缓存版本号已升。
- plan: `2026-12-16-1530-home-hero-sea-image.md`
  - status: `review`
  - priority: `P1`
  - scope: 为首页 Hero（标题 "Elevate Every Space"）生成东南亚风格配图，替换现有母子图。
  - blockers: 等待用户从 2 张候选图中选择；接入前建议把 PNG 转 WebP。
  - verification: 已生成 `hero-sea-door.png`（门为主体）与 `hero-sea-family.png`（带人物），主体靠右、左侧留白；尚未写入 `data/visuals_home.json`。

- plan: `2026-12-14-1457-remove-case-list-cta.md`
  - status: `completed`
  - priority: `P1`
  - scope: 删除 Case Studies 列表页底部 Start Your Project CTA 区块，保留案例 Hero 与案例列表。
  - blockers: 无。
  - verification: Hugo 构建通过（36 pages）；Case Studies 200 且无 Start Your Project / case-list-cta / CTA 图片引用；保留 4 个案例列表区块；首页、案例详情、产品、Contact 均 200。
- plan: `2026-12-14-1451-restore-case-studies.md`
  - status: `completed`
  - priority: `P1`
  - scope: 撤销 Case Studies 移除操作，从备份恢复列表页、详情页、顶部导航与页脚入口。
  - blockers: 无。
  - verification: Hugo 构建通过（36 pages）；案例列表与 3 个详情均 200；首页导航与页脚恢复案例入口；sitemap 恢复 4 个案例 URL。
- plan: `2026-12-14-1443-remove-case-studies.md`
  - status: `completed`
  - priority: `P1`
  - scope: 移除 Case Studies 列表页、详情页、顶部导航与页脚入口；案例内容与模板移动到项目备份目录以便恢复。
  - blockers: 无。
  - verification: Hugo 构建通过（31 pages）；案例列表与 3 个详情 URL 均 404；首页/产品/Contact/About/News/Support 均 200 且无案例链接；sitemap 无案例 URL；首页截图确认导航已移除 Case Studies。
- plan: `2026-12-11-1357-inquiry-entry-streamlining.md`
  - status: `review`
  - priority: `P1`
  - scope: 精简全站询盘入口：Contact 保留完整联系方式与表单，首页和产品目录保留询盘表单，关于/文章/支持改为轻量 CTA；产品详情自动带入产品名；案例详情增加项目咨询 CTA；按用户选择暂不在页脚展示邮箱。
  - blockers: 表单仍未连接真实后台或邮件服务；公司联系方式仍为待核实占位信息。
  - verification: Hugo 构建通过（36 pages）；26 个公开 URL 全部 200；仅首页/产品目录/Contact 保留表单；11 个产品详情均带产品名预填链接；3 个案例详情均显示项目咨询 CTA；浏览器截图确认布局与 Contact 预填；公开页面无中文。
- plan: `2026-12-11-1005-product-catalogue-filter.md`
  - status: `review`
  - priority: `P1`
  - scope: `/products/` Product Grid 改为「All Products」全量目录；筛选器改为读取产品真实分类字段（Style / Application / Color / Opening Type / Finish），支持多选、分面计数、已选标签、结果计数、Reset、空状态、URL 同步与 `?category=` 深链兼容；筛选栏视觉重做（白卡工具条 + 深绿激活态 + 金色 Reset），卡片加品类标签与「颜色·开合·饰面」属性行；7 个草稿产品转为发布并补分类字段与配图。
  - blockers: 7 个新产品详情页仍使用模板兜底卖点（已改为中性文案）、无真实规格参数与正式产品图，需甲方补内容。
  - verification: Hugo 构建通过（36 pages）；`/products/` 输出 11 张卡片、5 个筛选维度 24 个选项；无头浏览器点击验证单维/组合筛选、分面计数、Reset、空状态、`?category=hotel-project-doors` 深链全部符合预期；390/768/1024/1280/1440 五档无横向溢出；全站 11 个 URL 均 200；非 admin 页面无中文。
- plan: `2026-12-09-0930-unitree-style-redesign.md`
  - status: `review`
  - priority: `P1`
  - scope: Unitree-style redesign — 米白+深森林绿现代外贸风格；修复首页空白占位图；新增数字实力板块（占位标注）；产品分类系列化；功能增强（WhatsApp/语言切换/Cookie 提示，占位标注）；followup1 把 Hero 与场景区换成带人物家庭图；followup2 用 AI 原创生成 4 张家庭图替换有版权的参考图（水印已擦除），并把雷同排版（图标区/产品分类）改为参考站 editorial 多样化排版；followup3 把首页 Product Categories 改为三列浅色圆角家庭故事卡片（标题+圆形深绿箭头+人物图+说明+斜体短句）。
  - blockers: 真实公司数字 / WhatsApp 号码 / 联系方式待用户提供后替换占位（见 data/site_features.json 与首页 stats）。参考站图版权风险已通过 AI 原创图替换消除。
  - verification: Hugo 构建 OK；全站 10 URL + ?edit=1 全部 200；截图核对 Hero AI 家庭图/图标列/场景区三张家庭图均正常；followup3 分类卡片新风格截图核对正常（三列圆角卡、箭头、人物图、斜体短句齐全）；CMS 编辑钩子（category1-6 等）完好。
- plan: `2026-11-22-1815-site-polish.md`
  - status: `review`
  - priority: `P1`
  - scope: Brand unify 春晖 CHUN HUI + Carbon Crystal Doors; bilingual zh/en; visual polish via new override stylesheet; fix interactions (mobile nav, form, lightbox, scroll reveal); SEO improvements; remove floor-industry leftovers from on-page copy.
  - blockers: Real domain / contact details / verified stats need owner approval before production launch.
  - verification: Clean Hugo build; all pages HTTP 200; bilingual titles/descriptions render; CMS edit hooks intact; JS syntax OK.
- plan: `2026-11-17-1055-analytics-automation.md`
  - status: `completed`
  - priority: `P0`
  - scope: Phase-2 analytics automation - GA4 gtag + GSC verification meta in baseof (config-driven via data/analytics_settings.json), admin data dashboard route (#/dashboard: KPIs, sources, pages, keywords, daily sparkline), admin 数据接入设置 collection, scripts/fetch_analytics.py (GA4 Data API + Search Console API via service account), 拉取统计数据.bat, credentials/ gitignored.
  - blockers: User one-time setup - GA4 property ID, GSC property URL, service account JSON key.
  - verification: node --check OK; YAML valid (13 collections); gtag injection live-tested on/off; graceful no-credentials run tested; deps installed.
- plan: `2026-11-17-1045-admin-live-preview.md`
  - status: `completed`
  - priority: `P0`
  - scope: Admin live preview - debounced auto-save on field/body input (700ms) with silent save + auto iframe refresh (Hugo rebuild <1s verified); preview iframes forced to preview=1 (visitor view, suppresses visual edit mode via sessionStorage flag clear); live sync status indicator in preview bar.
  - blockers: None.
  - verification: node --check both scripts OK; Hugo rebuild latency 1s live-tested; preview=1 returns 200 with edit mode inactive.
- plan: `2026-11-17-1020-edit-mode-link-guard.md`
  - status: `completed`
  - priority: `P0`
  - scope: Edit-mode link guard - global capture click handler blocks accidental navigation in visual editor (Ctrl+click to follow), hero button labels now inline-editable (saved as heroButtons override, live-tested).
  - blockers: None.
  - verification: node --check OK; heroButtons override renders (temp value on screen, restored clean); defaults render after restore.
- plan: `2026-11-17-1010-visual-text-inline-editing.md`
  - status: `completed`
  - priority: `P0`
  - scope: Visual editor v3 - inline text editing on live pages (hero eyebrow/title/subtitle/body via contenteditable, saved to page front matter hero* keys), blue-outline text targets, panel text tab, per-page front matter file mapping.
  - blockers: None.
  - verification: node --check OK; clean build; hero override chain verified earlier.
- plan: `2026-11-17-0945-split-config-sveltia-compat.md`
  - status: `completed`
  - priority: `P1`
  - scope: Config split - Sveltia keeps config.yml (7 JSON-only collections, md file collections unsupported by Sveltia); local admin v3 reads config-admin.yml (full 12 collections incl. page-content).
  - blockers: None.
  - verification: both YAML valid; Sveltia config has 0 md file collections; config-admin.yml served 200.
- plan: `2026-11-17-0935-page-content-collections.md`
  - status: `completed`
  - priority: `P0`
  - scope: Page-level text editing - hero overrides in page-modules.html (front matter heroEyebrow/heroTitle/heroSubtitle/heroBody/heroButtons) + 5 new config.yml file collections (页面内容: 首页/关于/联系/支持/应用); admin.js md-file-collection support.
  - blockers: None.
  - verification: live test TEMP-HERO-TEST override rendered; fallback buttons intact; YAML 12 collections valid; restored clean.
- plan: `2026-11-17-0929-admin-v3_1-split-preview-and-groups.md`
  - status: `completed`
  - priority: `P1`
  - scope: Admin usability increment - split live preview, field grouping, list search.
  - blockers: None.
  - verification: node --check OK; live assets updated.
- plan: `2026-11-17-0910-local-admin-editor-v3.md`
  - status: `completed`
  - priority: `P0`
  - scope: Local admin editor v3 — Sveltia UI pattern + config.yml contract, local File System Access persistence, form engine with 13 widget types, image upload, new-entry creation, Ctrl+S save.
  - blockers: None.
  - verification: build clean; YAML round-trip identical on all content files; /admin/ 200 on live server.

- plan: `2026-11-17-0855-seo-geo-sitewide-restructure.md`
  - status: `completed`
  - priority: `P0`
  - scope: Site-wide SEO/GEO template overhaul — head meta (index,follow, canonical, OG/Twitter), Organization/WebSite/BreadcrumbList JSON-LD, robots.txt + sitemap, visible FAQ partial, related-content internal links, lazy images, neutral default SEO copy.
  - blockers: None.
  - verification: Clean build; robots/canonical/JSON-LD verified in public output across page types; live server probes 200.

- plan: `2026-11-17-0835-fix-launcher-filenames-and-startup-robustness.md`
  - status: `completed`
  - priority: `P1`
  - scope: Restore proper Chinese filenames for launcher .bat / usage .txt (garbled by WeChat transfer encoding) and harden the launcher (free-port fallback 1313-1316, --baseURL override, readiness wait before opening browsers).
  - blockers: None.
  - verification: Clean build 24 pages; renamed files on disk; hugo server with --baseURL override probed HTTP 200; bat CRLF/no-BOM.

- plan: `2026-11-16-2141-visual-image-manager.md`
  - status: `review`
  - priority: `P0`
  - scope: Add a point-and-click visual image manager at /visual/ so non-technical editors can swap page images without knowing field names.
  - blockers: None.
  - verification: Clean build 24 pages/33 static files; inline JS syntax check passed; /visual/ returns 200 with all key elements and thumbnail assets reachable.

- plan: `2026-11-16-2130-editable-site-visuals.md`
  - status: `review`
  - priority: `P0`
  - scope: Expose page-level images (home hero, category images, channel banners, logo) to the CMS via a clean override layer grouped by purpose.
  - blockers: None.
  - verification: Clean build 24 pages/32 static files; functional test confirmed test images propagate to home hero (img + cssVars), category image, product hero, and logo; restored empty values afterwards.

- plan: `2026-11-16-2120-self-contained-cms-backoffice.md`
  - status: `review`
  - priority: `P0`
  - scope: Bundle a self-contained Sveltia CMS back office at /admin/ so the site opens after moving to another computer without the parent workspace.
  - blockers: None.
  - verification: Clean build (24 pages, 32 static files); node --check on CMS script passed; HTTP巡检 all front pages + /admin/ assets returned 200.

- plan: `2026-07-16-1400-contentops-site-repo-boundary.md`
  - status: `review`
  - priority: `P0`
  - scope: Site-owned Door ContentOps/Sveltia contract and framework-update isolation.
  - blockers: None.
  - verification: Boundary audit, HTTP config routing, package exclusion, and Hugo build passed.

## Completed Plans

- plan: `2026-07-14-2304-editor-compatibility-audit.md`
  - status: `completed`
  - priority: `P0`
  - scope: Door compatibility with the latest content editor workflow, including root editor wiring and Door site follow-ups.
  - currentReview: All listed P0/P1/P2 follow-ups were executed and validated locally.
  - completedFollowUps:
    - `P0-001`: Moved editor default/test ports to `5101-5105`.
    - `P0-002`: Added Door articles and media upload support to the lightweight editor workflow.
    - `P0-003`: Wired Door into Admin V2 real content read/review facade path resolution.
    - `P1-001`: Backfilled Door governance/provenance fields for collection entries.
    - `P1-002`: Aligned Door product/case templates with explicit editor fields.
    - `P1-003`: Added Door package scripts, pinned Hugo wrapper, and upload filename gate.
    - `P2-001`: Renamed non-ASCII upload assets and updated references.
  - remainingNotes:
    - Door remains `scaffold` / `build.enabled=false` in the root registry.
    - Admin V2 SVELTIA-08 e2e skips locally because the expected LVK fixture is absent.
    - Human review is needed before committing or promoting Door beyond scaffold status.

## Index Maintenance Rule

Whenever a plan under `plan/` is added, renamed, deleted, or materially updated, update this index in the same change set.

Each index entry must include:

- plan file path
- current status
- priority
- scope summary
- active blockers or high-priority follow-ups

Use bullet-list fields rather than markdown tables so agents can update entries safely.
