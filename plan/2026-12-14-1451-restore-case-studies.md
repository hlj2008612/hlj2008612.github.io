# 2026-12-14-1451-restore-case-studies

- status: completed
- priority: P1
- createdAt: 2026-12-14 14:51
- updatedAt: 2026-12-14 14:52
- scope: 恢复到移除 Case Studies 之前的状态，恢复列表页、3 个详情页、顶部导航与页脚入口。
- outOfScope: 不修改案例内容、模板、样式或其他页面。
- tasks:
  - id: RESTORE-CASE-001
    priority: P1
    status: completed
    summary: 从项目备份恢复 Case Studies 内容与模板。
    evidence: 删除阶段的内容与模板位于 `.backup/disabled-case-studies-20261214/`。
    risk: 恢复路径错误可能导致 Hugo section 不生成。
    recommendedAction: 将备份目录移回 `content/case-studies` 与 `layouts/case-studies`。
    verification: Hugo 重新生成案例列表和详情页。
  - id: RESTORE-CASE-002
    priority: P1
    status: completed
    summary: 恢复导航和页脚 Case Studies 入口。
    evidence: 删除阶段移除了 `data/navigation.yaml` 与 `data/footer.yaml` 对应配置。
    risk: 页面恢复但入口仍缺失。
    recommendedAction: 按删除前顺序补回两个配置项。
    verification: 首页及全站页面重新出现 Case Studies 链接。
  - id: RESTORE-CASE-003
    priority: P1
    status: completed
    summary: 重建并验证恢复结果。
    evidence: 本地 Hugo 服务运行于 1313 端口。
    risk: 旧 404 或构建缓存影响验证。
    recommendedAction: 执行 Hugo 构建并检查列表、详情、导航、页脚与 sitemap。
    verification: 案例列表与 3 个详情均 200；主要页面正常；sitemap 恢复案例 URL。
- findings:
  - 上一阶段采用可恢复移动，未永久删除案例内容。
  - 恢复操作本质为撤销 `2026-12-14-1443-remove-case-studies.md`。
- review:
  - Plan fit and scope boundaries: 仅撤销 Case Studies 移除操作。
  - Source-of-truth boundaries: content/layouts 控制页面，data/navigation.yaml 与 data/footer.yaml 控制入口。
  - Public Hugo output: 需重建生成案例页面。
  - Editor or management workflow impact: 恢复原 section，不改变 CMS 配置。
  - Content and fact safety: 使用原备份内容，不新增事实。
  - Assets and media governance: 图片素材保持不变。
  - Security and secrets: 无敏感信息变更。
  - Build and validation: `npm run build` 通过，36 pages；案例列表与 3 个详情均 200；首页包含 2 个案例入口；sitemap 包含 4 个案例 URL。
  - Git and workspace hygiene: 备份目录已移回原位置，不新增临时公开文件。
- verification:
  - Hugo 构建通过：36 pages、112 static files。
  - `/case-studies/` 与 3 个案例详情 URL 均返回 200。
  - 首页导航与页脚恢复 Case Studies，`/case-studies/` 链接数为 2。
  - `sitemap.xml` 中案例 URL 数为 4。
  - 首页、产品、Contact 页面均返回 200。
- nextPlans: []
