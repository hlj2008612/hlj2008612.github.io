# 2026-12-14-1443-remove-case-studies

- status: completed
- priority: P1
- createdAt: 2026-12-14 14:43
- updatedAt: 2026-12-14 14:48
- scope: 从公开网站移除 Case Studies 页面、详情页以及导航和页脚入口；保留可恢复备份。
- outOfScope: 不删除案例图片素材，不改动产品、文章、联系页面结构与内容，不处理 CMS 中历史案例字段。
- tasks:
  - id: REMOVE-CASE-001
    priority: P1
    status: completed
    summary: 移除 Case Studies 公开路由与模板输出。
    evidence: 用户截图显示 `/case-studies/` 仍可访问；源码包含 `content/case-studies`、`layouts/case-studies` 与 `data/page_modules.yaml` 的 case-list 配置。
    risk: 直接删除可能丢失案例内容；采用项目内备份目录移动，确保可恢复。
    recommendedAction: 将案例内容与模板移动到 `.backup/disabled-case-studies-20261214/`，并清理生成目录后重建。
    verification: `/case-studies/` 与案例详情 URL 返回 404，Hugo 构建通过。
  - id: REMOVE-CASE-002
    priority: P1
    status: completed
    summary: 移除顶部导航和页脚中的 Case Studies 入口。
    evidence: `data/navigation.yaml` 与 `data/footer.yaml` 均包含 `/case-studies/` 链接。
    risk: 仅移除页面会留下死链。
    recommendedAction: 删除两处导航配置项。
    verification: 全站公开页面不再渲染 Case Studies 链接。
  - id: REMOVE-CASE-003
    priority: P1
    status: completed
    summary: 执行构建、链接巡检与页面截图验证。
    evidence: 站点由 Hugo 生成，当前本地服务端口为 1313。
    risk: 旧生成文件可能残留导致路由仍可访问。
    recommendedAction: 重建 Hugo 输出，检查案例路由、全站入口、sitemap 与代表性页面。
    verification: Hugo 构建通过；案例路由 404；导航与页脚无入口；首页/产品/联系页面正常。
- findings:
  - Case Studies 是独立 Hugo section，包含列表页和 3 个详情页。
  - 顶部导航和页脚均单独配置了案例入口。
  - 案例内容仍属于项目资产，采用可恢复移动而非永久删除。
- review:
  - Plan fit and scope boundaries: 仅移除 Case Studies 公开部分，不触碰其他页面。
  - Source-of-truth boundaries: 公开路由由 content/layouts 控制，入口由 data/navigation.yaml 与 data/footer.yaml 控制。
  - Public Hugo output: 需重建并清理旧案例输出。
  - Editor or management workflow impact: CMS 历史案例集合保留，不影响其他编辑流程。
  - Content and fact safety: 案例内容备份保留，不产生事实风险。
  - Assets and media governance: 图片素材不删除。
  - Security and secrets: 无凭据或敏感信息变更。
  - Build and validation: `npm run build` 通过，31 pages；案例列表与 3 个详情 URL 均 404；首页、产品、Contact、About、News、Support 均 200 且无 `/case-studies/` 链接；sitemap 无案例 URL；首页截图确认导航无 Case Studies。
  - Git and workspace hygiene: 临时输出不纳入提交；备份位于项目 `.backup/disabled-case-studies-20261214/`。
- verification:
  - Hugo 构建通过：31 pages、112 static files。
  - `/case-studies/`、`/case-studies/modern-villa-interior-door-project/`、`/case-studies/riverside-apartment-door-project/`、`/case-studies/harbor-grand-hotel-door-project/` 均返回 404。
  - 首页/产品/Contact/About/News/Support 均返回 200，页面源码中 `/case-studies/` 链接数为 0。
  - `sitemap.xml` 中案例 URL 数为 0。
  - 验证截图：`C:/Users/AA189/Desktop/春晖网站效果图/CaseStudies移除验证.png`。
- nextPlans: []
