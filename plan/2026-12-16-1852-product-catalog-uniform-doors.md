---
status: completed
priority: P1
createdAt: 2026-12-16 18:52
updatedAt: 2026-12-16 19:20
---

# 产品目录（All Products）11 张门图按文案统一重做

## scope

- `content/products/*.md` 的 `image` 指向的 11 张目录图（`static/images/products/catalog/*.jpg`）
- 每张图按卡片文案（标题 / 描述 / color / style / opening / finish）选对应门型
- 所有图统一：门高、顶部位置、水平居中完全一致

## outOfScope

- 产品文案、价格、规格事实（仍需人工审核）
- 首页「新产品发布」5 张图（已在 `plan/2026-12-16-1540-new-product-launch-images.md` 完成）

## tasks

- id: T1
  - priority: P1
  - status: completed
  - summary: 从两个产品册图库挑选与文案匹配的门型
  - evidence: 5D 系列 A032/A033/A065/A070/A072/A077/A085；宋氏美学 B017/B038
  - risk: 图库无「橡木双开门」「深胡桃双开门」白底产品图
  - recommendedAction: 这两张按用户要求用 AI 生成（`generated-images/nova-oak-double.png`、`verona-walnut-double.png`）
  - verification: 生成图已人工查看，门型与文案一致

- id: T2
  - priority: P1
  - status: completed
  - summary: 统一裁切规格
  - evidence: 输出 1400x1096（卡片图区 281x220，比例 1.2773）；门高 940px、上边距 58px、水平居中
  - risk: 源图下方型号文字会被带入
  - recommendedAction: 裁切底部不外扩（mB=0），底部由画布背景填充
  - verification: 对比图 `imgtool/catalog-new-sheet.png` 已核对，无文字残留

- id: T3
  - priority: P2
  - status: completed
  - summary: 更新 `imageAlt` 与新门型一致
  - evidence: 9 个产品的 imageAlt 已改写（去掉原图里的家具/背景描述）
  - risk: 无
  - recommendedAction: 保持 alt 与实际图片一致
  - verification: 卡片 alt 渲染正常

## findings

- 卡片图区由 `--media-height: 220px` 与 5 列（容器 1500px、间距 24px）决定，宽约 281px
- 原 11 张图为 1412x1200 的室内场景图，门的位置大小各不相同，且与文案（颜色/风格）不匹配
- 图库中白底产品图的门高宽比约 3.13，双开门约 1.4
- A032（白门）源背景为中灰，做了背景替换（`#E6E4E5`），否则白门在白底上看不清；其余 10 张为白底

## review

- 11 张图的门高、顶部、水平位置完全一致
- 门型与文案对应关系见下表

| 产品 | 新门型 | 来源 |
|---|---|---|
| Atlas Office Door | 白色带竖纹饰面 | 5D 第032页 |
| Aurora Slim Frame Door | 米色橡木纹窄边框 | 宋氏 第038页 |
| Aurora Walnut Carbon Crystal Door | 深胡桃直纹 | 5D 第070页 |
| Eclipse Acoustic Door | 灰褐肌理吸音板 | 宋氏 第017页 |
| Horizon Hidden Door | 浅灰平齐门 | 5D 第033页 |
| Lumi Beige Door | 浅橡木平板 | 5D 第072页 |
| Milano Matte Door | 浅灰哑光 | 5D 第077页 |
| Nova Custom Door | 橡木双开门 | AI 生成 |
| Siena Wood Grain Door | 深胡桃带线框 | 5D 第065页 |
| Verona Hotel Door | 深胡桃双开门 | AI 生成 |
| Vista Glass Insert Door | 浅灰带长虹玻璃 | 5D 第085页 |

## verification

- 11 张图 HTTP 200，尺寸均为 1400x1096
- `/products/` 页面卡片图与 alt 渲染正常
- 原图已备份至 `static/images/products/catalog/_backup/`

## nextPlans

- 5 个页面 banner 图（Products / Case Studies / About Us / News / Contact Us）仍指向同一张占位图 `demo-wide.jpg`
