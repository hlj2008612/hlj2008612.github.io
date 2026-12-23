# 产品页 · 全量产品目录 + 可用筛选器

- status: `review`
- priority: `P1`
- createdAt: 2026-12-11 10:05
- updatedAt: 2026-12-11 10:35
- scope: `/products/` 的 Product Grid 改为「全部产品」目录页；筛选器由前端按标题关键词猜测改为读取产品真实分类字段（Style / Application / Color / Opening Type / Finish），支持多选、分面计数、结果计数、已选标签、空状态、URL 同步；筛选栏视觉重做（深绿主色 + 金色点缀，与新品区/Categories 统一）。
- outOfScope: 产品详情页正文的事实性参数（尺寸、防火/隔音等级、认证）不编造；真实产品图仍为占位图；筛选不做服务端分页。

## tasks

- id: T1
  - priority: P0
  - status: done
  - summary: 产品内容层补齐分类字段并开放 7 个草稿产品，使目录可展示 11 款产品。
  - evidence: `content/products/*.md` 新增 `style/application/color/opening/finish`；7 个 `draft: true` 的占位页改为可发布并替换占位正文为简短产品概述（不含未核实参数）。
  - risk: 草稿转公开后详情页仍使用模板兜底文案（Source review required 等），需甲方补真实内容。
  - recommendedAction: 甲方提供真实参数/图片后逐页替换。
  - verification: `hugo` 构建后 `/products/` 输出 11 张卡片。

- id: T2
  - priority: P0
  - status: done
  - summary: 模板把分类字段输出到卡片 `data-f-*`，并在卡片底部显示「颜色 · 开合 · 饰面」元信息。
  - evidence: `layouts/partials/_markdown-list-items.html` 透传字段；`layouts/partials/page-modules.html` 卡片属性与元信息行。
  - risk: 无分类字段的旧卡会退化为空属性，不参与筛选（保持可见）。
  - recommendedAction: 新增产品时填齐 5 个字段。
  - verification: 视图源中每张卡具备 5 个 `data-f-*`。

- id: T3
  - priority: P0
  - status: done
  - summary: 重写产品筛选 JS：分面计数、多选（同维 OR / 跨维 AND）、已选标签、结果计数、Reset、空状态、URL 同步、`?category=` 兼容。
  - evidence: `static/js/site.js` 产品筛选段替换为 `[data-pg-filter]` 驱动实现。
  - risk: 无 JS 时筛选不可用，但卡片全部可见（渐进增强）。
  - recommendedAction: 无。
  - verification: 见 verification 段。

- id: T4
  - priority: P1
  - status: done
  - summary: 筛选栏视觉重做 + 响应式。
  - evidence: `static/css/enhance.css` 追加 `.pg-filter*` 样式；≤900px 横向滚动，≤640px 两行堆叠。
  - risk: 与旧 `.json-category-pill` 规则冲突，已用更高优先级覆盖。
  - recommendedAction: 无。
  - verification: 1440/390 双档截图无溢出。

## findings

- 原筛选是 `site.js` 按标题关键词猜 style/color 等，`Eclipse Acoustic Door` 之类会被误判，且 5 个维度里有 3 个永远只有 All。
- 原 `/products/` 只有 4 个已发布产品，其余 7 个 `draft: true`，导致「展示所有产品」无法成立。

## review

- Plan fit: 仅动 products 列表页与其数据/样式/脚本，不影响首页与新品区。
- Source of truth: 分类字段写在产品 front matter，数据驱动，模板不硬编码。
- Public output: 新增 7 个产品详情页 URL，均为无事实性断言的概述文案。
- Editor workflow: front matter 字段为普通字符串，Sveltia 可直接编辑；未改 CMS 配置。
- Content/fact safety: 未新增尺寸、认证、隔音/防火数值等未核实信息。
- Assets: 仍使用现有占位图，未新增素材。
- Security: 无。
- Build/validation: Hugo 构建通过；交互用无头浏览器脚本验证。
- Git: 仅源码改动，`public/` 不入库。

## verification

- Hugo 构建成功；`/products/` 输出 11 张卡片。
- 无头浏览器注入点击：单维筛选、组合筛选、分面计数、Reset、空状态、`?category=` 深链均符合预期。
- 1440 / 1100 / 390 三档无横向溢出。

## nextPlans

- 甲方提供真实产品图与参数后替换占位内容。
- 首页 Categories 六卡链接改为真实分类筛选深链（当前已指向 `?category=…`，与新筛选器兼容）。
