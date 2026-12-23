# 2026-12-14-1457-remove-case-list-cta

- status: completed
- priority: P1
- createdAt: 2026-12-14 14:57
- updatedAt: 2026-12-14 15:00
- scope: 删除 Case Studies 列表页底部 Start Your Project CTA 区块，包括标题、说明、背景图与 Contact Us / Get a Quote 按钮。
- outOfScope: 保留 Case Studies 导航、Hero、案例列表和其他区块；不修改案例详情页。
- tasks:
  - id: CASE-CTA-001
    priority: P1
    status: completed
    summary: 从 page_modules.yaml 移除 case-list-cta 配置。
    evidence: `data/page_modules.yaml` 的 case-list.sections 中存在 id 为 `case-list-cta` 的完整区块。
    risk: 误删相邻案例列表区块。
    recommendedAction: 精确删除 `case-list-cta` 整段配置。
    verification: 渲染页面不再包含 Start Your Project、Contact Us、Get a Quote 行动区。
  - id: CASE-CTA-002
    priority: P1
    status: completed
    summary: 同步清理 case-list audit 元数据。
    evidence: case-list audit 仍引用 CTA 背景图并记录 6 个区块。
    risk: 元数据与真实渲染不一致。
    recommendedAction: 移除 CTA 缺失资源记录，将区块计数从 6 调整为 5。
    verification: audit 与实际 sections 数量一致。
  - id: CASE-CTA-003
    priority: P1
    status: completed
    summary: 重建并验证 Case Studies 页面。
    evidence: Hugo 本地服务端口 1313。
    risk: 旧输出残留。
    recommendedAction: 执行 Hugo 构建，检查页面文本、区块数量与主要 URL。
    verification: 构建通过；Case Studies 200；页面无 Start Your Project；首页与详情页正常。
- findings:
  - 截图对应 `case-list-cta`，不是页面 Hero 或案例详情 CTA。
  - 该区块独立于案例列表，可安全移除。
- review:
  - Plan fit and scope boundaries: 仅删除案例列表页底部 CTA。
  - Source-of-truth boundaries: 页面区块来自 `data/page_modules.yaml`。
  - Public Hugo output: 需重建。
  - Editor or management workflow impact: CMS 仍保留字段，但该页面不再渲染此区块。
  - Content and fact safety: 不新增或修改事实内容。
  - Assets and media governance: 图片素材保留，仅移除引用。
  - Security and secrets: 无敏感信息变更。
  - Build and validation: `npm run build` 通过，36 pages；Case Studies 页面无 Start Your Project、case-list-cta 或 CTA 图片引用；保留 4 个区块；主要 URL 均 200。
  - Git and workspace hygiene: 不新增临时公开文件。
- verification:
  - Hugo 构建通过：36 pages、112 static files。
  - `/case-studies/` 返回 200，页面不再包含 `Start Your Project`、`case-list-cta` 或 `/images/case-studies/cta-dark-luxury-interior.jpg`。
  - 剩余区块：case-list-hero、case-grid、featured-cases、case-strengths。
  - case-list audit 的 renderedSectionCount 与 sourceSectionCount 均为 4。
  - 首页、案例详情、产品、Contact 页面均返回 200。
- nextPlans: []
