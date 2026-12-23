# 2026-12-16-2000-product-catalog-scene-removed.md

- status: `done`
- priority: `P1`
- createdAt: 2026-12-16 20:00
- updatedAt: 2026-12-16 20:12

## 背景

用户截图产品目录页（All Products，11 张卡片），要求"将这个商品图的场景去掉，门重点居中、大小要一致"。

与 `2026-12-16-1945` 相同情况：截图里显示的仍是**浏览器缓存的旧场景图**，磁盘上自 `2026-12-16-1852` 起已是白底单门图。
但逐张放大核对后发现**磁盘上的图仍有 3 处不达标**，需要真正重做：

1. **Horizon / Nova / Verona 底部残留地面阴影** — 投影法用 TH=42 判定门体，阴影与底色差异同样超过阈值，被算进门高。
2. **Horizon 右侧残留阴影色块** — 列投影阈值过低（30%），只占少量行的阴影列被计入宽度。
3. **底色不统一** — Atlas / Horizon 用 `#E5E4E0`，其余 9 张用纯白 `#FFFFFF`，卡片并排时能看出色差。

## 处理方案

脚本：`C:/Users/罗慧盈/WorkBuddy/2026-12-16-15-18-44/imgtool/rebuild-catalog.js`

- **水平范围**：列投影，阈值 `maxCol × 0.5`（只算门体实心列，排除阴影列）
- **顶部**：行投影，阈值 `maxRow × 0.5`
- **底部**：**强边缘投影**（与底色差异 > 120），阈值 `maxRowStrong × 0.4` —— 找到门的实边，自动排除地面阴影
- **框外一律纯底色**，不再做柔边混合（柔边混合会把阴影保留下来，这是上一版失败的原因）
- **门框内洪泛**：从裁切区边界出发，只把与底色连通的像素换成统一底色，保留门体内部同色像素
- **统一规格**：画布 `1400×1096`，门高 `920px`，垂直居中（top=88），水平居中
- **统一底色**：`#EEECE8`（浅暖灰，白门也能看清）

## 结果

11 张全部达标：门高一致、水平垂直居中、无场景、无阴影、底色统一。

| 文件 | 门框 w×h | 输出 w×h | left |
|---|---|---|---|
| atlas-office-door | 300×933 | 308×932 | 546 |
| aurora-slim-frame-door | 304×935 | 311×932 | 545 |
| aurora-walnut-carbon-crystal-door | 300×933 | 308×932 | 546 |
| eclipse-acoustic-door | 321×926 | 331×932 | 535 |
| horizon-hidden-door | 409×921 | 421×932 | 490 |
| lumi-beige-door | 300×932 | 308×932 | 546 |
| milano-matte-door | 301×935 | 308×932 | 546 |
| nova-custom-door | 641×921 | 652×932 | 374 |
| siena-wood-grain-door | 301×934 | 308×932 | 546 |
| verona-hotel-door | 666×923 | 676×932 | 362 |
| vista-glass-insert-door | 300×933 | 308×932 | 546 |

## 破缓存

模板用 `fileExists (printf "static%s" $rawImage)` 校验路径，**不能给 `image` 字段加 `?v=` 查询参数**（会当成文件名，Windows 报非法文件名导致全站 500 —— 见 `2026-12-16-1945`）。

本次改用**改文件名**破缓存：
- 新图写入 `static/images/products/catalog/<name>-v3.jpg`（11 张）
- `content/products/*.md` 的 `image` 字段全部改为 `-v3.jpg`
- 旧图保留在 `static/images/products/catalog/`，备份在 `_backup_v2/`

## 验证

- `/products/` 11 张卡片 `src` 全部指向 `-v3.jpg`，HTTP 200
- 线上拉取 4 张图目视确认：无场景、无阴影、门居中、门高一致
- 全站 18 个页面（主页 / Products / About / Case Studies / Articles / Contact / Support / Admin + 11 个产品详情页）均 HTTP 200
- `content` / `data` / `layouts` 中已无旧路径引用
