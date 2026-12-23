# 新产品发布区块配图替换（同色系 · 统一位置与尺寸）

- status: `completed`
- priority: `P1`
- createdAt: 2026-12-16 15:40
- updatedAt: 2026-12-16 15:52
- scope: 将 `product-list` 页 `home-new-product-launch` 区块（新产品发布，5 张门图）替换为产品册中的同色系门图，并保证 5 张图里门的位置与大小完全一致；同步更新 `data/page_modules.yaml` 中 5 个 item 的 `image` / `fallbackSrc` / `displayImage`，并修正第 3 张卡片文案使其与实际图片一致。
- outOfScope: 不改区块布局、卡片数量、链接、按钮；不改产品详情页；不删除旧图文件。

## tasks

- id: N1
  - priority: P1
  - status: `completed`
  - summary: 从两个产品册文件夹筛选同色系门图。
  - evidence: 现有 5 张门平均色 RGB(123,76,41)（金丝柚/胡桃暖棕）；`5D意式仿生木皮大自然系列_图片`（110 页）中金丝柚木门 RGB(106~110,68~70,35~37)、本色胡桃 RGB(97,59,41)、肌理胡桃玻璃门同属暖棕；`2027宋氏美学肌理木门产品册_图片`（140 页）门色偏灰棕，未选用。
  - risk: 产品册为整页版式图，需精确裁出门体；页面含文字与家具，需避免裁入。
  - recommendedAction: 自动连通域 + 列/行命中法检测门包围盒，再人工看图复核。
  - verification: 6 个候选页生成检测框预览图并逐张核对，包围盒贴合门套外沿。

- id: N2
  - priority: P1
  - status: `completed`
  - summary: 按统一版式裁切输出 5 张 900x1200 图。
  - evidence: 现有 5 张图门体统一为 x[190,710]（宽 521）、顶部 y≈45、底部出血；新图按同一标准映射（缩放 = 521 / 源门宽），裁切后 resize 到 900x1200。
  - risk: 源图门体高宽比约 3.1~3.3，比现有图更高，底部同样出血裁切；把手高度因门型略有差异。
  - recommendedAction: 统一门宽与顶部位置，底部自然出血。
  - verification: 重新检测 5 张新图，门体均为 x[190,710] y[45/46,1199]，宽 521、高 1154~1155，位置大小一致。

- id: N3
  - priority: P2
  - status: `completed`
  - summary: 清理第 3 张图顶部横贯画面的深色墙线。
  - evidence: 源页 A084 门顶高度处有一条深色墙面线条，裁切后横贯整张图，破坏一致性。
  - risk: 修补区域需与墙面纹理衔接。
  - recommendedAction: 门体以外区域（x<186、x>714）在 y=41~61 做上下线性过渡填充。
  - verification: 放大查看顶部 110 行，深色线条消失，仅余极轻微纹理过渡。

- id: N4
  - priority: P1
  - status: `completed`
  - summary: 接入配置并修正第 3 张卡片文案。
  - evidence: 区块属于 `product-list` 页（非首页），配置在 `data/page_modules.yaml` 的 `pages.product-list.sections[home-new-product-launch].items`；原第 3 张文案为 "Red Oak Glass Door / Red Oak · Reeded Glass · Arch Moulding"，与新图（肌理胡桃 + 长虹玻璃 + C 型扣板）不符。
  - risk: 文案改动属于内容变更，需告知用户。
  - recommendedAction: 文案改为 "Textured Walnut Glass Door / Textured Walnut · Reeded Glass · C-Type Moulding"。
  - verification: `/products/` 渲染出 5 张新图与更新后的标题、材质文案。

## findings

- 该区块在产品页 `/products/`，首页不含此区块（首页区块为 home-hero、home-product-categories 等 8 个）。
- 5 张新图与来源页对应关系：
  - `npl-sapele-flat.jpg` ← 第013页 JL-059 金丝柚木 · 平雕（平开门）
  - `npl-walnut-carved.jpg` ← 第035页 JL-035 本色胡桃 · 平雕
  - `npl-walnut-glass.jpg` ← 第084页 JL-122 肌理胡桃 · C 型扣板 + 长虹玻璃
  - `npl-sapele-arched.jpg` ← 第064页 JL-088 金丝柚木 · 弧形造型 + 平雕
  - `npl-sapele-meander.jpg` ← 第025页 JL-015 金丝柚木 · 平雕（回纹）
- 旧图 `npl-teak-flat.jpg`、`npl-natural-walnut.jpg`、`npl-red-oak-texture.jpg`、`npl-arched-teak.jpg`、`npl-teak-carved.jpg` 保留在原目录未删除。

## review

- Plan fit and scope boundaries: 仅替换该区块 5 张图与第 3 张文案。
- Source-of-truth boundaries: 图片路径以 `data/page_modules.yaml` 为准。
- Public Hugo output: 纯静态资源，图片 200 可访问。
- Editor or management workflow impact: 区块仍可由 CMS 覆盖，字段结构未变。
- Content and fact safety: 第 3 张文案已按实际图片修正；门型名称取自产品册英文标注（Golden Sapele / Natural Walnut / Textured Walnut），其余 4 张保留原站点文案（Golden Teak 等），如需与产品册完全统一需人工确认。
- Assets and media governance: 新图 ASCII 命名，旧图保留。
- Security and secrets: 无。
- Build and validation: Hugo server 热更新，`/products/` 已验证。
- Git and workspace hygiene: 未提交 `public/`、`resources/`。

## verification

- 5 张新图均为 900x1200，门体 x[190,710] y[45,1199]，宽 521。
- `/products/` 页面渲染出 5 张新图，标题与材质文案正确。
- 5 张图本地 HTTP 200。

## nextPlans

- 如需把卡片文案与产品册型号（JL-059 / JL-035 / JL-122 / JL-088 / JL-015）完全对齐，另开计划处理。
