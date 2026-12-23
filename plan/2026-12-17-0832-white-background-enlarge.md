# 2026-12-17 08:32 产品图换白底 + 门放大

## 需求
用户截图（产品卡片：Atlas / Aurora Slim / Eclipse / Horizon / Lumi）要求：底色换成白色。
承接上一步未完成任务：门放大、居中、大小一致。

## 处理
- 脚本 `imgtool/enlarge-doors.js`（B 方案）：从 v3 图重新抠门 → 门高统一放大 → 白底 + 柔和投影（保证白门在白底可见）。
  - 目录图：画布 1400×1096，门高 920 → 1040（占画布高 95%），水平/垂直居中。
  - 新品图：画布 900×1200，门高 → 1160（占 96.7%），居中。
  - 框外一律纯白 `#FFFFFF`，不做柔边，避免残留灰底/阴影。
  - 投影：门 alpha 掩膜 blur(14)，30/42/36 深色，alpha×0.30，下移 8px。
- 修脚本 bug：`sharp.extractChannel("a")` 在本环境不生效，改为 `extractChannel(3)`。
- 上次中断原因是脚本未跑完（只生成 4/5 张新品图 + 无 _report.json）；本次后台跑完 16 张，附 `_report.json`。
- 发布用新文件名破缓存（模板 `fileExists` 不接受查询参数）：
  - catalog：`*-v3.jpg` → `*-v4.jpg`（11 张）
  - npl：`npl-*.jpg` → `npl-*-v4.jpg`（5 张）
- 引用同步：11 个 `content/products/*.md` 的 image；`data/page_modules.yaml` 中新品区块的 image / fallbackSrc / displayImage（15 处）。
- 备份：catalog `_backup_v3/`、new-products `_backup_v3/`。

## 验证
- 联系表目视：白底纯净、无场景/阴影残留、门高一致、居中；白门（Atlas / Horizon）靠投影可辨。
- 产品页 11 张 src 全部为 `-v4.jpg`；产品详情页同步。
- 全站 12 个页面（首页/产品/4 个产品详情/案例/关于/文章/联系/支持/后台）均 200，无旧路径残留。

## 注意
- 门右侧浅色竖条是门套自带的立体边，非底色残留。
- 后续换图继续用版本号递增文件名，切勿在 image 路径加 `?v=`。
