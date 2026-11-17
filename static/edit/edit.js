/*
 * 页内图片编辑（所见即所得）
 * 仅在 URL 带 ?edit=1 时激活；正常访问本文件不做任何事。
 * 用法：打开首页 http://127.0.0.1:1313/?edit=1
 *       -> 顶部出现“编辑模式”工具条 -> 点“授权文件夹”选项目根目录
 *       -> 点页面上任意带框的图片 -> 选新图 -> 自动保存并刷新，立即看到效果。
 */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var EDIT_FLAG = "doorEditMode";
  var fromUrl = params.get("edit") === "1";
  var remembered = false;
  try { remembered = sessionStorage.getItem(EDIT_FLAG) === "1"; } catch (e) {}

  // 编辑模式：URL 带 ?edit=1，或本次会话已进入过编辑模式（点导航跟随）
  if (!fromUrl && !remembered) return; // 非编辑模式：直接退出，零影响

  // 记住本次标签页处于编辑模式，点内部链接跳转后依然保持
  try { sessionStorage.setItem(EDIT_FLAG, "1"); } catch (e) {}

  var dirHandle = null;
  var selected = null; // { img, key, file }
  var fileInput = null;

  function css(text) {
    var s = document.createElement("style");
    s.textContent = text;
    document.head.appendChild(s);
  }

  css([
    "body.editing [data-edit-key]{outline:3px dashed #e0942f !important;outline-offset:-3px;cursor:pointer !important;position:relative;transition:filter .15s;}",
    "body.editing [data-edit-key]:hover{filter:brightness(.82);outline-color:#f2b15c !important;}",
    "body.editing [data-edit-key]::after{content:'换图';position:absolute;top:6px;right:6px;background:#e0942f;color:#1a1206;font:700 12px/1 'Microsoft YaHei',sans-serif;padding:5px 9px;border-radius:8px;z-index:50;box-shadow:0 2px 8px rgba(0,0,0,.4);pointer-events:none;}",
    "#editBar{position:fixed;top:0;left:0;right:0;z-index:2147483647;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#1a1d24;color:#e9ebef;padding:10px 18px;font:14px/1.4 'Microsoft YaHei',sans-serif;box-shadow:0 3px 16px rgba(0,0,0,.4);border-bottom:2px solid #e0942f;}",
    "#editBar b{color:#f2b15c;font-size:15px;}",
    "#editBar .sp{flex:1;}",
    "#editBar button{cursor:pointer;font:700 13px/1 'Microsoft YaHei',sans-serif;padding:9px 15px;border-radius:8px;border:1px solid #303644;background:#222632;color:#e9ebef;}",
    "#editBar button.primary{background:#e0942f;color:#1a1206;border-color:#e0942f;}",
    "#editBar .state{font-size:12px;color:#9aa2b1;}",
    "#editBar .state.on{color:#7fe0a0;}",
    "body.editing{padding-top:62px !important;}",
    "#editToast{position:fixed;right:20px;bottom:20px;z-index:2147483647;background:#3fae63;color:#fff;padding:12px 18px;border-radius:10px;font:14px 'Microsoft YaHei',sans-serif;transform:translateY(140px);transition:.28s;box-shadow:0 8px 28px rgba(0,0,0,.4);}",
    "#editToast.show{transform:translateY(0);}",
    "#editToast.err{background:#e2605b;}"
  ].join(""));

  // 用 IndexedDB 记住已授权的目录句柄，跨页面/刷新不用重复选文件夹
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

  function buildBar() {
    var bar = document.createElement("div");
    bar.id = "editBar";
    bar.innerHTML =
      '<b>编辑模式</b>' +
      '<span>点页面上任意带橙色框的图片即可更换</span>' +
      '<button type="button" class="primary" id="editAuth">授权文件夹</button>' +
      '<span class="state" id="editState">未授权</span>' +
      '<span class="sp"></span>' +
      '<button type="button" id="editExit">退出编辑</button>';
    document.body.insertBefore(bar, document.body.firstChild);

    document.getElementById("editAuth").addEventListener("click", authorize);
    document.getElementById("editExit").addEventListener("click", function () {
      try { sessionStorage.removeItem(EDIT_FLAG); } catch (e) {}
      var u = new URL(window.location.href);
      u.searchParams.delete("edit");
      window.location.href = u.toString();
    });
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
      if (dirHandle.queryPermission) {
        var p = await dirHandle.queryPermission({ mode: "readwrite" });
        if (p !== "granted" && p === "prompt") {
          p = await dirHandle.requestPermission({ mode: "readwrite" });
        }
        if (p !== "granted") { toast("需要读写权限才能保存", true); dirHandle = null; return; }
      }
      try { await saveHandle(dirHandle); } catch (e) {}
      setState("已授权 · 点图即可换", true);
      toast("已授权，点任意带框图片换图");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      toast("授权失败：" + (e && e.message ? e.message : e), true);
    }
  }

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

  function wireImages() {
    var imgs = document.querySelectorAll("[data-edit-key]");
    imgs.forEach(function (img) {
      img.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (!dirHandle) { toast("请先点顶部“授权文件夹”", true); authorize(); return; }
        selected = {
          key: img.getAttribute("data-edit-key"),
          file: img.getAttribute("data-edit-file")
        };
        fileInput.value = "";
        fileInput.click();
      }, true);
    });
    return imgs.length;
  }

  // 让编辑模式“跟随”：点站内导航跳转后，新页面仍在编辑模式。
  // sessionStorage 已保证状态延续；这里再给链接补上 ?edit=1，使 URL 也一致。
  function followLinks() {
    var links = document.querySelectorAll("a[href]");
    links.forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href) return;
      // 只处理站内页面链接，跳过锚点、外链、mailto/tel、文件下载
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

  document.body.classList.add("editing");
  buildBar();
  document.body.appendChild(fileInput);
  var n = wireImages();
  followLinks();
  if (n === 0) toast("本页没有带编辑框的图片；频道页 Banner 请到对应列表页", true);

  // 尝试恢复上次授权的目录（跨页面跳转后无需重复选择）
  loadHandle().then(async function (h) {
    if (!h || !h.queryPermission) return;
    try {
      var p = await h.queryPermission({ mode: "readwrite" });
      if (p === "granted") {
        dirHandle = h;
        setState("已授权 · 点图即可换", true);
      } else {
        setState("需重新授权", false);
      }
    } catch (e) {}
  });
})();
