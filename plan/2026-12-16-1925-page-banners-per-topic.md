---
status: completed
priority: P1
createdAt: 2026-12-16 19:25
updatedAt: 2026-12-16 19:40
---

# 5 个页面 banner 图按主题分别替换

## scope

- Products / Case Studies / About Us / News & Insights / Contact Us 五个页面的顶部 banner 背景图
- 原来 5 个页面全部指向同一张占位图 `/images/optimized/demo-wide.jpg`
- 用户选择「优先用项目现有实拍图」，缺失再生成

## outOfScope

- Support 页 banner（导航中没有该入口，仍保留占位图）
- 首页 Hero（另有计划 `2026-12-16-1530-home-hero-sea-image.md`）

## tasks

- id: T1
  - priority: P1
  - status: completed
  - summary: 按各页主题挑选实拍图并裁成 2.5:1 宽幅
  - evidence: 输出 `static/images/banners/*.jpg`，均为 2400x960
  - risk: 源图多为 1.7:1，裁成 2.5:1 会裁掉门的下沿
  - recommendedAction: 保留门的上沿与主体，底部裁切可接受（banner 常规做法）
  - verification: `imgtool/banner-preview.png` 叠加标题与渐变后逐张核对

- id: T2
  - priority: P1
  - status: completed
  - summary: 接入 `data/visuals_pages.json` 覆盖层
  - evidence: productsHero / caseStudiesHero / aboutHero / contactHero / articlesHero 均已填写
  - risk: `page_modules.yaml` 的 media 仍指向占位图，编辑模式缩略图会不一致
  - recommendedAction: 同步把 5 个 hero 的 src / displaySrc / exists / usesDefaultImage 改为新图
  - verification: 5 个页面 `--section-image` 均已指向 `/images/banners/*.jpg`，图片 HTTP 200

- id: T3
  - priority: P2
  - status: completed
  - summary: Contact 页 banner 避免标题压住公司 logo
  - evidence: 红色 logo 包围盒 x[484,1167] y[268,626]，改为裁 x 0–0.80、y 191–703
  - risk: 副标题尾部仍与 logo 弧形文字略有重叠
  - recommendedAction: 如需完全避开，可改用展厅或前台实拍图
  - verification: `imgtool/contact-preview.png` 核对通过

## findings

- banner 容器为 `min-height: clamp(560px, 82vh, 760px)`、`background-size: cover`、`background-position: center`
- 桌面端常见比例 1.95:1 ~ 3.37:1，源图取 2.5:1 居中，两端裁切都最小
- banner 左侧有 105° 深色渐变（0.86 → 0.08），标题在左侧，主体应尽量靠右

## review

| 页面 | 新图 | 来源 |
|---|---|---|
| Products | 门与客厅 | `products/aurora-walnut-hero.jpg` |
| Case Studies | 别墅室内门 | `cases/modern-villa-interior.jpg` |
| About Us | 工厂外景 | `about/factory-building.jpg` |
| News & Insights | 书房与门 | `home/scenario-application-study.jpg` |
| Contact Us | 公司形象墙 | `about/factory-reception-wall.jpg` |

## verification

- 5 个页面 banner 均已生效，图片 HTTP 200（115KB–362KB）
- 全部使用项目现有实拍图，未消耗生成额度

## nextPlans

- Support 页 banner 仍为占位图
- 首页 Hero 仍在等用户从 2 张候选图中选择
