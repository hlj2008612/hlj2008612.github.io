/*
 * 本地内容后台 v3
 * 界面与交互模式沿用 Sveltia/Decap CMS 的「集合 → 条目 → 表单」模型，
 * 字段契约直接读取 static/admin/config.yml（同一份配置，零重复定义），
 * 持久化走本地 File System Access API（与可视化换图编辑器同一套机制）。
 * 仅支持 Edge / Chrome（需要 File System Access API）。
 */
(function () {
  "use strict";

  /* ================= 基础工具 ================= */

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function toast(msg, err) {
    var t = $("toast");
    t.textContent = msg;
    t.className = "show" + (err ? " err" : "");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = ""; }, 2600);
  }
  function setState(text, on) {
    var s = $("authState");
    s.textContent = text;
    s.className = "state" + (on ? " on" : "");
  }
  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ================= 文件夹授权（与可视化编辑器同一套持久化机制） ================= */

  var DB_NAME = "doorAdminDB";
  function idbHandle(mode, fn) {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("kv"); };
      req.onsuccess = function () {
        var db = req.result;
        var tx = db.transaction("kv", mode);
        var r = fn(tx.objectStore("kv"));
        if (r && r.onsuccess !== undefined) {
          r.onsuccess = function () { resolve(r.result); };
          r.onerror = function () { reject(r.error); };
        } else { resolve(r); }
        tx.oncomplete = function () { try { db.close(); } catch (e) {} };
      };
      req.onerror = function () { reject(req.error); };
    });
  }
  function saveHandle(h) { return idbHandle("readwrite", function (s) { return s.put(h, "root"); }); }
  function loadHandle() {
    if (!window.indexedDB) return Promise.resolve(null);
    return idbHandle("readonly", function (s) { return s.get("root"); }).catch(function () { return null; });
  }

  var root = null; // 项目根目录句柄

  async function authorize() {
    if (!window.showDirectoryPicker) { toast("请用 Edge 或 Chrome 打开后台", true); return false; }
    try {
      var h = await window.showDirectoryPicker();
      var p = "granted";
      if (h.queryPermission) {
        p = await h.queryPermission({ mode: "readwrite" });
        if (p === "prompt") p = await h.requestPermission({ mode: "readwrite" });
      }
      if (p !== "granted") { toast("需要读写权限才能保存", true); return false; }
      root = h;
      try { await saveHandle(h); } catch (e) {}
      setState("已授权 · 可以保存", true);
      $("authBtn").textContent = "重新选择文件夹";
      await afterAuth();
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return false;
      toast("授权失败：" + (e && e.message ? e.message : e), true);
      return false;
    }
  }

  async function tryRestore() {
    var h = await loadHandle();
    if (!h) return;
    try {
      var p = h.queryPermission ? await h.queryPermission({ mode: "readwrite" }) : "granted";
      if (p === "granted") {
        root = h;
        setState("已授权 · 可以保存", true);
        $("authBtn").textContent = "重新选择文件夹";
        await afterAuth();
      } else {
        setState("点击右上角重新授权", false);
      }
    } catch (e) {}
  }

  async function ensureAuth() {
    if (root) return true;
    toast("请先点击右上角「打开项目文件夹」", true);
    return false;
  }

  /* ================= 文件读写 ================= */

  async function getFileHandle(rel, create) {
    var parts = rel.split("/").filter(Boolean);
    var dir = root;
    for (var i = 0; i < parts.length - 1; i++) {
      dir = await dir.getDirectoryHandle(parts[i], { create: !!create });
    }
    return dir.getFileHandle(parts[parts.length - 1], { create: !!create });
  }
  async function readText(rel) {
    return await (await (await getFileHandle(rel)).getFile()).text();
  }
  async function writeText(rel, content) {
    var fh = await getFileHandle(rel, true);
    var w = await fh.createWritable();
    await w.write(content);
    await w.close();
  }
  async function listDirFiles(dirRel) {
    var dir = root;
    var parts = dirRel.split("/").filter(Boolean);
    for (var i = 0; i < parts.length; i++) dir = await dir.getDirectoryHandle(parts[i]);
    var out = [];
    for await (var entry of dir.values()) {
      if (entry.kind === "file") out.push(entry.name);
    }
    out.sort();
    return out;
  }
  async function writeUpload(dirRel, file, prefix) {
    var parts = dirRel.split("/").filter(Boolean);
    var dir = root;
    for (var i = 0; i < parts.length; i++) dir = await dir.getDirectoryHandle(parts[i], { create: true });
    var ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    var name = prefix + "_" + Date.now() + "." + ext;
    var fh = await dir.getFileHandle(name, { create: true });
    var w = await fh.createWritable();
    await w.write(file);
    await w.close();
    return name;
  }

  /* ================= 集合配置（读 config.yml，与 Sveltia 同一份契约） ================= */

  var cfg = null;
  var entriesCache = {}; // collName -> [{name, rel, fm, body}]

  function folderColls() { return cfg.collections.filter(function (c) { return c.folder; }); }
  function fileColls() { return cfg.collections.filter(function (c) { return c.file; }); }
  function collByName(n) {
    return cfg.collections.filter(function (c) { return c.name === n; })[0] || null;
  }

  // 解析 media_folder（可能相对集合 folder），返回仓库根相对目录
  function mediaDirOf(coll) {
    var mf = coll.media_folder || "static/uploads";
    if (mf.indexOf("/") === 0) return mf.slice(1);
    if (coll.folder) {
      var base = coll.folder.split("/").filter(Boolean);
      mf.split("/").forEach(function (seg) {
        if (seg === "..") base.pop(); else if (seg && seg !== ".") base.push(seg);
      });
      return base.join("/");
    }
    return mf;
  }
  function publicDirOf(coll) {
    var pf = coll.public_folder || "/uploads";
    return pf.replace(/\/+$/, "");
  }

  /* ================= Front matter 解析 ================= */

  function splitFM(raw) {
    var m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
    if (!m) return { fm: {}, body: raw };
    var fm = {};
    try { fm = jsyaml.load(m[1], { schema: jsyaml.JSON_SCHEMA }) || {}; } catch (e) {
      toast("front matter 解析警告：" + e.message, true);
    }
    return { fm: fm, body: raw.slice(m[0].length) };
  }
  function joinFM(fm, body) {
    return "---\n" + jsyaml.dump(fm, { schema: jsyaml.JSON_SCHEMA, lineWidth: -1, noRefs: true }) + "---\n" + body;
  }

  /* ================= 路由 ================= */

  function nav(hash) { location.hash = hash; }

  async function route() {
    var h = location.hash || "#/";
    var view = $("view");
    if (h === "#/dashboard") {
      await renderDashboard(view);
    } else if (h.indexOf("#/c/") === 0) {
      await renderList(h.slice(4), view);
    } else if (h.indexOf("#/e/") === 0) {
      var rest = h.slice(4);
      var i = rest.indexOf("/");
      await renderEditor(rest.slice(0, i), decodeURIComponent(rest.slice(i + 1)), false, view);
    } else if (h.indexOf("#/new/") === 0) {
      await renderEditor(h.slice(5), "", true, view);
    }
  }
  window.addEventListener("hashchange", route);

  /* ================= 侧边栏 ================= */

  function renderNav() {
    var nav = $("navGroups");
    nav.innerHTML = "";
    var g0 = el("h4", null, "数据");
    nav.appendChild(g0);
    var dash = el("a");
    dash.href = "#/dashboard";
    dash.textContent = "数据看板";
    nav.appendChild(dash);
    var g1 = el("h4", null, "内容");
    nav.appendChild(g1);
    folderColls().forEach(function (c) {
      var a = el("a");
      a.href = "#/c/" + c.name;
      a.innerHTML = esc(c.label) + ' <span class="cnt" id="cnt-' + esc(c.name) + '">…</span>';
      nav.appendChild(a);
    });
    var g2 = el("h4", null, "图片与全站设置");
    nav.appendChild(g2);
    fileColls().forEach(function (c) {
      var a = el("a");
      a.href = "#/c/" + c.name;
      a.textContent = c.label;
      nav.appendChild(a);
    });
  }

  function markActive(name) {
    document.querySelectorAll("#sidebar a").forEach(function (a) {
      a.classList.toggle("on", a.getAttribute("href") === "#/c/" + name);
    });
  }

  /* ================= 集合条目读取 ================= */

  async function loadEntries(collName) {
    var coll = collByName(collName);
    if (!coll) return [];
    if (coll.folder) {
      var names = await listDirFiles(coll.folder);
      var out = [];
      for (var i = 0; i < names.length; i++) {
        if (!/\.md$/i.test(names[i])) continue;
        var rel = coll.folder + "/" + names[i];
        var parsed = splitFM(await readText(rel));
        parsed.name = names[i];
        parsed.rel = rel;
        parsed.slug = names[i].replace(/\.md$/i, "");
        out.push(parsed);
      }
      out.sort(function (a, b) {
        var da = (a.fm && a.fm.date) || "", db = (b.fm && b.fm.date) || "";
        if (da === db) return String(a.fm.title || a.slug).localeCompare(String(b.fm.title || b.slug));
        return da < db ? 1 : -1;
      });
      entriesCache[collName] = out;
      return out;
    }
    // file 集合：单文件（JSON 或 Markdown front matter）
    var raw = await readText(coll.file);
    if (/\.md$/i.test(coll.file) || coll.format === "yaml-frontmatter") {
      var pm = splitFM(raw);
      entriesCache[collName] = [{ name: coll.file, rel: coll.file, fm: pm.fm, body: pm.body, isFile: true, isMd: true }];
    } else {
      var data = JSON.parse(raw);
      entriesCache[collName] = [{ name: coll.file, rel: coll.file, fm: data, body: "", isFile: true }];
    }
    return entriesCache[collName];
  }
  function entryTitle(e, coll) {
    return (e.fm && (e.fm.title || e.fm.name)) || e.name;
  }

  /* ================= 列表页 ================= */

  async function renderList(collName, view) {
    if (!(await ensureAuth())) return;
    var coll = collByName(collName);
    if (!coll) { view.innerHTML = '<div class="empty-tip">集合不存在</div>'; return; }
    markActive(collName);
    view.className = "";
    view.innerHTML = "";
    var head = el("div", "list-head");
    var h = el("h2", null, coll.label);
    head.appendChild(h);
    if (coll.description) head.appendChild(el("div", "desc", coll.description));
    if (coll.folder && coll.create !== false) {
      var search = el("div", "search-box");
      var si = document.createElement("input");
      si.type = "text";
      si.placeholder = "搜索标题或文件名…";
      search.appendChild(si);
      head.appendChild(search);
      si.addEventListener("input", function () {
        var kw = si.value.trim().toLowerCase();
        list.querySelectorAll(".entry-row").forEach(function (row) {
          row.style.display = !kw || row.getAttribute("data-search").indexOf(kw) >= 0 ? "" : "none";
        });
      });
    }
    if (coll.folder && coll.create !== false) {
      var addBtn = el("button", "btn primary", "＋ 新建");
      addBtn.type = "button";
      addBtn.addEventListener("click", function () { nav("#/new/" + collName); });
      head.appendChild(addBtn);
    }
    view.appendChild(head);

    var list = el("div", "entry-list");
    view.appendChild(list);
    var loading = el("div", "empty-tip", "加载中…");
    list.appendChild(loading);
    var entries;
    try { entries = await loadEntries(collName); }
    catch (e) { loading.textContent = "读取失败：" + e.message; return; }

    if (coll.folder) {
      var cnt = $("cnt-" + collName);
      if (cnt) cnt.textContent = entries.length;
    }

    list.innerHTML = "";
    if (!entries.length) { list.appendChild(el("div", "empty-tip", "暂无条目，点右上角「新建」创建")); return; }
    entries.forEach(function (e) {
      var row = el("div", "entry-row");
      row.setAttribute("data-search", (entryTitle(e, coll) + " " + e.name).toLowerCase());
      var img = (e.fm && (e.fm.image || e.fm.heroImage || e.fm.logo)) || "";
      if (img) {
        var th = el("img", "thumb");
        th.src = img; th.loading = "lazy";
        row.appendChild(th);
      }
      var t = el("div", "t");
      t.appendChild(el("b", null, entryTitle(e, coll)));
      var meta = [];
      if (e.fm && e.fm.date) meta.push(String(e.fm.date).slice(0, 10));
      meta.push(e.name);
      t.appendChild(el("small", null, meta.join(" · ")));
      row.appendChild(t);
      if (e.fm && e.fm.draft !== undefined) {
        row.appendChild(el("span", "badge " + (e.fm.draft ? "draft" : "live"), e.fm.draft ? "草稿" : "已发布"));
      }
      row.addEventListener("click", function () {
        nav("#/e/" + collName + "/" + encodeURIComponent(e.name));
      });
      list.appendChild(row);
    });
  }

  /* ================= 控件工厂 ================= */

  function normOptions(f) {
    return (f.options || []).map(function (o) {
      return typeof o === "string" ? { label: o, value: o } : { label: o.label, value: o.value };
    });
  }
  function applyDefault(f, data) {
    if (data[f.name] === undefined) {
      if (f.default !== undefined) data[f.name] = typeof f.default === "object" && f.default !== null ? JSON.parse(JSON.stringify(f.default)) : f.default;
      else if (f.widget === "list") data[f.name] = [];
      else if (f.widget === "object") data[f.name] = {};
      else if (f.widget === "boolean") data[f.name] = false;
    }
  }

  // 通用字段构建：f=字段定义, data=所属对象, onChange(可选)
  function buildField(coll, f, data, onChange) {
    var wrap = el("div", "field");
    var lb = el("label", null, f.label || f.name);
    wrap.appendChild(lb);

    var v = data[f.name];
    function setVal(x) {
      data[f.name] = x;
      if (onChange) onChange();
    }

    var w = f.widget || "string";
    if (w === "hidden") { applyDefault(f, data); wrap.style.display = "none"; return wrap; }

    if (w === "string" || w === "text" || w === "datetime") {
      applyDefault(f, data);
      if (w === "text" || w === "markdown") {
        var ta = document.createElement("textarea");
        ta.value = v === undefined || v === null ? "" : v;
        if (w === "markdown") { ta.className = "code"; ta.rows = 8; }
        ta.addEventListener("input", function () { setVal(ta.value); });
        wrap.appendChild(ta);
      } else {
        var inp = document.createElement("input");
        inp.type = "text";
        if (w === "datetime") inp.placeholder = "YYYY-MM-DD";
        inp.value = v === undefined || v === null ? "" : v;
        inp.addEventListener("input", function () { setVal(inp.value); });
        wrap.appendChild(inp);
      }
    } else if (w === "number") {
      applyDefault(f, data);
      var num = document.createElement("input");
      num.type = "number";
      if (v !== undefined && v !== null) num.value = v;
      num.addEventListener("input", function () {
        if (num.value === "") { setVal(null); return; }
        var n = f.value_type === "float" ? parseFloat(num.value) : parseInt(num.value, 10);
        setVal(isNaN(n) ? null : n);
      });
      wrap.appendChild(num);
    } else if (w === "boolean") {
      applyDefault(f, data);
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!v;
      cb.addEventListener("change", function () { setVal(cb.checked); });
      wrap.appendChild(cb);
    } else if (w === "select" && !f.multiple) {
      applyDefault(f, data);
      var sel = document.createElement("select");
      if (!f.required) {
        var oe = document.createElement("option");
        oe.value = ""; oe.textContent = "（空）";
        sel.appendChild(oe);
      }
      normOptions(f).forEach(function (o) {
        var op = document.createElement("option");
        op.value = o.value; op.textContent = o.label;
        sel.appendChild(op);
      });
      sel.value = v === undefined || v === null ? "" : v;
      if (sel.selectedIndex < 0) sel.value = "";
      sel.addEventListener("change", function () { setVal(sel.value); });
      wrap.appendChild(sel);
    } else if (w === "select" && f.multiple) {
      applyDefault(f, data);
      var arr = Array.isArray(v) ? v : [];
      var box = el("div", "opts");
      normOptions(f).forEach(function (o) {
        var chip = el("label", "chip" + (arr.indexOf(o.value) >= 0 ? " on" : ""));
        var c = document.createElement("input");
        c.type = "checkbox";
        c.checked = arr.indexOf(o.value) >= 0;
        c.addEventListener("change", function () {
          var a = Array.isArray(data[f.name]) ? data[f.name].slice() : [];
          if (c.checked) { if (a.indexOf(o.value) < 0) a.push(o.value); }
          else a = a.filter(function (x) { return x !== o.value; });
          setVal(a);
          chip.classList.toggle("on", c.checked);
        });
        chip.appendChild(c);
        chip.appendChild(document.createTextNode(o.label));
        box.appendChild(chip);
      });
      wrap.appendChild(box);
    } else if (w === "image" || w === "file") {
      applyDefault(f, data);
      wrap.appendChild(buildMediaWidget(coll, f, data, setVal, w === "image"));
    } else if (w === "keyvalue") {
      applyDefault(f, data);
      var kv = document.createElement("textarea");
      kv.className = "code";
      kv.rows = 4;
      kv.value = v && typeof v === "object" ? JSON.stringify(v, null, 2) : "";
      kv.placeholder = '{"参数名": "参数值"}';
      kv.addEventListener("change", function () {
        try {
          var o = kv.value.trim() ? JSON.parse(kv.value) : {};
          setVal(o);
          kv.style.borderColor = "";
        } catch (e) { kv.style.borderColor = "#c0392b"; }
      });
      wrap.appendChild(kv);
    } else if (w === "list") {
      wrap.appendChild(buildListWidget(coll, f, data, onChange));
    } else if (w === "object") {
      applyDefault(f, data);
      var fs = document.createElement("fieldset");
      fs.className = "obj";
      var lg = el("legend", null, f.label || f.name);
      fs.appendChild(lg);
      var sub = data[f.name] && typeof data[f.name] === "object" ? data[f.name] : {};
      data[f.name] = sub;
      buildFields(coll, f.fields || [], sub, fs, onChange);
      wrap.appendChild(fs);
    } else if (w === "relation") {
      wrap.appendChild(buildRelationWidget(coll, f, data, onChange));
    } else {
      // 兜底：按文本处理
      applyDefault(f, data);
      var fb = document.createElement("input");
      fb.type = "text";
      fb.value = v === undefined || v === null ? "" : v;
      fb.addEventListener("input", function () { setVal(fb.value); });
      wrap.appendChild(fb);
    }

    if (f.hint) wrap.appendChild(el("div", "hint", f.hint));
    return wrap;
  }

  function buildMediaWidget(coll, f, data, setVal, isImage) {
    var box = el("div", "img-widget");
    var prev = el(isImage ? "img" : "div", "prev");
    function refresh() {
      var val = data[f.name];
      if (isImage) {
        if (val) { prev.src = val; prev.classList.remove("noimg"); }
        else { prev.removeAttribute("src"); prev.classList.add("noimg"); prev.textContent = "无图片"; }
      } else {
        prev.classList.add("noimg");
        prev.textContent = val || "无文件";
      }
    }
    refresh();
    box.appendChild(prev);
    var ops = el("div", "ops");
    var path = document.createElement("input");
    path.type = "text";
    path.value = data[f.name] || "";
    path.placeholder = "/uploads/... 路径或点右侧上传";
    path.addEventListener("input", function () { setVal(path.value); refresh(); });
    ops.appendChild(path);
    var row = el("div", null);
    row.style.display = "flex";
    row.style.gap = "8px";
    var up = el("button", "btn small", "上传" + (isImage ? "图片" : "文件"));
    up.type = "button";
    var fi = document.createElement("input");
    fi.type = "file";
    fi.style.display = "none";
    if (isImage) fi.accept = "image/*";
    up.addEventListener("click", function () { fi.click(); });
    fi.addEventListener("change", async function () {
      var file = fi.files[0];
      if (!file) return;
      if (!(await ensureAuth())) return;
      try {
        var dirRel = mediaDirOf(coll);
        var prefix = (coll.name === "products" || coll.folder ? coll.name : "media");
        var name = await writeUpload(dirRel, file, prefix);
        var pub = publicDirOf(coll) + "/" + name;
        path.value = pub;
        setVal(pub);
        refresh();
        toast("已上传：" + name);
      } catch (e) { toast("上传失败：" + e.message, true); }
    });
    row.appendChild(up);
    row.appendChild(fi);
    var clear = el("button", "btn small danger", "清除");
    clear.type = "button";
    clear.addEventListener("click", function () { path.value = ""; setVal(""); refresh(); });
    row.appendChild(clear);
    ops.appendChild(row);
    box.appendChild(ops);
    return box;
  }

  function summaryOf(def, item) {
    var s = def.summary || "";
    if (!s) {
      if (item && typeof item === "object") {
        var first = Object.keys(item).map(function (k) { return item[k]; }).filter(function (x) { return x; })[0];
        return String(first || "条目");
      }
      return String(item || "条目");
    }
    return s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, function (_, k) {
      return item && item[k] !== undefined && item[k] !== null ? String(item[k]) : "";
    });
  }

  function buildListWidget(coll, f, data, onChange) {
    applyDefault(f, data);
    var holder = el("div");
    var list = el("div", "sublist");
    holder.appendChild(list);
    var addBtn = el("button", "btn small", "＋ 添加");
    addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      var a = Array.isArray(data[f.name]) ? data[f.name] : [];
      a.push(f.fields ? {} : "");
      data[f.name] = a;
      renderItems();
    });
    var addWrap = el("div", "add");
    addWrap.appendChild(addBtn);
    holder.appendChild(addWrap);

    function renderItems() {
      list.innerHTML = "";
      var arr = data[f.name];
      if (!Array.isArray(arr)) arr = [];
      arr.forEach(function (item, idx) {
        var itemEl = el("div", "item");
        var bar = el("div", "item-bar");
        bar.appendChild(el("span", "sum", "#" + (idx + 1) + " " + summaryOf(f, item)));
        function btn(txt, fn, cls) {
          var b = el("button", "btn small" + (cls ? " " + cls : ""), txt);
          b.type = "button";
          b.addEventListener("click", fn);
          bar.appendChild(b);
        }
        btn("↑", function () {
          if (idx <= 0) return;
          arr.splice(idx - 1, 0, arr.splice(idx, 1)[0]);
          renderItems();
        });
        btn("↓", function () {
          if (idx >= arr.length - 1) return;
          arr.splice(idx + 1, 0, arr.splice(idx, 1)[0]);
          renderItems();
        });
        btn("删除", function () {
          arr.splice(idx, 1);
          data[f.name] = arr;
          renderItems();
          if (onChange) onChange();
        }, "danger");
        itemEl.appendChild(bar);
        if (f.fields) {
          var sub = item && typeof item === "object" ? item : {};
          arr[idx] = sub;
          var inner = el("div");
          buildFields(coll, f.fields, sub, inner, onChange);
          itemEl.appendChild(inner);
        } else if (f.field) {
          var scalarData = {};
          Object.defineProperty(scalarData, f.field.name, {
            get: function () { return arr[idx]; },
            set: function (x) { arr[idx] = x; if (onChange) onChange(); }
          });
          var inner2 = buildField(coll, f.field, scalarData, onChange);
          itemEl.appendChild(inner2);
        } else {
          var ti = document.createElement("input");
          ti.type = "text";
          ti.value = typeof item === "string" ? item : "";
          ti.addEventListener("input", function () { arr[idx] = ti.value; if (onChange) onChange(); });
          itemEl.appendChild(ti);
        }
        list.appendChild(itemEl);
      });
    }
    renderItems();
    return holder;
  }

  function buildRelationWidget(coll, f, data, onChange) {
    applyDefault(f, data);
    var holder = el("div");
    var info = el("div", "hint", "加载可选条目…");
    holder.appendChild(info);
    var box = el("div", "opts");
    (async function () {
      try {
        var target = collByName(f.collection);
        if (!target) { info.textContent = "目标集合不存在：" + f.collection; return; }
        var entries = await loadEntries(f.collection);
        var arr = Array.isArray(data[f.name]) ? data[f.name].slice() : [];
        holder.removeChild(info);
        entries.forEach(function (e) {
          var slug = e.fm && (e.fm.slug || e.slug) || e.slug || e.name.replace(/\.md$/i, "");
          var disp = (e.fm && (e.fm.title || entryTitle(e, target))) || slug;
          var chip = el("label", "chip" + (arr.indexOf(slug) >= 0 ? " on" : ""));
          var c = document.createElement("input");
          c.type = "checkbox";
          c.checked = arr.indexOf(slug) >= 0;
          c.addEventListener("change", function () {
            var a = Array.isArray(data[f.name]) ? data[f.name].slice() : [];
            if (c.checked) { if (a.indexOf(slug) < 0) a.push(slug); }
            else a = a.filter(function (x) { return x !== slug; });
            data[f.name] = a;
            chip.classList.toggle("on", c.checked);
            if (onChange) onChange();
          });
          chip.appendChild(c);
          chip.appendChild(document.createTextNode(disp));
          box.appendChild(chip);
        });
        holder.appendChild(box);
      } catch (e) { info.textContent = "加载失败：" + e.message; }
    })();
    return holder;
  }

  function buildFields(coll, fields, data, container, onChange) {
    fields.forEach(function (f) {
      container.appendChild(buildField(coll, f, data, onChange));
    });
  }

  /* 字段分组：长表单按语义分组，常用组默认展开 */
  function fieldGroupOf(f) {
    var n = f.name || "", w = f.widget || "string";
    if (w === "hidden") return "base";
    if (["title", "description", "date", "weight", "draft", "image", "imageAlt", "eyebrow", "subtitle", "summary", "author", "authorTitle", "category", "application", "location", "projectType", "productType", "capacity", "power", "client", "heroImage"].indexOf(n) >= 0) return "base";
    if (w === "image" || w === "file") return "media";
    if (/^(seo|og|canonical|robots)/.test(n) || n === "keywords") return "seo";
    if (n === "geo" || n === "faq" || n === "factSources" || n === "lastReviewed") return "geo";
    return "content";
  }

  function buildGroupedFields(coll, fields, data, container, onChange) {
    if (fields.length <= 8) {
      buildFields(coll, fields, data, container, onChange);
      return;
    }
    var groups = [
      { key: "base", label: "基础信息", open: true },
      { key: "media", label: "图片", open: true },
      { key: "content", label: "内容区块", open: true },
      { key: "seo", label: "SEO 与分享", open: false },
      { key: "geo", label: "GEO · FAQ · 事实来源", open: false }
    ];
    var map = { base: [], media: [], content: [], seo: [], geo: [] };
    fields.forEach(function (f) { map[fieldGroupOf(f)].push(f); });
    groups.forEach(function (g) {
      var items = map[g.key];
      if (!items.length) return;
      var card = el("div", "field-card gcard" + (g.open ? "" : " closed"));
      var gt = el("div", "gtitle");
      gt.appendChild(el("span", "arrow", "▼"));
      gt.appendChild(document.createTextNode(g.label + "（" + items.length + "）"));
      card.appendChild(gt);
      card.appendChild(el("div", "gbody"));
      card.querySelector(".gtitle").addEventListener("click", function () {
        card.classList.toggle("closed");
      });
      container.appendChild(card);
      buildFields(coll, items, data, card.querySelector(".gbody"), onChange);
    });
  }

  /* ================= 编辑页 ================= */

  function slugify(s) {
    var x = String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return x || ("entry-" + Date.now());
  }
  function previewUrlOf(coll, slug) {
    var tpl = coll.preview_path || (coll.folder.replace(/^content\//, "") + "/{{slug}}/");
    return "/" + tpl.replace(/\{\{\s*slug\s*\}\}/g, slug);
  }

  /* ================= 数据看板 ================= */

  async function renderDashboard(view) {
    markActive("#/dashboard");
    view.className = "";
    view.innerHTML = "";
    view.appendChild(el("div", "empty-tip", "加载中…"));

    async function tryRead(rel) {
      try { return JSON.parse(await readText(rel)); }
      catch (e) { return null; }
    }
    var meta = await tryRead("data/analytics/meta.json");
    var ga = await tryRead("data/analytics/ga4.json");
    var gsc = await tryRead("data/analytics/gsc.json");

    view.innerHTML = "";
    var head = el("div", "edit-head");
    head.appendChild(el("h2", null, "数据看板"));
    if (meta && meta.fetchedAt) {
      head.appendChild(el("span", "path", "数据截至 " + meta.fetchedAt + " · 近 " + (meta.days || 30) + " 天"));
    }
    view.appendChild(head);

    if (!ga && !gsc) {
      var tip = el("div", "field-card");
      tip.innerHTML =
        '<h3 style="margin-top:0">暂无数据 — 三步开启（全部免费）</h3>' +
        '<ol class="dash-guide">' +
        '<li><b>配置参数</b>：左侧「数据接入设置」填 GA4 属性 ID（纯数字）和 GSC 资源地址（如 <code>sc-domain:example.com</code>）。</li>' +
        '<li><b>服务账号</b>：Google Cloud 建项目 → 启用 Analytics Data API + Search Console API → 建服务账号并下载 JSON 密钥 → 放到项目 <code>credentials/service-account.json</code> → 在 GA4 和 GSC 里给该账号邮箱授权（Viewer）。</li>' +
        '<li><b>拉取数据</b>：双击项目根目录「拉取统计数据.bat」（或命令行 <code>python scripts/fetch_analytics.py</code>），每天自动拉取可配 Windows 计划任务。</li>' +
        '</ol>' +
        '<p class="hint">详细步骤写在 scripts/fetch_analytics.py 文件头部注释里。</p>';
      view.appendChild(tip);
      return;
    }

    function card(label, val, sub) {
      var c = el("div", "kpi-card");
      c.appendChild(el("span", "kpi-label", label));
      c.appendChild(el("b", "kpi-val", String(val)));
      if (sub) c.appendChild(el("span", "kpi-sub", sub));
      return c;
    }
    function table(headers, rows, highlightCol) {
      var wrap = el("div", "field-card");
      var t = document.createElement("table");
      t.className = "dash-table";
      var tr = document.createElement("tr");
      headers.forEach(function (h) { tr.appendChild(el("th", null, h)); });
      t.appendChild(tr);
      rows.slice(0, 20).forEach(function (r) {
        var tr2 = document.createElement("tr");
        r.forEach(function (cell, i) {
          var td = el("td", null, String(cell));
          if (i === highlightCol) td.className = "strong";
          tr2.appendChild(td);
        });
        t.appendChild(tr2);
      });
      wrap.appendChild(t);
      return wrap;
    }
    var num = function (n) { return Number(n || 0).toLocaleString("en-US"); };
    var grid = el("div", "kpi-grid");
    if (ga && ga.kpi) {
      grid.appendChild(card("浏览量 PV", num(ga.kpi.pageViews)));
      grid.appendChild(card("用户数", num(ga.kpi.users)));
      grid.appendChild(card("会话数", num(ga.kpi.sessions)));
      grid.appendChild(card("跳出率", (Number(ga.kpi.bounceRate) * 100).toFixed(1) + "%"));
      grid.appendChild(card("平均停留", Math.round(Number(ga.kpi.avgSessionDuration)) + " 秒"));
    }
    if (gsc) {
      grid.appendChild(card("有关键词点击的页面", num(gsc.pageCount || (gsc.pages || []).length)));
    }
    view.appendChild(grid);

    var col2 = el("div", "dash-cols");
    var colL = el("div");
    var colR = el("div");
    col2.appendChild(colL);
    col2.appendChild(colR);
    view.appendChild(col2);

    if (gsc && (gsc.keywords || []).length) {
      colL.appendChild(el("h3", "dash-h", "搜索关键词（Google 自然搜索）"));
      colL.appendChild(table(
        ["关键词", "点击", "展示", "CTR", "平均排名"],
        gsc.keywords.map(function (k) { return [k.keys[0], num(k.clicks), num(k.impressions), k.ctr + "%", k.position]; }),
        0
      ));
    }
    if (gsc && (gsc.pages || []).length) {
      colL.appendChild(el("h3", "dash-h", "搜索表现页面（收录 + 排名）"));
      colL.appendChild(table(
        ["页面", "点击", "展示", "平均排名"],
        gsc.pages.map(function (p) { return [p.keys[0], num(p.clicks), num(p.impressions), p.position]; }),
        0
      ));
    }
    if (ga && (ga.sources || []).length) {
      colR.appendChild(el("h3", "dash-h", "流量来源"));
      colR.appendChild(table(
        ["来源", "会话", "浏览量"],
        ga.sources.map(function (s) { return [s.source || "(direct)", num(s.sessions), num(s.pageViews)]; }),
        0
      ));
    }
    if (ga && (ga.pages || []).length) {
      colR.appendChild(el("h3", "dash-h", "热门页面"));
      colR.appendChild(table(
        ["页面", "浏览量"],
        ga.pages.map(function (p) { return [p.path, num(p.pageViews)]; }),
        1
      ));
    }
    if (ga && (ga.daily || []).length) {
      view.appendChild(el("h3", "dash-h", "每日浏览量趋势（近 " + ga.range.days + " 天）"));
      var spark = el("div", "spark");
      var max = Math.max.apply(null, ga.daily.map(function (d) { return d.pageViews || 0; })) || 1;
      ga.daily.forEach(function (d) {
        var bar = el("div", "spark-bar");
        var fill = el("div", "spark-fill");
        fill.style.height = Math.max(2, Math.round((d.pageViews / max) * 100)) + "%";
        fill.title = d.date + " · " + d.pageViews + " PV";
        bar.appendChild(fill);
        spark.appendChild(bar);
      });
      view.appendChild(spark);
    }
  }

  async function renderEditor(collName, fileName, isNew, view) {
    if (!(await ensureAuth())) return;
    var coll = collByName(collName);
    if (!coll) { view.innerHTML = '<div class="empty-tip">集合不存在</div>'; return; }
    markActive(collName);
    view.className = "";
    view.innerHTML = "";
    view.appendChild(el("div", "empty-tip", "加载中…"));

    var isFileColl = !!coll.file;
    var isMdFile = isFileColl && (/\.md$/i.test(coll.file) || coll.format === "yaml-frontmatter");
    var data, body = "", relPath, fmKeysOrder = null;
    try {
      if (isFileColl) {
        relPath = coll.file;
        var fileRaw = await readText(coll.file);
        if (isMdFile) {
          var fmParsed = splitFM(fileRaw);
          data = fmParsed.fm;
          body = fmParsed.body;
        } else {
          data = JSON.parse(fileRaw);
        }
      } else if (isNew) {
        relPath = "";
        data = {};
        (coll.fields || []).forEach(function (f) { if (f.default !== undefined) data[f.name] = typeof f.default === "object" ? JSON.parse(JSON.stringify(f.default)) : f.default; });
        if (!data.date) data.date = new Date().toISOString().slice(0, 10);
      } else {
        relPath = coll.folder + "/" + fileName;
        var parsed = splitFM(await readText(relPath));
        data = parsed.fm;
        body = parsed.body;
      }
    } catch (e) {
      view.innerHTML = "";
      view.appendChild(el("div", "empty-tip", "读取失败：" + e.message));
      return;
    }

    view.innerHTML = "";

    /* 头部 */
    var head = el("div", "edit-head");
    var title = isNew ? "新建 · " + coll.label : entryTitle({ fm: data, name: fileName }, coll);
    head.appendChild(el("h2", null, title));
    head.appendChild(el("span", "path", isFileColl ? coll.file : relPath || "（新文件）"));
    head.appendChild(el("span", "sp"));
    if (!isFileColl && !isNew) {
      var pv = el("a", "btn ghost", "新窗口预览");
      pv.href = previewUrlOf(coll, fileName.replace(/\.md$/i, ""));
      pv.target = "_blank";
      head.appendChild(pv);
    }
    view.appendChild(head);

    var actions = el("div", "edit-actions");
    var saveBtn = el("button", "btn primary", "💾 保存");
    saveBtn.type = "button";
    actions.appendChild(saveBtn);
    var backBtn = el("button", "btn", "返回列表");
    backBtn.type = "button";
    backBtn.addEventListener("click", function () { nav("#/c/" + collName); });
    actions.appendChild(backBtn);
    view.appendChild(actions);

    /* 分屏布局：左表单 + 右实时预览 */
    var grid = el("div", "edit-grid");
    var formCol = el("div", "form-col");
    grid.appendChild(formCol);
    view.appendChild(grid);

    var curPreviewUrl = null;
    var curIframe = null;
    var iframeBase = null;
    if (isNew) {
      var tip = el("div", "prev-tip");
      tip.innerHTML = "📌 新条目保存后会自动生成页面，届时右侧出现实时预览。<br>当前可先编辑左侧表单，编辑完成点「保存」。";
      grid.appendChild(tip);
    } else {
      var filePreviewMap = { pages_home: "/", pages_about: "/about/", pages_contact: "/contact/", pages_support: "/support/", pages_applications: "/applications/" };
      curPreviewUrl = isFileColl ? (filePreviewMap[collName] || "/") : previewUrlOf(coll, fileName.replace(/\.md$/i, ""));
      var prevCol = el("div", "prev-col");
      var prevBar = el("div", "prev-bar");
      prevBar.appendChild(el("b", null, "实时预览"));
      prevBar.appendChild(el("span", "prev-url", curPreviewUrl));
      var liveState = el("span", "prev-live", "");
      prevBar.appendChild(liveState);
      var refBtn = el("button", "btn small", "刷新");
      refBtn.type = "button";
      prevBar.appendChild(refBtn);
      var openLink = el("a", "btn small", "新窗口");
      openLink.href = curPreviewUrl;
      openLink.target = "_blank";
      prevBar.appendChild(openLink);
      var hideBtn = el("button", "btn small", "收起");
      hideBtn.type = "button";
      prevBar.appendChild(hideBtn);
      prevCol.appendChild(prevBar);
      curIframe = document.createElement("iframe");
      curIframe.className = "prev-frame";
      // preview=1：强制前台以"访客视角"加载（不进入可视化编辑模式）
      iframeBase = curPreviewUrl + (curPreviewUrl.indexOf("?") >= 0 ? "&" : "?") + "preview=1";
      curIframe.src = iframeBase;
      prevCol.appendChild(curIframe);
      refBtn.addEventListener("click", refreshPreview);
      hideBtn.addEventListener("click", function () {
        prevCol.classList.add("hide");
      });
      grid.appendChild(prevCol);
    }

    function refreshPreview() {
      if (!curIframe || !iframeBase) return;
      curIframe.src = iframeBase + "&_p=" + Date.now();
    }

    /* 实时预览：输入停顿后自动保存草稿，Hugo 秒级重建，预览自动刷新 */
    var liveTimer = null;
    function setLiveState(txt, cls) {
      if (liveState) { liveState.textContent = txt; liveState.className = "prev-live" + (cls ? " " + cls : ""); }
    }
    function scheduleLiveSave() {
      if (!curIframe) return;              // 新建条目暂无预览，仍走手动保存
      if (!root) { setLiveState("未授权 · 手动保存生效", "warn"); return; }
      clearTimeout(liveTimer);
      setLiveState("● 同步中…", "busy");
      liveTimer = setTimeout(function () { save(true); }, 700);
    }

    /* 新建：文件名 */
    var slugInput = null;
    if (isNew && !isFileColl) {
      var card0 = el("div", "field-card");
      var f0 = el("div", "field");
      f0.appendChild(el("label", null, "文件名（URL slug，仅小写字母/数字/连字符）"));
      slugInput = document.createElement("input");
      slugInput.type = "text";
      slugInput.placeholder = "例如: my-new-product";
      slugInput.value = slugify(data.title || "");
      f0.appendChild(slugInput);
      card0.appendChild(f0);
      formCol.appendChild(card0);
    }

    /* 字段表单（超过 8 个字段自动分组折叠） */
    buildGroupedFields(coll, coll.fields || [], data, formCol, scheduleLiveSave);

    /* 正文（markdown body）：文件夹集合或 Markdown 单文件集合 */
    var bodyCard = null;
    if (!isFileColl || isMdFile) {
      bodyCard = el("div", "field-card");
      var bf = el("div", "field");
      bf.appendChild(el("label", null, "正文（Markdown）"));
      var bta = document.createElement("textarea");
      bta.className = "code";
      bta.rows = 16;
      bta.value = body;
      bta.addEventListener("input", function () { body = bta.value; scheduleLiveSave(); });
      bf.appendChild(bta);
      bodyCard.appendChild(bf);
      formCol.appendChild(bodyCard);
    }

    /* 保存（silent=true 时由实时预览自动调用，不弹提示） */
    async function save(silent) {
      if (!(await ensureAuth())) return;
      if (isNew && !isFileColl) {
        var slug = slugInput.value.trim();
        if (!/^[a-z0-9-]+$/.test(slug)) { toast("文件名只能含小写字母、数字和连字符", true); return; }
        relPath = coll.folder + "/" + slug + ".md";
        try { await getFileHandle(relPath); toast("同名文件已存在，请换一个文件名", true); return; }
        catch (e) { /* 不存在，继续 */ }
      }
      // hidden 默认兜底（保持 config 的内容门控策略）
      (coll.fields || []).forEach(function (f) { if (f.widget === "hidden") applyDefault(f, data); });
      // 自动 touch 已存在的时间戳键
      ["lastmod", "updatedAt"].forEach(function (k) {
        if (data[k] !== undefined) data[k] = new Date().toISOString();
      });
      try {
        if (isMdFile) {
          await writeText(coll.file, joinFM(data, body));
        } else if (isFileColl) {
          await writeText(coll.file, JSON.stringify(data, null, 2) + "\n");
        } else {
          await writeText(relPath, joinFM(data, body));
        }
        delete entriesCache[collName];
        if (silent) {
          var t = new Date();
          setLiveState("✓ 已同步 " + String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0") + ":" + String(t.getSeconds()).padStart(2, "0"), "ok");
        } else {
          toast("已保存：" + relPath + "，正在刷新预览…");
        }
        // Hugo watch 重建通常在 1 秒内完成，分两次刷新保证拿到新内容
        if (!isNew || isFileColl) {
          setTimeout(refreshPreview, 900);
          setTimeout(refreshPreview, 2600);
        } else {
          nav("#/e/" + collName + "/" + encodeURIComponent(relPath.split("/").pop()));
        }
      } catch (e) {
        toast("保存失败：" + e.message, true);
      }
    }
    saveBtn.addEventListener("click", function () { save(false); });
    document.addEventListener("keydown", function keySave(ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "s") {
        ev.preventDefault();
        if (document.body.contains(saveBtn)) save();
        else document.removeEventListener("keydown", keySave);
      }
    });
  }

  /* ================= 启动 ================= */

  async function afterAuth() {
    // 刷新集合计数
    folderColls().forEach(async function (c) {
      try {
        var entries = await loadEntries(c.name);
        var cnt = $("cnt-" + c.name);
        if (cnt) cnt.textContent = entries.length;
      } catch (e) {}
    });
    if (location.hash && location.hash !== "#/") route();
  }

  async function boot() {
    // 读取 config.yml（与 Sveltia 同一份字段契约）
    try {
      var res = await fetch("/admin/config-admin.yml");
      var text = await res.text();
      cfg = jsyaml.load(text, { schema: jsyaml.JSON_SCHEMA });
    } catch (e) {
      $("view").innerHTML = '<div class="empty-tip">config.yml 加载失败：' + esc(e.message) + "</div>";
      return;
    }
    if (!cfg || !cfg.collections) {
      $("view").innerHTML = '<div class="empty-tip">config.yml 格式异常</div>';
      return;
    }
    renderNav();
    $("authBtn").addEventListener("click", authorize);
    await tryRestore();
    if (location.hash && location.hash !== "#/" && root) route();
  }

  boot();
})();
