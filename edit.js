/* ============================================================
   edit.js — 内容编辑器（纯离线）
   读三个数据文件，编辑后写回。写回用 File System Access API，
   在 Chrome/Edge 里会弹出「保存到哪个文件」，直接选中项目里的
   那个 js 覆盖即可；不支持的浏览器退回下载。
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var DEFAULT_TONE = ["#1b1b20", "#0d0d0f"];

  /* 三个数据集的配置：字段、文件名、序列化方式 */
  var SETS = {
    collector: {
      file: "collector.js",
      global: "COLLECTOR",
      header: "/* 收藏栏目数据：值得看的工具与开源项目，供 js/collector.js 渲染 */",
      key: "slug",
      titleOf: function (p) { return p.title || "(未命名)"; },
      metaOf: function (p) { return (p.slug || "—") + " · " + (p.date || ""); },
      blank: function () {
        return {
          slug: "",
          img: "",
          stack: "",
          title: "",
          tag: "",
          date: today(),
          minutes: 5,
          tone: DEFAULT_TONE.slice(),
          excerpt: "",
          body: "\n      <p></p>\n\n      <h3>里面有什么</h3>\n      <ul>\n        <li><strong></strong></li>\n      </ul>\n\n      <div class=\"links\">\n        <a href=\"\" target=\"_blank\" rel=\"noopener\"></a>\n      </div>\n    "
        };
      }
    },
    projects: {
      file: "projects.js",
      global: "PROJECTS",
      header: "/* 自有项目数据：供 js/projects.js 渲染\n   platform: 自由填写（android / desktop / web / cli …），按值自动分组\n   stack:    技术栈标签数组\n   links:    [{ text, href }] */",
      key: "slug",
      titleOf: function (p) { return p.title || "(未命名)"; },
      metaOf: function (p) { return (p.slug || "—") + " · " + (p.platform || "未分类"); },
      blank: function () {
        return {
          slug: "",
          platform: "",
          title: "",
          year: String(new Date().getFullYear()),
          summary: "",
          why: "",
          stack: [],
          links: []
        };
      }
    },
    blog: {
      file: "blog.js",
      global: "BLOG",
      header: "/* 笔记数据：供 js/blog.js 渲染\n   字段比收藏简单：slug / title / date / tag / excerpt / body */",
      key: "slug",
      titleOf: function (p) { return p.title || "(未命名)"; },
      metaOf: function (p) { return (p.slug || "—") + " · " + (p.date || ""); },
      blank: function () {
        return {
          slug: "",
          title: "",
          date: today(),
          tag: "随笔",
          minutes: 3,
          excerpt: "",
          body: "\n      <p></p>\n\n      <h3></h3>\n      <p></p>\n    "
        };
      }
    }
  };

  var state = {
    set: "collector",
    items: {},
    index: -1,
    dirty: false,
    lastSave: "",
    filter: ""
  };

  var nodes = {
    list: $("list"),
    count: $("count"),
    search: $("search"),
    status: $("status"),
    form: $("form"),
    formTitle: $("formTitle"),
    preview: $("preview"),
    toast: $("toast"),
    thumb: $("f-thumb"),
    tabs: $("tabs")
  };

  var syncing = false;
  var toastTimer = 0;

  /* ---------------- 小工具 ---------------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function clock() {
    var d = new Date();
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function isHex(v) { return /^#[0-9a-f]{6}$/i.test(String(v || "")); }

  function toast(msg, kind) {
    nodes.toast.textContent = msg;
    nodes.toast.className = "toast is-on" + (kind ? " is-" + kind : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      nodes.toast.className = "toast";
    }, kind === "err" ? 5200 : 3000);
  }

  function cur() { return SETS[state.set]; }
  function list() { return state.items[state.set]; }
  function item() { return list()[state.index] || null; }

  function uniqueSlug(base) {
    var slug = base;
    var n = 2;
    while (list().some(function (p) { return p.slug === slug; })) {
      slug = base + "-" + n++;
    }
    return slug;
  }

  /* ---------------- 序列化 ---------------- */

  function str(v) { return JSON.stringify(String(v == null ? "" : v)); }

  function emitBody(body) {
    var text = String(body == null ? "" : body);
    if (text.indexOf("`") !== -1 || text.indexOf("${") !== -1) return str(text);
    return "`" + text + "`";
  }

  function serializeCollector(items) {
    var out = [cur().header, "window.COLLECTOR = ["];
    items.forEach(function (p, i) {
      var tone = Array.isArray(p.tone) ? p.tone : DEFAULT_TONE;
      out.push("  {");
      out.push("    slug: " + str(p.slug) + ",");
      out.push("    img: " + str(p.img) + ",");
      out.push("    stack: " + str(p.stack) + ",");
      out.push("    title: " + str(p.title) + ",");
      out.push("    tag: " + str(p.tag) + ",");
      out.push("    date: " + str(p.date) + ",");
      out.push("    minutes: " + (Number(p.minutes) || 0) + ",");
      out.push("    tone: [" + str(tone[0] || DEFAULT_TONE[0]) + ", " + str(tone[1] || DEFAULT_TONE[1]) + "],");
      out.push("    excerpt: " + str(p.excerpt) + ",");
      out.push("    body: " + emitBody(p.body));
      out.push("  }" + (i < items.length - 1 ? "," : ""));
    });
    out.push("];");
    out.push("");
    return out.join("\n");
  }

  function serializeProjects(items) {
    var out = ["window.PROJECTS = ["];
    items.forEach(function (p, i) {
      var stack = Array.isArray(p.stack) ? p.stack : [];
      var links = Array.isArray(p.links) ? p.links : [];
      out.push("  {");
      out.push("    slug: " + str(p.slug) + ",");
      out.push("    platform: " + str(p.platform) + ",");
      out.push("    title: " + str(p.title) + ",");
      out.push("    year: " + str(p.year) + ",");
      out.push("    summary: " + str(p.summary) + ",");
      out.push("    why: " + str(p.why) + ",");
      if (stack.length) {
        out.push("    stack: [");
        stack.forEach(function (s, j) {
          out.push("      " + str(s) + (j < stack.length - 1 ? "," : ""));
        });
        out.push("    ],");
      } else {
        out.push("    stack: [],");
      }
      if (links.length) {
        out.push("    links: [");
        links.forEach(function (l, j) {
          out.push("      { text: " + str(l.text) + ", href: " + str(l.href) + " }" + (j < links.length - 1 ? "," : ""));
        });
        out.push("    ]");
      } else {
        out.push("    links: []");
      }
      out.push("  }" + (i < items.length - 1 ? "," : ""));
    });
    out.push("];");
    out.push("");
    return cur().header + "\n" + out.join("\n");
  }

  function serializeBlog(items) {
    var out = [cur().header, "window.BLOG = ["];
    items.forEach(function (p, i) {
      out.push("  {");
      out.push("    slug: " + str(p.slug) + ",");
      out.push("    title: " + str(p.title) + ",");
      out.push("    date: " + str(p.date) + ",");
      out.push("    tag: " + str(p.tag) + ",");
      out.push("    minutes: " + (Number(p.minutes) || 0) + ",");
      out.push("    excerpt: " + str(p.excerpt) + ",");
      out.push("    body: " + emitBody(p.body));
      out.push("  }" + (i < items.length - 1 ? "," : ""));
    });
    out.push("];");
    out.push("");
    return out.join("\n");
  }

  function serialize() {
    if (state.set === "collector") return serializeCollector(list());
    if (state.set === "projects") return serializeProjects(list());
    return serializeBlog(list());
  }

  /* ---------------- 状态显示 ---------------- */

  function updateStatus() {
    var parts = [];
    parts.push(state.lastSave ? "已保存 " + state.lastSave : "离线模式");
    if (state.dirty) parts.push("有未保存修改");
    nodes.status.textContent = parts.join(" · ");
    nodes.status.className = "conn" + (state.dirty ? " is-dirty" : "");
  }

  function markDirty() {
    state.dirty = true;
    updateStatus();
  }

  /* ---------------- 列表 ---------------- */

  function renderList() {
    var q = state.filter.trim().toLowerCase();
    var items = list();
    var cfg = cur();
    var html = "";

    items.forEach(function (p, i) {
      if (q) {
        var hay = (cfg.titleOf(p) + " " + (p.slug || "")).toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      html +=
        '<li class="item' + (i === state.index ? " is-active" : "") + '" data-i="' + i + '">' +
          '<button type="button" class="item-main">' +
            '<span class="item-title">' + esc(cfg.titleOf(p)) + "</span>" +
            '<span class="item-meta">' + esc(cfg.metaOf(p)) + "</span>" +
          "</button>" +
          '<span class="item-ops">' +
            '<button type="button" data-op="up" aria-label="上移" title="上移">▲</button>' +
            '<button type="button" data-op="down" aria-label="下移" title="下移">▼</button>' +
          "</span>" +
        "</li>";
    });

    nodes.list.innerHTML = html || '<li class="item-empty">没有匹配的条目</li>';
    nodes.count.textContent = String(items.length);
  }

  /* ---------------- 表单 ---------------- */

  /**
   * 按当前数据集显隐字段。
   * 元素可以同时带 .only-collector 和 .only-blog，表示两者都显示。
   */
  function showOnly(setName) {
    ["collector", "projects", "blog"].forEach(function (k) {
      Array.prototype.forEach.call(document.querySelectorAll(".only-" + k), function (el) {
        /* 该元素带了几个 only- 类，只要其中之一匹配当前数据集就显示 */
        var classes = (el.className || "").split(/\s+/).filter(function (c) {
          return c.indexOf("only-") === 0;
        });
        var show = classes.some(function (c) { return c === "only-" + setName; });
        el.style.display = show ? "" : "none";
      });
    });
  }

  function updateThumb() {
    var p = item();
    var src = p && p.img ? p.img : "";
    if (!src) {
      nodes.thumb.classList.remove("is-on");
      nodes.thumb.removeAttribute("src");
      return;
    }
    nodes.thumb.onerror = function () { nodes.thumb.classList.remove("is-on"); };
    nodes.thumb.onload = function () { nodes.thumb.classList.add("is-on"); };
    nodes.thumb.src = src;
  }

  function updateSwatches() {
    var p = item();
    var tone = p && Array.isArray(p.tone) ? p.tone : DEFAULT_TONE;
    $("f-tone1s").style.background = tone[0] || DEFAULT_TONE[0];
    $("f-tone2s").style.background = tone[1] || DEFAULT_TONE[1];
  }

  function renderForm() {
    var p = item();
    syncing = true;
    showOnly(state.set);

    var simple = ["f-title", "f-slug", "f-tag", "f-stack", "f-date", "f-minutes",
                  "f-img", "f-excerpt", "f-body", "f-bdate", "f-btag", "f-bminutes",
                  "f-year", "f-stacklist", "f-why", "f-links", "f-platform"];

    if (!p) {
      simple.forEach(function (id) { var el = $(id); if (el) el.value = ""; });
      nodes.formTitle.textContent = "没有条目";
      nodes.thumb.classList.remove("is-on");
      nodes.thumb.removeAttribute("src");
      syncing = false;
      return;
    }

    $("f-title").value = p.title || "";
    $("f-slug").value = p.slug || "";
    $("f-body").value = p.body || "";
    $("f-excerpt").value = p.excerpt || "";

    if (state.set === "collector") {
      $("f-tag").value = p.tag || "";
      $("f-stack").value = p.stack || "";
      $("f-date").value = p.date || today();
      $("f-minutes").value = p.minutes || 5;
      var tone = Array.isArray(p.tone) ? p.tone : DEFAULT_TONE;
      $("f-tone1").value = tone[0] || DEFAULT_TONE[0];
      $("f-tone1p").value = isHex(tone[0]) ? tone[0] : DEFAULT_TONE[0];
      $("f-tone2").value = tone[1] || DEFAULT_TONE[1];
      $("f-tone2p").value = isHex(tone[1]) ? tone[1] : DEFAULT_TONE[1];
      $("f-img").value = p.img || "";
    } else if (state.set === "blog") {
      $("f-bdate").value = p.date || today();
      $("f-btag").value = p.tag || "";
      $("f-bminutes").value = p.minutes || 3;
    } else {
      $("f-platform").value = p.platform || "";
      $("f-year").value = p.year || "";
      $("f-stacklist").value = Array.isArray(p.stack) ? p.stack.join(", ") : "";
      $("f-why").value = p.why || "";
      $("f-links").value = Array.isArray(p.links)
        ? p.links.map(function (l) { return l.text + " | " + l.href; }).join("\n")
        : "";
      $("excerptLabel").textContent = "摘要 summary";
    }

    if (state.set !== "projects") $("excerptLabel").textContent = "摘要 excerpt";

    nodes.formTitle.textContent = p.title || "未命名条目";
    updateThumb();
    updateSwatches();
    syncing = false;
  }

  function syncFromForm() {
    var p = item();
    if (!p) return;

    p.title = $("f-title").value.trim();
    p.slug = $("f-slug").value.trim();
    p.body = $("f-body").value;
    p.excerpt = $("f-excerpt").value;

    if (state.set === "collector") {
      p.tag = $("f-tag").value.trim();
      p.stack = $("f-stack").value.trim();
      p.date = $("f-date").value || p.date;
      p.minutes = Math.max(1, Math.round(Number($("f-minutes").value) || 1));
      var t1 = $("f-tone1").value.trim();
      var t2 = $("f-tone2").value.trim();
      var tone = Array.isArray(p.tone) ? p.tone : DEFAULT_TONE.slice();
      p.tone = [isHex(t1) ? t1.toLowerCase() : tone[0], isHex(t2) ? t2.toLowerCase() : tone[1]];
      $("f-tone1p").value = p.tone[0];
      $("f-tone2p").value = p.tone[1];
      p.img = $("f-img").value.trim();
    } else if (state.set === "blog") {
      p.date = $("f-bdate").value || p.date;
      p.tag = $("f-btag").value.trim();
      p.minutes = Math.max(1, Math.round(Number($("f-bminutes").value) || 1));
    } else {
      p.platform = $("f-platform").value.trim().toLowerCase();
      p.year = $("f-year").value.trim();
      p.summary = $("f-excerpt").value;
      p.why = $("f-why").value;
      p.stack = $("f-stacklist").value
        .split(",")
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
      p.links = $("f-links").value
        .split("\n")
        .map(function (line) { return line.trim(); })
        .filter(Boolean)
        .map(function (line) {
          var parts = line.split("|");
          return {
            text: (parts[0] || "").trim(),
            href: (parts[1] || "").trim()
          };
        })
        .filter(function (l) { return l.text || l.href; });
    }

    nodes.formTitle.textContent = p.title || "未命名条目";
    updateThumb();
    updateSwatches();
    renderList();
    renderPreview();
    markDirty();
  }

  /* ---------------- 预览 ---------------- */

  function renderPreview() {
    var p = item();
    if (!p) {
      nodes.preview.innerHTML = '<p class="ph">选中左边一条开始编辑</p>';
      return;
    }

    var esc2 = esc;

    if (state.set === "collector") {
      nodes.preview.innerHTML =
        '<div class="pv-meta">' +
          '<span class="pv-tag">' + esc2(p.tag || "未分类") + "</span>" +
          "<span>" + esc2(p.date || "") + "</span>" +
          "<span>" + (Number(p.minutes) || 0) + " min read</span>" +
        "</div>" +
        '<h2 class="pv-title">' + esc2(p.title || "(未命名)") + "</h2>" +
        '<p class="pv-lead">' + esc2(p.excerpt || "") + "</p>" +
        (p.img ? '<figure class="pv-shot"><img src="' + esc2(p.img) + '" alt=""></figure>' : "") +
        '<div class="pv-prose">' + (p.body || "") + "</div>";

      var shot = nodes.preview.querySelector(".pv-shot img");
      if (shot) shot.onerror = function () { shot.parentNode.classList.add("is-bad"); };
      return;
    }

    if (state.set === "blog") {
      nodes.preview.innerHTML =
        '<div class="pv-meta">' +
          '<span class="pv-tag">' + esc2(p.tag || "") + "</span>" +
          "<span>" + esc2(p.date || "") + "</span>" +
          "<span>" + (Number(p.minutes) || 0) + " min read</span>" +
        "</div>" +
        '<h2 class="pv-title">' + esc2(p.title || "(未命名)") + "</h2>" +
        (p.excerpt ? '<p class="pv-lead">' + esc2(p.excerpt) + "</p>" : "") +
        '<div class="pv-prose">' + (p.body || "") + "</div>";
      return;
    }

    var stack = (p.stack || []).map(function (s) {
      return "<li>" + esc2(s) + "</li>";
    }).join("");

    var links = (p.links || []).map(function (l) {
      return '<a href="' + esc2(l.href) + '" target="_blank" rel="noopener">' + esc2(l.text) + "</a>";
    }).join("");

    nodes.preview.innerHTML =
      '<div class="pv-meta">' +
        '<span class="pv-tag">' + esc2(p.platform || "未分类") + "</span>" +
        "<span>" + esc2(p.year || "") + "</span>" +
      "</div>" +
      '<h2 class="pv-title">' + esc2(p.title || "(未命名)") + "</h2>" +
      '<p class="pv-lead">' + esc2(p.summary || "") + "</p>" +
      (p.why ? '<blockquote class="pv-why"><p>' + esc2(p.why) + "</p></blockquote>" : "") +
      (stack ? '<ul class="proj-stack">' + stack + "</ul>" : "") +
      (links ? '<div class="links">' + links + "</div>" : "");
  }

  /* ---------------- 选择 / 增删 ---------------- */

  function select(i) {
    state.index = i >= 0 && i < list().length ? i : -1;
    renderForm();
    renderList();
    renderPreview();
  }

  function switchSet(name) {
    state.set = name;
    state.filter = "";
    nodes.search.value = "";
    state.index = list().length ? 0 : -1;

    Array.prototype.forEach.call(nodes.tabs.querySelectorAll(".tab"), function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-set") === name);
    });

    renderForm();
    renderList();
    renderPreview();
    updateStatus();
  }

  function addItem() {
    var p = cur().blank();
    list().unshift(p);
    select(0);
    markDirty();
    $("f-title").focus();
    toast("新建了一条，填好标题和 slug 再保存");
  }

  function duplicate() {
    var p = item();
    if (!p) return;
    var copy = JSON.parse(JSON.stringify(p));
    copy.slug = uniqueSlug((p.slug || "copy") + "-copy");
    copy.title = (p.title || "未命名") + "（副本）";
    list().splice(state.index + 1, 0, copy);
    select(state.index + 1);
    markDirty();
  }

  function removeItem() {
    var p = item();
    if (!p) return;
    if (!confirm("删除《" + (p.title || p.slug || "未命名") + "》？\n保存后才会真正从这个文件里移除。")) return;
    list().splice(state.index, 1);
    select(Math.min(state.index, list().length - 1));
    markDirty();
    toast("已删除，记得保存");
  }

  function move(i, dir) {
    var j = i + dir;
    if (j < 0 || j >= list().length) return;
    var tmp = list()[i];
    list()[i] = list()[j];
    list()[j] = tmp;
    state.index = j;
    renderList();
    markDirty();
  }

  /* ---------------- 校验 ---------------- */

  function validate() {
    var errs = [];
    var seen = {};
    var cfg = cur();
    list().forEach(function (p, i) {
      var no = "第 " + (i + 1) + " 条";
      if (!String(p.title || "").trim()) errs.push(no + "缺少标题");
      if (!p.slug) errs.push(no + "缺少 slug");
      else if (!/^[a-z0-9][a-z0-9-]*$/i.test(p.slug)) errs.push(no + "的 slug 只能用字母、数字、连字符：" + p.slug);
      else if (seen[p.slug]) errs.push("slug 重复：" + p.slug);
      seen[p.slug] = true;
    });
    return errs;
  }

  /* ---------------- 保存 ---------------- */

  function downloadFallback(source, filename) {
    var blob = new Blob([source], { type: "text/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast("已下载 " + filename + "，放回项目目录覆盖即可");
  }

  function save() {
    var errs = validate();
    if (errs.length) {
      toast(errs[0], "err");
      return;
    }

    var source = serialize();
    var filename = cur().file;

    state.dirty = false;
    state.lastSave = clock();
    updateStatus();

    /* 支持 File System Access API 就直接选文件覆盖 */
    if (window.showSaveFilePicker) {
      window
        .showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: "JavaScript 数据文件", accept: { "text/javascript": [".js"] } }]
        })
        .then(function (handle) {
          return handle.createWritable().then(function (w) {
            return w.write(source).then(function () { return w.close(); });
          });
        })
        .then(function () {
          toast("已写入 " + filename + " · " + state.lastSave);
        })
        .catch(function (e) {
          if (e && e.name === "AbortError") {
            state.dirty = true;
            updateStatus();
            toast("取消了保存", "err");
            return;
          }
          downloadFallback(source, filename);
        });
      return;
    }

    downloadFallback(source, filename);
  }

  /* ---------------- 正文片段 ---------------- */

  var SNIPPETS = {
    p: "<p></p>",
    h3: "<h3></h3>",
    li: "<ul>\n  <li><strong></strong></li>\n  <li></li>\n</ul>",
    quote: "<blockquote><p></p></blockquote>",
    links: '<div class="links">\n  <a href="" target="_blank" rel="noopener"></a>\n</div>',
    pre: "<pre><code></code></pre>",
    code: "<code></code>",
    strong: "<strong></strong>"
  };

  var WRAP = {
    p: "<p>%s</p>",
    h3: "<h3>%s</h3>",
    quote: "<blockquote><p>%s</p></blockquote>",
    pre: "<pre><code>%s</code></pre>",
    code: "<code>%s</code>",
    strong: "<strong>%s</strong>"
  };

  function insertSnippet(key) {
    var ta = $("f-body");
    if (!ta) return;
    var text = SNIPPETS[key];
    if (!text) return;

    var s = ta.selectionStart;
    var e = ta.selectionEnd;
    var selected = ta.value.slice(s, e);
    var block = text;

    if (selected) {
      if (WRAP[key]) {
        block = WRAP[key].replace("%s", selected);
      } else if (key === "li") {
        var items = selected.split(/\r?\n/).map(function (t) { return t.trim(); }).filter(Boolean);
        block = "<ul>\n" + items.map(function (t) { return "  <li>" + t + "</li>"; }).join("\n") + "\n</ul>";
      } else if (key === "links") {
        block = '<div class="links">\n  <a href="" target="_blank" rel="noopener">' + selected.trim() + "</a>\n</div>";
      }
    }

    ta.value = ta.value.slice(0, s) + block + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + block.length;
    ta.focus();
    syncFromForm();
  }

  /* ---------------- 事件 ---------------- */

  function bind() {
    $("btnNew").addEventListener("click", addItem);
    $("btnDup").addEventListener("click", duplicate);
    $("btnDel").addEventListener("click", removeItem);
    $("btnSave").addEventListener("click", save);

    nodes.tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".tab");
      if (!b) return;
      if (b.getAttribute("data-set") === state.set) return;
      if (state.dirty && !confirm("当前栏目有未保存的修改，切换会保留但不会写入文件。继续？")) return;
      switchSet(b.getAttribute("data-set"));
    });

    nodes.search.addEventListener("input", function () {
      state.filter = nodes.search.value;
      renderList();
    });

    nodes.form.addEventListener("input", function () {
      if (syncing) return;
      syncFromForm();
    });

    nodes.form.addEventListener("submit", function (e) { e.preventDefault(); });

    [["f-tone1p", "f-tone1"], ["f-tone2p", "f-tone2"]].forEach(function (pair) {
      $(pair[0]).addEventListener("input", function () {
        $(pair[1]).value = $(pair[0]).value;
      });
    });

    nodes.list.addEventListener("click", function (e) {
      var li = e.target.closest("li[data-i]");
      if (!li) return;
      var i = Number(li.getAttribute("data-i"));
      var op = e.target.closest("button[data-op]");
      if (op) {
        move(i, op.getAttribute("data-op") === "up" ? -1 : 1);
        return;
      }
      if (e.target.closest(".item-main")) select(i);
    });

    $("snips").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-snip]");
      if (b) insertSnippet(b.getAttribute("data-snip"));
    });

    var previewBtn = $("btnPreview");
    previewBtn.addEventListener("click", function () {
      var on = document.body.classList.toggle("show-preview");
      previewBtn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    $("btnClosePreview").addEventListener("click", function () {
      document.body.classList.remove("show-preview");
      $("btnPreview").setAttribute("aria-pressed", "false");
    });

    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
      if (e.key === "Escape") document.body.classList.remove("show-preview");
    });

    window.addEventListener("beforeunload", function (e) {
      if (!state.dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });
  }

  /* ---------------- 启动 ---------------- */

  function init() {
    state.items.collector = (window.COLLECTOR || []).map(function (p) {
      return JSON.parse(JSON.stringify(p));
    });
    state.items.projects = (window.PROJECTS || []).map(function (p) {
      return JSON.parse(JSON.stringify(p));
    });
    state.items.blog = (window.BLOG || []).map(function (p) {
      return JSON.parse(JSON.stringify(p));
    });

    bind();
    switchSet("collector");
  }

  init();
})();
