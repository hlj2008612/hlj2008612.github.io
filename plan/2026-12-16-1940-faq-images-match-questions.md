# 2026-12-16-1940 FAQ 配图与问题对齐（contact 页）

- status: `done`
- priority: `P2`
- createdAt: 2026-12-16 19:40
- updatedAt: 2026-12-16 19:40

## 背景

联系页 `/contact/` 的 `faq-quick` 区块（type: `faq-preview`）共 5 个问题，每个问题各配一张图。
用户要求逐条核对图与问题是否相符，相符保留、不符重新生成替换。

## 核对结论

| # | 问题 | 原图 | 判定 | 处理 |
|---|---|---|---|---|
| 01 | What is your MOQ and lead time? | `about/factory-building.jpg` | 相符（工厂外景 = 产能与交期） | 保留 |
| 02 | Can I customize the size, color and design? | `applications/bedroom-door.jpg` | 相符（室内门实景） | 保留 |
| 03 | Do you provide samples? Is it free? | `products/aurora-walnut-hero.jpg` | **不符**（是客厅里的成品门，不是样品） | 重新生成 |
| 04 | How do you handle shipping and documentation? | `about/warehouse-packaging.jpg` | 相符（仓库打包 + 叉车） | 保留 |
| 05 | Do you provide installation drawings and guides? | `about/equipment.jpg` | **不符**（是 CNC 加工设备，与安装图纸无关） | 重新生成 |

## 变更

- 新增 `static/images/faq/faq-samples.jpg`（2400×800，3:1）：一排碳晶门饰面样品板 + 色卡 + 黄铜执手，暖米色墙面。
- 新增 `static/images/faq/faq-installation.jpg`（2400×800，3:1）：正在安装的胡桃木门 + 靠尺 + 摊开的门立面图纸 + 平板上的安装示意。
- `data/page_modules.yaml` → `faq-quick.items[2].image`（问题 03）改为 `/images/faq/faq-samples.jpg`，`imageExists` 改为 `true`。
- `data/page_modules.yaml` → `faq-quick.items[4].image`（问题 05）改为 `/images/faq/faq-installation.jpg`，`imageExists` 改为 `true`。
- 生成原图：`generated-images/faq-sample.png`、`generated-images/faq-install.png`（3104×1344，21:9）。

## 关键约束

- `.fq-media img` 样式为 `width:100%; height:300px; object-fit:cover`，实际显示框约 **3.3:1**（约 980×300），图片上下会被大幅裁切。
  因此 FAQ 配图必须做成 **3:1 宽幅且主体位于垂直居中带**，否则门顶/门底会被裁掉。
- AI 生成图右下角带 "AI生成 WORKBUDDY" 水印（原图约 x≥2920、y≥1250），裁切窗口上界需 ≤1250，或单独抹除。
- `faq-installation.jpg` 原图 3104 宽、窗口高 1240，需要 3720 宽才能凑足 3:1；采用**左右镜像延展**各 308px
  （镜像接缝处像素连续，墙面与踢脚线自然延续；纯色拉伸会产生可见色带，已弃用）。

## verification

- `curl http://127.0.0.1:1313/contact/` 解析 `faq-quick` 区块，5 项图片路径为：
  `factory-building.jpg` / `bedroom-door.jpg` / `faq/faq-samples.jpg` / `warehouse-packaging.jpg` / `faq/faq-installation.jpg`。
- 两张新图 HTTP 200（247KB / 165KB）。
- 按 980×300 实际显示框渲染对比图核对：5 张主体完整、无水印、无接缝。

## 未处理

- Support 页 `support-faq` 区块（type: `faq-accordion`）的 5 个问题本身未配图（`image: ""`），
  其 `media` 侧图 `/images/support/faq-door-interior.jpg` 缺失，仍回退到占位图 `optimized/demo-4x3.jpg`。
