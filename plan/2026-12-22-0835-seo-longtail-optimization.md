# 2026-12-22 SEO 长尾关键词全站优化

- status: `review`
- priority: `P0`
- createdAt: 2026-12-22T08:35:00+08:00
- updatedAt: 2026-12-22T09:05:00+08:00
- scope: 依据 MIHORAY SEO 分享会 PPT 方法论，为春晖门业英文外贸独立站做长尾关键词体系与全站 SEO 优化。涵盖：站点语言标记纠错（zh-CN→en）、TDK/meta、关键词意图映射、长尾问题型内容（AEO/GEO 的 FAQ + JSON-LD）、图片 SEO、内链与结构化数据、技术 SEO。
- outOfScope: 不编造真实域名（仍为占位 example.invalid）、不编造联系方式/认证/客户数据、不改公开页面为双语、不接入真实询盘后端、不重新生成产品图。

## tasks
- id: T1
  - priority: P0
  - status: completed
  - summary: 修正站点语言标记（html lang / og:locale / JSON-LD inLanguage 由 zh-CN 改为 en），与全站英文内容一致。
  - evidence: baseof.html 第2行 lang="zh-CN"、第36行 og:locale=zh_CN、第49行 WebSite inLanguage=zh-CN，但所有公开页面为英文（AGENTS.md 明确「公开页面无中文」）。
  - risk: 低；仅元数据标记。
  - recommendedAction: 统一改为 en / en_US。
  - verification: 构建后 public HTML 中 lang=en、og:locale=en_US、inLanguage=en。
- id: T2
  - priority: P0
  - status: completed
  - summary: 建立长尾关键词矩阵并落地到承接页；补充页面级 seoTitle/seoDescription/keywords。
  - evidence: PPT 第16-19页（搜索意图→关键词→承接页映射）；当前 content 无 keywords 输出，描述普遍偏短。
  - risk: 中；文案需保持真实、不编造参数。
  - recommendedAction: 基于产品/场景/问题词生成长尾词表，写入 data/seo.yaml keywords 与各页 front matter；baseof 输出 meta keywords。
  - verification: meta keywords 输出；长尾词表文档生成。
- id: T3
  - priority: P0
  - status: completed
  - summary: 激活 AEO/GEO——为页面补 geo.questions/faq，使可见 FAQ 区块与 FAQPage/HowTo JSON-LD 真正输出。
  - evidence: geo-jsonld.html 与 faq.html 模板已就绪，但 content/ 中无任何 geo:/faq: 字段（grep 为空）。
  - risk: 中；Q&A 需真实可核验，避免编造规格。
  - recommendedAction: 为产品/文章/案例/栏目页补问题型 Q&A（基于现有已审核事实），用中性可核验证据表述。
  - verification: 构建后相关页面含可见 FAQ 与 FAQPage JSON-LD。
- id: T4
  - priority: P1
  - status: completed
  - summary: 图片 SEO——补充描述性 ALT、语义化、WebP/fetchpriority、图片 sitemap 说明。
  - evidence: PPT 第22-24页；当前部分 alt 为 title 兜底或空（product-detail.html 第204行 alt=""）；无 image sitemap 配置。
  - risk: 低。
  - recommendedAction: 补 alt、decoding/lazy、在 sitemap 配置中启用 images。
  - verification: 构建后 sitemap 含 image:image 或说明文档到位。
- id: T5
  - priority: P1
  - status: completed
  - summary: 技术 SEO——canonical/OG/Twitter/OG image 尺寸、hreflang 自引用、breadcrumb 结构化、内链强化。
  - evidence: baseof.html 已有 canonical/OG/Twitter/Organization/WebSite/breadcrumb；可补 og:image:alt、Product 结构化数据、hreflang。
  - risk: 低。
  - recommendedAction: 增强但不重复；产品页补 Product JSON-LD。
  - verification: 构建通过、无重复冲突结构化数据。
- id: T6
  - priority: P0
  - status: completed
  - summary: Hugo 干净构建验证 + 交付 SEO 优化报告与长尾关键词清单。
  - evidence: 基线 36 pages / 190 static files 构建通过。
  - risk: 低。
  - recommendedAction: 构建、抽查关键页 HTML、输出报告。
  - verification: 构建 0 error；关键页元数据/结构化数据/FAQ 抽检通过。

## findings
- 站点为英文外贸独立站（碳晶门/室内门），但全站 lang 标记为中文 zh-CN，属明显错配。
- SEO 模板基础设施已完善（title/desc/canonical/OG/Twitter/Organization/WebSite/robots/sitemap/breadcrumb/geo-jsonld/faq/related links），但内容侧未填充：无任何 page 使用 geo/faq/seoTitle，导致 AEO/GEO 核心能力（可见 FAQ + FAQPage/HowTo JSON-LD）完全没生效。
- data/seo.yaml 定义了 keywords，但 baseof.html 未输出 meta keywords。
- 图片以 jpg 为主（153 jpg / 15 png / 2 webp），文件名已较语义化，但 alt 存在兜底/空值；无 image sitemap。
- 域名仍为占位 https://door.example.invalid/（上线前需甲方替换，AI 不得编造）。
- 联系方式/认证/客户数据为未核验占位，按 AGENTS.md 不得发布，FAQ 需规避编造。

## review
- Plan fit：在 PPT 方法论范围内，未越界到域名/联系方式/认证/客户数据编造。
- Source-of-truth：仅改 content/ 与 data、layouts、hugo.yaml；公开页面保持纯英文。
- Public Hugo output：head 语言标记纠错（lang=en / og:locale=en_US / WebSite inLanguage=en），新增 meta keywords、hreflang 自引用、og:image:alt、Product JSON-LD（仅真实字段，无价格/库存）。
- AEO/GEO：26 个内容页写入长尾关键词 + seoTitle + seoDescription；产品/文章/案例页写入 geo.questions，激活可见 FAQ 区块与 FAQPage/HowTo JSON-LD；geo-jsonld 新增 faq-only intent 避免与 head 的 Product schema 重复。
- Content & fact safety：FAQ 答案为品类通用事实 + 引导询盘，未编造规格、认证、MOQ、价格、年限。
- Assets：新增图片 sitemap（layouts/sitemap.xml），26 URL / 51 图片，XML 校验通过；未改动任何图片文件。
- Security：无 secrets/凭据改动。
- Build & validation：hugo v0.163.3 干净构建 36 pages / 190 static files / 0 error；结构化数据无重复（产品页各 1× Product / 1× FAQPage / 1× BreadcrumbList）；本地服务 14 个 URL 全部 200。
- Git：改动集中在预期文件；未提交（遵循人工审核流程）。

## verification
- 基线构建：hugo v0.163.3，36 pages / 190 static files，0 error。
- 实施后构建：36 pages / 190 static files，0 error。
- head 抽检：lang=en、og:locale=en_US、hreflang=en+x-default、meta keywords 输出正确。
- 产品页抽检：title/keywords/description 均为长尾优化版；Product/FAQPage/BreadcrumbList 各 1 个；可见 FAQ 渲染。
- 文章页抽检：Article + FAQPage JSON-LD 渲染，可见 FAQ 渲染。
- sitemap.xml：XML 合法（ElementTree 解析通过），26 URL + 51 image:image。
- 本地 HTTP 巡检：首页/产品/文章/案例/about/applications/contact/support/sitemap/robots 共 14 URL 全 200。

## nextPlans
- 上线前：甲方提供真实域名、联系方式、认证、案例数据后替换占位并完成 GEO 实体核验。
