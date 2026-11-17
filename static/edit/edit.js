/*
 * 可视化编辑器 v2（所见即所得）
 * 仅在 URL 带 ?edit=1 时激活；正常访问本文件不做任何事。
 *
 * 功能：
 *   1. 图片编辑：点页面上任意带橙色框的图片即可更换，每个位置显示中文名称；
 *      右侧面板「图片」页签列出本页所有可换图位置，点击可定位。
 *   2. 字体设置：正文字体、标题字体、整站字号，支持上传自定义字体文件
 *      （woff2 / woff / ttf / otf）；改动实时预览，点保存写入
 *      data/visuals_typography.json，全站前台自动生效。
 *
 * 用法：打开 http://127.0.0.1:1313/?edit=1
 *       -> 顶部工具条点「授权文件夹」选项目根目录（仅需一次）
 *       -> 点图换图 / 打开面板调字体。
 */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var EDIT_FLAG = "doorEditMode";
  // preview=1：后台实时预览专用，强制访客视角（清掉本标签页的编辑标志）
  if (params.has("preview")) {
    try { sessionStorage.removeItem(EDIT_FLAG); } catch (e) {}
    return;
  }
  var fromUrl = params.get("edit") === "1";
  var remembered = false;
  try { remembered = sessionStorage.getItem(EDIT_FLAG) === "1"; } catch (e) {}

  if (!fromUrl && !remembered) return; // 非编辑模式：直接退出，零影响

  try { sessionStorage.setItem(EDIT_FLAG, "1"); } catch (e) {}

  var dirHandle = null;
  var selected = null; // { el, key, file }
  var fileInput = null;
  var fontInput = null;
  var typoCache = null;

  var TYPO_FILE = "data/visuals_typography.json";

  var FONT_PRESETS = [
    { label: "跟随主题默认", value: "" },
    { label: "微软雅黑", value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
    { label: "苹方", value: '"PingFang SC", "Microsoft YaHei", sans-serif' },
    { label: "黑体", value: "SimHei, sans-serif" },
    { label: "宋体", value: 'SimSun, "Songti SC", serif' },
    { label: "楷体", value: 'KaiTi, "Kaiti SC", STKaiti, serif' },
    { label: "Arial", value: "Arial, Helvetica, sans-serif" },
    { label: "Georgia", value: 'Georgia, "Times New Roman", serif' },
    { label: "Times New Roman", value: '"Times New Roman", Times, serif' },
    { label: "Verdana", value: "Verdana, Geneva, sans-serif" }
  ];

  var IMG_LABELS = {
    logo: "站点 Logo",
    footerLogo: "页脚 Logo",
    heroImage: "首页大 Banner",
    category1: "首页分类图 1",
    category2: "首页分类图 2",
    category3: "首页分类图 3",
    category4: "首页分类图 4",
    category5: "首页分类图 5",
    category6: "首页分类图 6",
    productsHero: "产品页 Banner",
    caseStudiesHero: "案例页 Banner",
    aboutHero: "关于页 Banner",
    contactHero: "联系页 Banner",
    articlesHero: "文章页 Banner",
    supportHero: "支持页 Banner"
  };

  function labelOf(key) { return IMG_LABELS[key] || key; }

  function css(text) {
    var s = document.createElement("style");
    s.textContent = text;
    document.head.appendChild(s);
  }

  css([
    "body.editing [data-edit-key]{outline:3px dashed #e0942f !important;outline-offset:-3px;cursor:pointer !important;position:relative;transition:filter .15s;}",
    "body.editing [data-edit-key]:hover{filter:brightness(.82);outline-color:#f2b15c !important;}",
    "body.editing [data-edit-key]::after{content:attr(data-edit-label);position:absolute;top:6px;right:6px;background:#e0942f;color:#1a1206;font:700 12px/1 'Microsoft YaHei',sans-serif;padding:5px 9px;border-radius:8px;z-index:50;box-shadow:0 2px 8px rgba(0,0,0,.4);pointer-events:none;}",
    "body.editing [data-edit-key].loc-flash{outline:5px solid #f2b15c !important;}",

    "body.editing .text-editable{cursor:text !important;outline:2px dashed #4a90d9 !important;outline-offset:4px;border-radius:4px;position:relative;min-height:1em;transition:background .15s;}",
    "body.editing .text-editable:hover{outline-color:#7ab3e8 !important;background:rgba(74,144,217,.10);}",
    "body.editing .text-editable::after{content:attr(data-text-label);position:absolute;top:-10px;left:0;background:#4a90d9;color:#fff;font:700 12px/1 'Microsoft YaHei',sans-serif;padding:4px 9px;border-radius:8px;z-index:50;box-shadow:0 2px 8px rgba(0,0,0,.35);pointer-events:none;}",
    "body.editing .text-editable:focus{outline:3px solid #4a90d9 !important;background:rgba(74,144,217,.07);}",
    "body.editing .text-editable.loc-flash{outline:4px solid #7ab3e8 !important;}",

    "#editBar{position:fixed;top:0;left:0;right:0;z-index:2147483647;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#1a1d24;color:#e9ebef;padding:9px 16px;font:14px/1.4 'Microsoft YaHei',sans-serif;box-shadow:0 3px 16px rgba(0,0,0,.4);border-bottom:2px solid #e0942f;}",
    "#editBar b{color:#f2b15c;font-size:15px;}",
    "#editBar .sp{flex:1;}",
    "#editBar button{cursor:pointer;font:700 13px/1 'Microsoft YaHei',sans-serif;padding:9px 14px;border-radius:8px;border:1px solid #303644;background:#222632;color:#e9ebef;transition:background .15s;}",
    "#editBar button:hover{background:#2a3040;}",
    "#editBar button.primary{background:#e0942f;color:#1a1206;border-color:#e0942f;}",
    "#editBar button.tabbtn.on{background:#3a4256;border-color:#5a6478;}",
    "#editBar .state{font-size:12px;color:#9aa2b1;}",
    "#editBar .state.on{color:#7fe0a0;}",
    "body.editing{padding-top:56px !important;}",

    "#editPanel{position:fixed;top:64px;right:16px;width:330px;max-height:calc(100vh - 92px);overflow:auto;z-index:2147483000;background:#1a1d24;border:1px solid #303644;border-radius:14px;padding:16px;color:#e9ebef;font:13px/1.6 'Microsoft YaHei',sans-serif;box-shadow:0 10px 36px rgba(0,0,0,.5);display:none;}",
    "#editPanel.open{display:block;}",
    "#editPanel h3{margin:0 0 4px;font-size:14px;color:#f2b15c;font-weight:700;}",
    "#editPanel .hint{color:#9aa2b1;font-size:12px;margin:0 0 12px;}",
    "#editPanel label{display:block;margin:12px 0 5px;font-weight:700;color:#c8cfdb;font-size:12px;}",
    "#editPanel select,#editPanel input[type=text]{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #303644;background:#222632;color:#e9ebef;font:13px 'Microsoft YaHei',sans-serif;}",
    "#editPanel input[type=range]{width:100%;accent-color:#e0942f;}",
    "#editPanel .sizeval{color:#f2b15c;font-weight:700;}",
    "#editPanel button{cursor:pointer;font:700 13px/1 'Microsoft YaHei',sans-serif;padding:10px 14px;border-radius:8px;border:1px solid #303644;background:#222632;color:#e9ebef;}",
    "#editPanel button.primary{background:#e0942f;color:#1a1206;border-color:#e0942f;}",
    "#editPanel .row{display:flex;gap:8px;margin-top:14px;}",
    "#editPanel .row button{flex:1;}",
    "#editPanel .fontitem{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid #303644;border-radius:8px;margin-top:8px;background:#222632;}",
    "#editPanel .fontitem span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
    "#editPanel .fontitem button{padding:5px 9px;font-size:12px;}",
    "#editPanel .imgitem{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #303644;border-radius:8px;margin-top:8px;background:#222632;cursor:pointer;transition:background .15s;}",
    "#editPanel .imgitem:hover{background:#2a3040;}",
    "#editPanel .imgitem .dot{width:8px;height:8px;border-radius:50%;background:#e0942f;flex:none;}",
    "#editPanel .imgitem span{flex:1;}",
    "#editPanel .empty{color:#9aa2b1;font-size:12px;margin-top:10px;}",

    "#editToast{position:fixed;right:20px;bottom:20px;z-index:2147483647;background:#3fae63;color:#fff;padding:12px 18px;border-radius:10px;font:14px 'Microsoft YaHei',sans-serif;transform:translateY(140px);transition:.28s;box-shadow:0 8px 28px rgba(0,0,0,.4);}",
    "#editToast.show{transform:translateY(0);}",
    "#editToast.err{background:#e2605b;}"
  ].join(""));

  /* ---------- 目录授权（与 v1 相同的持久化机制） ---------- */

  var DB_NAME = "doorImageEditDB";
  function idbHandle(mode, fn) {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("kv"); };
      req.onsuccess = function () {
        var db = req.result;
        var tx = db.transaction("kv", mode);
        var store = tx.objectStore("kv");
        var r = fn(store);
        if (r && r.onsuccess !== undefined) {
          r.onsuccess = function () { resolve(r.result); };
          r.onerror = function () { reject(r.error); };
        } else if (r && typeof r.then === "function") {
          r.then(resolve, reject);
        } else {
          resolve(r);
        }
        tx.oncomplete = function () { try { db.close(); } catch (e) {} };
      };
      req.onerror = function () { reject(req.error); };
    });
  }
  function saveHandle(handle) { return idbHandle("readwrite", function (s) { return s.put(handle, "root"); }); }
  function loadHandle() {
    if (!window.indexedDB) return Promise.resolve(null);
    return idbHandle("readonly", function (s) { return s.get("root"); }).catch(function () { return null; });
  }

  function toast(msg, err) {
    var t = document.getElementById("editToast");
    if (!t) { t = document.createElement("div"); t.id = "editToast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "show" + (err ? " err" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = ""; }, 2600);
  }

  function setState(text, on) {
    var s = document.getElementById("editState");
    if (!s) return;
    s.textContent = text;
    s.className = "state" + (on ? " on" : "");
  }

  async function authorize() {
    if (!window.showDirectoryPicker) { toast("请用 Edge / Chrome 打开", true); return; }
    try {
      dirHandle = await window.showDirectoryPicker();
      var p = "granted";
      if (dirHandle.queryPermission) {
        p = await dirHandle.queryPermission({ mode: "readwrite" });
        if (p === "prompt") p = await dirHandle.requestPermission({ mode: "readwrite" });
      }
      if (p !== "granted") { toast("需要读写权限才能保存", true); dirHandle = null; return; }
      try { await saveHandle(dirHandle); } catch (e) {}
      setState("已授权 · 可以保存", true);
      toast("已授权，点带框图片即可换图");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      toast("授权失败：" + (e && e.message ? e.message : e), true);
    }
  }

  /* ---------- 文件读写 ---------- */

  async function readJson(rel) {
    var fh = await dirHandle.getFileHandle(rel);
    return JSON.parse(await (await fh.getFile()).text());
  }
  async function writeJson(rel, obj) {
    var fh = await dirHandle.getFileHandle(rel);
    var w = await fh.createWritable();
    await w.write(JSON.stringify(obj, null, 2) + "\n");
    await w.close();
  }
  async function writeImage(file, key) {
    var dir = await dirHandle.getDirectoryHandle("static/uploads/visuals", { create: true });
    var ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    var name = key + "_" + Date.now() + "." + ext;
    var fh = await dir.getFileHandle(name, { create: true });
    var w = await fh.createWritable();
    await w.write(file);
    await w.close();
    return "/uploads/visuals/" + name;
  }
  async function writeFont(file) {
    var dir = await dirHandle.getDirectoryHandle("static/uploads/fonts", { create: true });
    var ext = (file.name.split(".").pop() || "woff2").toLowerCase().replace(/[^a-z0-9]/g, "") || "woff2";
    var base = file.name.replace(/\.[^.]+$/, "").replace(/[^\w\u4e00-\u9fa5-]+/g, "-").replace(/^-+|-+$/g, "") || "font";
    var name = base + "_" + Date.now() + "." + ext;
    var fh = await dir.getFileHandle(name, { create: true });
    var w = await fh.createWritable();
    await w.write(file);
    await w.close();
    return { file: "/uploads/fonts/" + name, name: base };
  }

  /* ---------- 字体设置 ---------- */

  function normalizeTypo(t) {
    t = t && typeof t === "object" ? t : {};
    t.bodyFont = typeof t.bodyFont === "string" ? t.bodyFont : "";
    t.headingFont = typeof t.headingFont === "string" ? t.headingFont : "";
    t.baseFontSize = t.baseFontSize ? parseInt(t.baseFontSize, 10) || "" : "";
    t.fonts = Array.isArray(t.fonts) ? t.fonts : [];
    return t;
  }

  function injectFontFaces(t) {
    var el = document.getElementById("typoFontFaces");
    if (!el) { el = document.createElement("style"); el.id = "typoFontFaces"; document.head.appendChild(el); }
    el.textContent = (t.fonts || []).map(function (f) {
      return '@font-face{font-family:"' + f.name + '";src:url("' + f.file + '");font-display:swap;}';
    }).join("\n");
  }

  function applyTypoLive(t) {
    injectFontFaces(t);
    var el = document.getElementById("typoLive");
    if (!el) { el = document.createElement("style"); el.id = "typoLive"; document.head.appendChild(el); }
    var parts = [];
    if (t.baseFontSize) parts.push("html{font-size:" + t.baseFontSize + "px !important;}");
    if (t.bodyFont) parts.push("body{font-family:" + t.bodyFont + " !important;}");
    if (t.headingFont) parts.push("h1,h2,h3,h4,h5,h6,.site-title{font-family:" + t.headingFont + " !important;}");
    el.textContent = parts.join("\n");
  }

  function refreshFontOptions() {
    var t = typoCache;
    ["bodyFontSel", "headingFontSel"].forEach(function (id) {
      var sel = document.getElementById(id);
      if (!sel) return;
      var cur = id === "bodyFontSel" ? t.bodyFont : t.headingFont;
      sel.innerHTML = "";
      FONT_PRESETS.forEach(function (p) {
        var o = document.createElement("option");
        o.value = p.value; o.textContent = p.label;
        sel.appendChild(o);
      });
      (t.fonts || []).forEach(function (f) {
        var o = document.createElement("option");
        o.value = '"' + f.name + '", sans-serif';
        o.textContent = "自定义 · " + f.name;
        sel.appendChild(o);
      });
      sel.value = cur;
      if (sel.value !== cur) sel.value = "";
    });
    renderFontList();
  }

  function renderFontList() {
    var box = document.getElementById("fontList");
    if (!box) return;
    var fonts = (typoCache.fonts || []);
    if (!fonts.length) { box.innerHTML = '<p class="hint" style="margin-top:8px">还没有上传自定义字体。</p>'; return; }
    box.innerHTML = "";
    fonts.forEach(function (f, i) {
      var item = document.createElement("div");
      item.className = "fontitem";
      var name = document.createElement("span");
      name.textContent = f.name;
      name.title = f.file;
      var del = document.createElement("button");
      del.type = "button"; del.textContent = "移除";
      del.addEventListener("click", async function () {
        typoCache.fonts.splice(i, 1);
        try { await writeJson(TYPO_FILE, typoCache); toast("已移除（文件保留在 static/uploads/fonts/）"); }
        catch (e) { toast("保存失败：" + e.message, true); }
        refreshFontOptions(); applyTypoLive(typoCache);
      });
      item.appendChild(name); item.appendChild(del);
      box.appendChild(item);
    });
  }

  function renderImageList(items) {
    var box = document.getElementById("imgList");
    if (!box) return;
    if (!items.length) { box.innerHTML = '<p class="hint" style="margin-top:8px">本页没有可换图位置；频道页 Banner 请到对应列表页打开。</p>'; return; }
    box.innerHTML = "";
    items.forEach(function (it) {
      var row = document.createElement("div");
      row.className = "imgitem";
      row.innerHTML = '<span class="dot"></span>';
      var label = document.createElement("span");
      label.textContent = it.label;
      row.appendChild(label);
      row.addEventListener("click", function () {
        it.el.scrollIntoView({ behavior: "smooth", block: "center" });
        it.el.classList.add("loc-flash");
        setTimeout(function () { it.el.classList.remove("loc-flash"); }, 1400);
      });
      box.appendChild(row);
    });
  }

  /* ---------- 面板与工具条 UI ---------- */

  var panel = null;

  function buildUI() {
    var bar = document.createElement("div");
    bar.id = "editBar";
    bar.innerHTML =
      '<b>编辑模式</b>' +
      '<button type="button" class="primary" id="editAuth">授权文件夹</button>' +
      '<span class="state" id="editState">未授权</span>' +
      '<span class="sp"></span>' +
      '<button type="button" class="tabbtn" id="tabImg">图片列表</button>' +
      '<button type="button" class="tabbtn" id="tabText">文字编辑</button>' +
      '<button type="button" class="tabbtn" id="tabTypo">字体设置</button>' +
      '<button type="button" id="editExit">退出编辑</button>';
    document.body.insertBefore(bar, document.body.firstChild);

    panel = document.createElement("div");
    panel.id = "editPanel";
    panel.innerHTML =
      '<div id="paneImg">' +
      '  <h3>本页可换图位置</h3>' +
      '  <p class="hint">点击下面任意一项定位到页面；或直接点页面上带橙色框的图换图。</p>' +
      '  <div id="imgList"></div>' +
      '</div>' +
      '<div id="paneText" style="display:none">' +
      '  <h3>本页可就地修改的文字</h3>' +
      '  <p class="hint">点击页面里带蓝色虚线框的文字（大标题 / 副标题 / 正文 / 眉标题）直接输入修改，改完点别处或按回车自动保存。</p>' +
      '  <div id="textList"></div>' +
      '</div>' +
      '<div id="paneTypo" style="display:none">' +
      '  <h3>字体设置</h3>' +
      '  <p class="hint">改动即时预览，点「保存」后全站生效。</p>' +
      '  <label>正文字体</label>' +
      '  <select id="bodyFontSel"></select>' +
      '  <label>标题字体</label>' +
      '  <select id="headingFontSel"></select>' +
      '  <label>整站字号 <span class="sizeval" id="sizeVal"></span></label>' +
      '  <input type="range" id="baseSize" min="14" max="19" step="0.5">' +
      '  <label>上传自定义字体（woff2 / woff / ttf / otf）</label>' +
      '  <input type="text" id="fontName" placeholder="字体名称，如 MyBrandFont" />' +
      '  <div class="row" style="margin-top:8px">' +
      '    <button type="button" class="primary" id="fontUpload">选择字体文件上传</button>' +
      '  </div>' +
      '  <div id="fontList"></div>' +
      '  <div class="row">' +
      '    <button type="button" class="primary" id="typoSave">保存字体设置</button>' +
      '    <button type="button" id="typoReset">还原默认</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(panel);

    document.getElementById("editAuth").addEventListener("click", authorize);
    document.getElementById("editExit").addEventListener("click", function () {
      try { sessionStorage.removeItem(EDIT_FLAG); } catch (e) {}
      var u = new URL(window.location.href);
      u.searchParams.delete("edit");
      window.location.href = u.toString();
    });

    document.getElementById("tabImg").addEventListener("click", function () { showPane("img"); });
    document.getElementById("tabText").addEventListener("click", function () { showPane("text"); });
    document.getElementById("tabTypo").addEventListener("click", function () { showPane("typo"); });

    wireTypoControls();
    wireFontUpload();
  }

  function showPane(which) {
    var imgPane = document.getElementById("paneImg");
    var typoPane = document.getElementById("paneTypo");
    var textPane = document.getElementById("paneText");
    var bImg = document.getElementById("tabImg");
    var bTypo = document.getElementById("tabTypo");
    var bText = document.getElementById("tabText");
    var open = panel.classList.contains("open") && panel.getAttribute("data-pane") === which;
    if (open) { panel.classList.remove("open"); bImg.classList.remove("on"); bTypo.classList.remove("on"); bText.classList.remove("on"); return; }
    panel.setAttribute("data-pane", which);
    panel.classList.add("open");
    imgPane.style.display = which === "img" ? "block" : "none";
    textPane.style.display = which === "text" ? "block" : "none";
    typoPane.style.display = which === "typo" ? "block" : "none";
    bImg.classList.toggle("on", which === "img");
    bText.classList.toggle("on", which === "text");
    bTypo.classList.toggle("on", which === "typo");
  }

  function wireTypoControls() {
    var bodySel = document.getElementById("bodyFontSel");
    var headSel = document.getElementById("headingFontSel");
    var size = document.getElementById("baseSize");
    var sizeVal = document.getElementById("sizeVal");

    bodySel.addEventListener("change", function () {
      typoCache.bodyFont = bodySel.value;
      applyTypoLive(typoCache);
    });
    headSel.addEventListener("change", function () {
      typoCache.headingFont = headSel.value;
      applyTypoLive(typoCache);
    });
    size.addEventListener("input", function () {
      var v = parseFloat(size.value);
      sizeVal.textContent = v + " px";
      typoCache.baseFontSize = v === 16 ? "" : v;
      applyTypoLive(typoCache);
    });

    document.getElementById("typoSave").addEventListener("click", async function () {
      if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
      try {
        await writeJson(TYPO_FILE, typoCache);
        toast("字体设置已保存，全站生效");
        setTimeout(function () { window.location.reload(); }, 600);
      } catch (e) {
        toast("保存失败：" + (e && e.message ? e.message : e), true);
      }
    });
    document.getElementById("typoReset").addEventListener("click", async function () {
      if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
      typoCache.bodyFont = ""; typoCache.headingFont = ""; typoCache.baseFontSize = "";
      applyTypoLive(typoCache); syncTypoControls();
      try { await writeJson(TYPO_FILE, typoCache); toast("已还原默认"); }
      catch (e) { toast("保存失败：" + e.message, true); }
    });
  }

  function syncTypoControls() {
    var size = document.getElementById("baseSize");
    var sizeVal = document.getElementById("sizeVal");
    var v = typoCache.baseFontSize || 16;
    size.value = v;
    sizeVal.textContent = v + " px";
    refreshFontOptions();
  }

  function wireFontUpload() {
    document.getElementById("fontUpload").addEventListener("click", function () {
      if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
      fontInput.value = "";
      fontInput.click();
    });
    fontInput.addEventListener("change", async function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var customName = (document.getElementById("fontName").value || "").trim();
      try {
        var saved = await writeFont(file);
        var name = customName || saved.name;
        typoCache.fonts.push({ name: name, file: saved.file });
        await writeJson(TYPO_FILE, typoCache);
        document.getElementById("fontName").value = "";
        refreshFontOptions(); applyTypoLive(typoCache);
        toast("字体已上传：「" + name + "」，可在上方选择使用");
      } catch (err) {
        toast("上传失败：" + (err && err.message ? err.message : err), true);
      }
    });
  }

  /* ---------- 图片编辑 ---------- */

  function wireImages() {
    var items = [];
    var imgs = document.querySelectorAll("[data-edit-key]");
    imgs.forEach(function (img) {
      var key = img.getAttribute("data-edit-key");
      var label = labelOf(key);
      img.setAttribute("data-edit-label", label);
      items.push({ el: img, key: key, label: label });
      img.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
        selected = { key: key, file: img.getAttribute("data-edit-file") };
        fileInput.value = "";
        fileInput.click();
      }, true);
    });
    renderImageList(items);
    return items.length;
  }

  /* ---------- 文字就地编辑（点击页面上的标题/副标题/正文直接改） ---------- */

  var TEXT_FILE_MAP = {
    "/": "content/_index.md",
    "/about/": "content/about/_index.md",
    "/contact/": "content/contact/_index.md",
    "/support/": "content/support/_index.md",
    "/applications/": "content/applications/_index.md",
    "/products/": "content/products/_index.md",
    "/case-studies/": "content/case-studies/_index.md",
    "/articles/": "content/articles/_index.md"
  };

  var yamlLib = null;
  function ensureYaml(cb) {
    if (window.jsyaml) { yamlLib = window.jsyaml; cb(); return; }
    var s = document.createElement("script");
    s.src = "/admin/js-yaml.min.js";
    s.onload = function () { yamlLib = window.jsyaml; cb(); };
    s.onerror = function () { toast("YAML 组件加载失败，请刷新重试", true); };
    document.head.appendChild(s);
  }

  function splitFMRaw(raw) {
    var m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
    if (!m) return { fm: {}, body: raw };
    var fm = {};
    try { fm = yamlLib.load(m[1], { schema: yamlLib.JSON_SCHEMA }) || {}; } catch (e) {
      toast("front matter 解析失败：" + e.message, true);
    }
    return { fm: fm, body: raw.slice(m[0].length) };
  }
  function joinFMRaw(fm, body) {
    return "---\n" + yamlLib.dump(fm, { schema: yamlLib.JSON_SCHEMA, lineWidth: -1, noRefs: true }) + "---\n" + body;
  }

  async function saveTextField(file, key, value) {
    if (!dirHandle) throw new Error("未授权文件夹");
    var fh = await dirHandle.getFileHandle(file);
    var raw = await (await fh.getFile()).text();
    var p = splitFMRaw(raw);
    if (value) p.fm[key] = value; else delete p.fm[key];
    var w = await fh.createWritable();
    await w.write(joinFMRaw(p.fm, p.body));
    await w.close();
  }

  function wireTexts() {
    var items = [];
    var file = TEXT_FILE_MAP[window.location.pathname];
    if (!file) return items;
    var map = [
      { sel: ".is-hero .json-eyebrow, .is-page-banner .json-eyebrow", key: "heroEyebrow", label: "眉标题（小字）" },
      { sel: ".is-hero .json-title, .is-page-banner .json-title", key: "heroTitle", label: "大标题" },
      { sel: ".is-hero .json-subtitle, .is-page-banner .json-subtitle", key: "heroSubtitle", label: "副标题" },
      { sel: ".is-hero .json-body, .is-page-banner .json-body", key: "heroBody", label: "正文" }
    ];
    map.forEach(function (m) {
      var elx = document.querySelector(m.sel);
      if (!elx || elx.getAttribute("data-text-key")) return;
      elx.setAttribute("data-text-key", m.key);
      elx.setAttribute("data-text-label", "✏️ " + m.label + " · 点我修改");
      elx.setAttribute("data-orig", elx.textContent);
      elx.classList.add("text-editable");
      items.push({ el: elx, label: m.label, key: m.key });
      elx.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (elx.isContentEditable) return;
        if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
        ensureYaml(function () {
          elx.contentEditable = "true";
          elx.focus();
          var r = document.createRange();
          r.selectNodeContents(elx);
          r.collapse(false);
          var sel2 = window.getSelection();
          sel2.removeAllRanges();
          sel2.addRange(r);
          toast("直接输入修改，改完点页面其他位置（或回车）自动保存");
        });
      });
      elx.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); elx.blur(); }
        if (ev.key === "Escape") { elx.textContent = elx.getAttribute("data-orig"); elx.blur(); }
      });
      elx.addEventListener("blur", async function () {
        if (!elx.isContentEditable) return;
        elx.contentEditable = "false";
        var txt = elx.textContent.replace(/\s+/g, " ").trim();
        var orig = elx.getAttribute("data-orig").replace(/\s+/g, " ").trim();
        if (txt === orig) return;
        elx.setAttribute("data-orig", elx.textContent);
        try {
          await saveTextField(file, m.key, txt);
          toast("已保存：" + m.label + "（全站生效）");
        } catch (err) {
          elx.textContent = elx.getAttribute("data-orig");
          toast("保存失败：" + (err && err.message ? err.message : err), true);
        }
      });
    });

    // Hero 按钮文字就地编辑（保存为 heroButtons 覆盖）
    var btnRow = document.querySelector(".is-hero .json-button-row");
    if (btnRow && file) {
      var btns = btnRow.querySelectorAll("a.button");
      btns.forEach(function (a, i) {
        if (a.getAttribute("data-btn-key")) return;
        a.setAttribute("data-btn-key", "heroButtons");
        a.setAttribute("data-orig", a.textContent);
        a.classList.add("text-editable");
        a.setAttribute("data-text-label", "✏️ 按钮 " + (i + 1) + " · 点我修改");
        items.push({ el: a, label: "按钮 " + (i + 1), key: "heroButtons" });
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          if (a.isContentEditable) return;
          if (!dirHandle) { toast("请先点顶部「授权文件夹」", true); authorize(); return; }
          ensureYaml(function () {
            a.contentEditable = "true";
            a.focus();
            var r = document.createRange();
            r.selectNodeContents(a);
            r.collapse(false);
            var sel2 = window.getSelection();
            sel2.removeAllRanges();
            sel2.addRange(r);
            toast("修改按钮文字，回车或点别处自动保存");
          });
        });
        a.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); a.blur(); }
          if (ev.key === "Escape") { a.textContent = a.getAttribute("data-orig"); a.blur(); }
        });
        a.addEventListener("blur", async function () {
          if (!a.isContentEditable) return;
          a.contentEditable = "false";
          var txt = a.textContent.replace(/\s+/g, " ").trim();
          var orig = a.getAttribute("data-orig").replace(/\s+/g, " ").trim();
          if (txt === orig) return;
          a.setAttribute("data-orig", a.textContent);
          try {
            var list = [];
            btnRow.querySelectorAll("a.button").forEach(function (b) {
              var cls = Array.prototype.slice.call(b.classList).filter(function (c) { return c !== "button"; });
              list.push({ label: b.textContent.replace(/\s+/g, " ").trim(), url: b.getAttribute("href") || "/", variant: cls.join(" ") });
            });
            await saveTextField(file, "heroButtons", list);
            toast("已保存：按钮文字（全站生效）");
          } catch (err) {
            a.textContent = a.getAttribute("data-orig");
            toast("保存失败：" + (err && err.message ? err.message : err), true);
          }
        });
      });
    }
    return items;
  }

  function renderTextList(items) {
    var box = document.getElementById("textList");
    if (!box) return;
    if (!items.length) {
      box.innerHTML = '<p class="hint" style="margin-top:8px">本页没有可就地编辑的文字（产品/案例/文章详情页请在后台编辑）。</p>';
      return;
    }
    box.innerHTML = "";
    items.forEach(function (it) {
      var row = document.createElement("div");
      row.className = "imgitem";
      row.innerHTML = '<span class="dot" style="background:#4a90d9"></span>';
      var label = document.createElement("span");
      label.textContent = it.label;
      row.appendChild(label);
      row.addEventListener("click", function () {
        it.el.scrollIntoView({ behavior: "smooth", block: "center" });
        it.el.classList.add("loc-flash");
        setTimeout(function () { it.el.classList.remove("loc-flash"); }, 1400);
      });
      box.appendChild(row);
    });
  }

  // 编辑模式跟随：点站内导航跳转后，新页面仍带 ?edit=1。
  function followLinks() {
    var links = document.querySelectorAll("a[href]");
    links.forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href) return;
      if (href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      if (/^(https?:)?\/\//i.test(href) && href.indexOf(window.location.host) === -1) return;
      if (/\.(pdf|zip|png|jpg|jpeg|gif|svg|css|js)$/i.test(href)) return;
      try {
        var u = new URL(href, window.location.href);
        if (u.origin !== window.location.origin) return;
        u.searchParams.set("edit", "1");
        a.setAttribute("href", u.pathname + u.search + u.hash);
      } catch (e) {}
    });
  }

  // 编辑模式拦截误点跳转：单击不再跳页，按住 Ctrl 再点才真正打开链接。
  function blockLinks() {
    document.addEventListener("click", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return; // 修饰键点击 = 真跳转
      if (!ev.target.closest) return;
      if (ev.target.closest('[data-edit-key]')) return;   // 换图目标，由图片处理器接管
      if (ev.target.closest('[data-text-key]')) return;   // 文字目标，由文字处理器接管
      var a = ev.target.closest("a[href]");
      if (!a) return;
      if (a.closest("#editBar") || a.closest("#editPanel")) return;
      if (a.hasAttribute("data-btn-key")) return;          // Hero 按钮，由按钮编辑接管
      if (a.isContentEditable || a.closest('[contenteditable="true"]')) return;
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) === "#") return;                  // 页内锚点放行
      ev.preventDefault();
      ev.stopPropagation();
      toast("编辑模式已阻止跳转 · 按住 Ctrl 再点可打开该链接");
    }, true);
  }

  fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.style.display = "none";
  fileInput.addEventListener("change", async function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file || !selected) return;
    if (!file.type || file.type.indexOf("image/") !== 0) { toast("请选择图片文件", true); return; }
    var sel = selected; selected = null;
    try {
      var url = await writeImage(file, sel.key);
      var obj = await readJson(sel.file);
      obj[sel.key] = url;
      await writeJson(sel.file, obj);
      toast("已更换，正在刷新…");
      setTimeout(function () { window.location.reload(); }, 500);
    } catch (err) {
      toast("保存失败：" + (err && err.message ? err.message : err), true);
    }
  });

  fontInput = document.createElement("input");
  fontInput.type = "file";
  fontInput.accept = ".woff2,.woff,.ttf,.otf";
  fontInput.style.display = "none";

  /* ---------- 启动 ---------- */

  document.body.classList.add("editing");
  buildUI();
  document.body.appendChild(fileInput);
  document.body.appendChild(fontInput);
  var n = wireImages();
  var textItems = wireTexts();
  renderTextList(textItems);
  blockLinks();
  followLinks();

  // 初始化字体设置：优先读已保存的数据；没授权时先用空配置看面板
  (async function initTypo() {
    try {
      if (dirHandle) typoCache = normalizeTypo(await readJson(TYPO_FILE));
      else typoCache = normalizeTypo(null);
    } catch (e) { typoCache = normalizeTypo(null); }
    applyTypoLive(typoCache);
    syncTypoControls();
  })();

  if (n === 0 && textItems.length === 0) toast("本页没有可换图位置；详情页内容请在后台编辑", true);

  loadHandle().then(async function (h) {
    if (!h || !h.queryPermission) return;
    try {
      var p = await h.queryPermission({ mode: "readwrite" });
      if (p === "granted") {
        dirHandle = h;
        setState("已授权 · 可以保存", true);
        try {
          typoCache = normalizeTypo(await readJson(TYPO_FILE));
          applyTypoLive(typoCache);
          syncTypoControls();
        } catch (e) {}
      } else {
        setState("需重新授权", false);
      }
    } catch (e) {}
  });
})();
