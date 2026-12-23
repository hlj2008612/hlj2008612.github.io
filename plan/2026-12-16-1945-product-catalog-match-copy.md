# 2026-12-16-1945-product-catalog-match-copy.md

- status: `done`
- priority: `P1`
- createdAt: 2026-12-16 19:45
- updatedAt: 2026-12-16 19:52

## 背景

用户截图产品目录页（All Products，11 张卡片），要求"门按文案配，位置居中、大小相同，与文案不符的就生成"。

截图里显示的是**浏览器缓存的旧场景图**；磁盘与服务器上自 `2026-12-16-1852` 起已是统一规格的白底单门图。
逐张核对文案（`content/products/*.md` 的 `color` / `opening` / `finish`）后，**只有 2 张不符**。

## 核对结论

| 卡片 | 文案属性 | 当时图 | 判定 |
|---|---|---|---|
| Horizon Hidden Door | **White** · Hidden Frame · Matte | 浅灰平齐门 | ❌ 颜色不符 → 重新生成 |
| Nova Custom Door | **Beige** · Double Leaf · Wood Grain | 橙棕橡木双开门 | ❌ 颜色不符 → 重新生成 |
| 其余 9 张 | — | — | ✅ 相符，保留 |

## 变更

- AI 生成 `generated-images/horizon-white-hidden.png`（纯白平齐隐形门，1728×2368）。
- AI 生成 `generated-images/nova-beige-double.png`（米色木纹双开门，1728×2368）。
- 重新裁切并覆盖：
  - `static/images/products/catalog/horizon-hidden-door.jpg` — 门 410×940，左 495 上 58，背景 `#E6E4E5`（白门需浅灰底才可辨，与 Atlas 白门一致）。
  - `static/images/products/catalog/nova-custom-door.jpg` — 门 656×940，左 372 上 58，纯白底。
- `content/products/horizon-hidden-door.md` 的 `imageAlt` 改为 `flush white hidden-frame door that blends into the wall`。
- `content/products/nova-custom-door.md` 的 `imageAlt` 改为 `light beige double-leaf door with wood grain`。

## 关键约束

- 统一规格（沿用 `2026-12-16-1852`）：输出 **1400×1096**（= 卡片图区 281×220 的比例），**门高 940px、顶部 58px、水平居中**。
  校验结果：11 张门高 926–941、顶部 56–60、中心 x 696–700。
- **白门不能放纯白底**：`bgTarget: [230,228,225]` 把背景替换成浅灰 `#E6E4E5`。
- 自动检测包围盒（`detect-door.js`）会把门下的地面阴影算进去，导致门实际偏左。
  Horizon 首版中心 x=664，改为按亮度阈值直接量源图真实边界 `x[454,1274]`（源图 1728 宽，中心 864 正好居中）后修正到 700。

## 事故与回滚（重要）

尝试给 11 个 md 的 `image` 字段加 `?v=2` 版本参数以规避浏览器缓存，导致**全站 500**：

```
layouts/partials/product-detail.html:38:27
  fileExists (printf "static%s" $rawImage)
  → CreateFile ...\static\images\products\catalog\atlas-office-door.jpg?v=2
  → The filename, directory name, or volume label syntax is incorrect.
```

`fileExists` 用 `printf "static%s"` 拼路径，**查询参数会让 Windows 判定文件名非法**。
已用 `revert-catalog.js` 全部回滚，11 个 md 的 `image` 恢复为无参数路径，`touch` 后 Hugo 重新加载，全站恢复 200。

**结论：产品/内容里的 `image` 字段绝对不能带查询参数。** 要破缓存只能改文件名或让用户硬刷新。

## verification

- 全站 7 个页面 + 11 个产品详情页全部 HTTP 200。
- `/products/` 渲染 11 张图，路径均为无参数形式；11 张图 HTTP 200。
- `imageAlt` 新描述在详情页生效（卡片 alt 用的是 `title`，不受影响）。

## 遗留

- 用户浏览器仍缓存着旧图，需 **Ctrl+Shift+R 硬刷新**才能看到统一后的 11 张图。
