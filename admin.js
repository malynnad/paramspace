/* ============================================================
   ParamSpace · 内容编辑器逻辑
   - 读取 window.POSTS（由 posts.js 提供）
   - 编辑后序列化回 posts.js 文本
   - 有本地服务（node serve.mjs）时直接写文件，否则下载文件
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var DEFAULT_TONE = ["#1b1b20", "#0d0d0f"];
  var HEADER = "/* 站点项目数据：纯静态内容，供 app.js 渲染 */";

  var state = {
    posts: [],
    index: -1,
    dirty: false,
    online: false,
    locked: false,
    authed: false,
    savedAt: "",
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
    thumb: $("f-thumb")
  };

  var FIELD_IDS = ["f-title", "f-slug", "f-tag", "f-stack", "f-date", "f-minutes", "f-tone1", "f-tone1p", "f-tone2", "f-tone2p", "f-img", "f-excerpt", "f-body"];

  var syncing = false;
  var toastTimer = 0;

  /* ---------------- 鉴权（编辑密码） ---------------- */

  var TOKEN_KEY = "ps_editor_token";

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  }
  function setToken(t) { try { sessionStorage.setItem(TOKEN_KEY, t); } catch (e) {} }
  function clearToken() { try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {} }

  function authHeaders() {
    var t = getToken();
    return t ? { "Authorization": "Bearer " + t } : {};
  }

  function showAuth(why) {
    var el = $("auth");
    if (!el) return;
    el.classList.add("is-on");
    var msg = $("authMsg");
    if (msg) msg.textContent = why || "请输入编辑密码";
    var input = $("authInput");
    if (input) { input.value = ""; setTimeout(function () { input.focus(); }, 60); }
  }
  function hideAuth() {
    var el = $("auth");
    if (el) el.classList.remove("is-on");
  }

  // 统一带鉴权的 fetch：401 自动清 token 并弹登录
  function authFetch(url, opts) {
    opts = opts || {};
    opts.headers = Object.assign({}, opts.headers || {}, authHeaders());
    return fetch(url, opts).then(function (res) {
      if (res.status === 401) {
        clearToken();
        state.online = true;
        state.authed = false;
        showAuth("密码错误或已失效，请重新输入");
        updateStatus();
        throw new Error("需要重新验证");
      }
      return res;
    });
  }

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
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }

  function isHex(v) { return /^#[0-9a-f]{6}$/i.test(String(v || "")); }

  function normalizeTone(tone) {
    var a = Array.isArray(tone) ? tone : [];
    return [isHex(a[0]) ? a[0] : DEFAULT_TONE[0], isHex(a[1]) ? a[1] : DEFAULT_TONE[1]];
  }

  function clone(p) {
    p = p || {};
    return {
      slug: String(p.slug || ""),
      img: String(p.img || ""),
      stack: String(p.stack || ""),
      title: String(p.title || ""),
      tag: String(p.tag || ""),
      date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : today(),
      minutes: Number(p.minutes) > 0 ? Math.round(Number(p.minutes)) : 5,
      tone: normalizeTone(p.tone),
      excerpt: String(p.excerpt || ""),
      body: typeof p.body === "string" ? p.body : "\n      <p></p>\n    "
    };
  }

  function blank() {
    return clone({
      slug: "",
      img: "",
      stack: "",
      title: "",
      tag: "",
      date: today(),
      minutes: 5,
      tone: DEFAULT_TONE,
      excerpt: "",
      body: "\n      <p></p>\n\n      <h3>里面有什么</h3>\n      <ul>\n        <li><strong></strong></li>\n      </ul>\n\n      <div class=\"links\">\n        <a href=\"\" target=\"_blank\" rel=\"noopener\"></a>\n      </div>\n    "
    });
  }

  function toast(msg, kind) {
    nodes.toast.textContent = msg;
    nodes.toast.className = "toast is-on" + (kind ? " is-" + kind : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      nodes.toast.className = "toast";
    }, kind === "err" ? 5200 : 2800);
  }

  /* ---------------- 序列化 ---------------- */

  function str(v) { return JSON.stringify(String(v == null ? "" : v)); }

  function emitBody(body) {
    var text = String(body == null ? "" : body);
    if (text.indexOf("`") !== -1 || text.indexOf("${") !== -1) return str(text);
    return "`" + text + "`";
  }

  function serialize(posts) {
    var out = [HEADER, "window.POSTS = ["];
    posts.forEach(function (p, i) {
      out.push("  {");
      out.push("    slug: " + str(p.slug) + ",");
      out.push("    img: " + str(p.img) + ",");
      out.push("    stack: " + str(p.stack) + ",");
      out.push("    title: " + str(p.title) + ",");
      out.push("    tag: " + str(p.tag) + ",");
      out.push("    date: " + str(p.date) + ",");
      out.push("    minutes: " + (Number(p.minutes) || 0) + ",");
      out.push("    tone: [" + str(p.tone[0]) + ", " + str(p.tone[1]) + "],");
      out.push("    excerpt: " + str(p.excerpt) + ",");
      out.push("    body: " + emitBody(p.body));
      out.push("  }" + (i < posts.length - 1 ? "," : ""));
    });
    out.push("];");
    out.push("");
    return out.join("\n");
  }

  /* ---------------- 状态显示 ---------------- */

  function updateStatus() {
    var parts = [];
    if (state.online) {
      if (state.locked && !state.authed) parts.push("服务已连接 · 需要验证");
      else parts.push("本地服务已连接");
    } else {
      parts.push("未连接本地服务 · 保存会下载文件");
    }
    if (state.dirty) parts.push("有未保存修改");
    else if (state.savedAt) parts.push("已保存 " + state.savedAt);
    nodes.status.textContent = parts.join(" · ");
    nodes.status.className = "conn" + (state.online ? " is-on" : "") + (state.dirty ? " is-dirty" : "");
    if (state.online && (!state.locked || state.authed)) hideAuth();
  }

  function markDirty() {
    state.dirty = true;
    updateStatus();
  }

  /* ---------------- 列表 ---------------- */

  function renderList() {
    var q = state.filter.trim().toLowerCase();
    var html = "";

    state.posts.forEach(function (p, i) {
      if (q) {
        var hay = (p.title + " " + p.slug + " " + p.tag + " " + p.stack).toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      html +=
        '<li class="item' + (i === state.index ? " is-active" : "") + '" data-i="' + i + '">' +
          '<button type="button" class="item-main">' +
            '<span class="item-title">' + esc(p.title || "(未命名)") + "</span>" +
            '<span class="item-meta">' + esc(p.slug || "—") + " · " + esc(p.date || "") + "</span>" +
          "</button>" +
          '<span class="item-ops">' +
            '<button type="button" data-op="up" aria-label="上移" title="上移">▲</button>' +
            '<button type="button" data-op="down" aria-label="下移" title="下移">▼</button>' +
          "</span>" +
        "</li>";
    });

    nodes.list.innerHTML = html || '<li class="item-empty">没有匹配的条目</li>';
    nodes.count.textContent = String(state.posts.length);
  }

  /* ---------------- 表单 ---------------- */

  function updateThumb() {    var p = state.posts[state.index];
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

  function setFieldsDisabled(flag) {
    FIELD_IDS.forEach(function (id) {
      var el = $(id);
      if (el) el.disabled = flag;
    });
    $("btnUpload").disabled = flag;
    $("btnDup").disabled = flag;
    $("btnDel").disabled = flag;
  }

  function updateSwatches() {
    var p = state.posts[state.index];
    var tone = p ? p.tone : DEFAULT_TONE;
    $("f-tone1s").style.background = tone[0];
    $("f-tone2s").style.background = tone[1];
  }

  function renderForm() {
    var p = state.posts[state.index];
    syncing = true;

    if (!p) {
      FIELD_IDS.forEach(function (id) { var el = $(id); if (el) el.value = ""; });
      $("f-minutes").value = "";
      $("f-tone1").value = DEFAULT_TONE[0];
      $("f-tone2").value = DEFAULT_TONE[1];
      $("f-tone1p").value = DEFAULT_TONE[0];
      $("f-tone2p").value = DEFAULT_TONE[1];
      nodes.formTitle.textContent = "没有条目";
      setFieldsDisabled(true);
      updateSwatches();
      nodes.thumb.classList.remove("is-on");
      nodes.thumb.removeAttribute("src");
      syncing = false;
      return;
    }

    setFieldsDisabled(false);
    $("f-title").value = p.title;
    $("f-slug").value = p.slug;
    $("f-tag").value = p.tag;
    $("f-stack").value = p.stack;
    $("f-date").value = p.date;
    $("f-minutes").value = p.minutes;
    $("f-tone1").value = p.tone[0];
    $("f-tone1p").value = p.tone[0];
    $("f-tone2").value = p.tone[1];
    $("f-tone2p").value = p.tone[1];
    $("f-img").value = p.img;
    $("f-excerpt").value = p.excerpt;
    $("f-body").value = p.body;
    nodes.formTitle.textContent = p.title || "未命名条目";
    updateThumb();
    updateSwatches();
    syncing = false;
  }

  function syncFromForm() {
    var p = state.posts[state.index];
    if (!p) return;

    p.title = $("f-title").value;
    p.slug = $("f-slug").value.trim();
    p.tag = $("f-tag").value;
    p.stack = $("f-stack").value;
    p.date = $("f-date").value || p.date;
    p.minutes = Math.max(1, Math.round(Number($("f-minutes").value) || 1));

    var t1 = $("f-tone1").value.trim();
    var t2 = $("f-tone2").value.trim();
    p.tone = [
      isHex(t1) ? t1.toLowerCase() : p.tone[0],
      isHex(t2) ? t2.toLowerCase() : p.tone[1]
    ];
    $("f-tone1p").value = p.tone[0];
    $("f-tone2p").value = p.tone[1];
    updateSwatches();

    p.img = $("f-img").value.trim();
    p.excerpt = $("f-excerpt").value;
    p.body = $("f-body").value;

    nodes.formTitle.textContent = p.title || "未命名条目";
    updateThumb();
    renderList();
    renderPreview();
    markDirty();
  }

  /* ---------------- 预览 ---------------- */

  function renderPreview() {
    var p = state.posts[state.index];
    if (!p) {
      nodes.preview.innerHTML = '<p class="ph">选中左边一条开始编辑</p>';
      return;
    }

    nodes.preview.innerHTML =
      '<div class="pv-meta">' +
        '<span class="pv-tag">' + esc(p.tag || "未分类") + "</span>" +
        "<span>" + esc(p.date) + "</span>" +
        "<span>" + (Number(p.minutes) || 0) + " min read</span>" +
      "</div>" +
      '<h2 class="pv-title">' + esc(p.title || "(未命名)") + "</h2>" +
      '<p class="pv-lead">' + esc(p.excerpt) + "</p>" +
      (p.img ? '<figure class="pv-shot"><img src="' + esc(p.img) + '" alt="" loading="lazy"></figure>' : "") +
      '<div class="pv-prose">' + (p.body || "") + "</div>";

    var shot = nodes.preview.querySelector(".pv-shot img");
    if (shot) shot.onerror = function () { shot.parentNode.classList.add("is-bad"); };
  }

  /* ---------------- 选择 / 增删 ---------------- */

  function select(i) {
    if (i < 0 || i >= state.posts.length) {
      state.index = -1;
    } else {
      state.index = i;
    }
    renderForm();
    renderList();
    renderPreview();
  }

  function addPost() {
    var p = blank();
    state.posts.unshift(p);
    select(0);
    markDirty();
    $("f-title").focus();
    toast("新建了一条，填好标题和 slug 再保存");
  }

  function duplicate() {
    var p = state.posts[state.index];
    if (!p) return;
    var copy = clone(p);
    copy.slug = uniqueSlug(p.slug ? p.slug + "-copy" : "post");
    copy.title = p.title ? p.title + "（副本）" : "未命名（副本）";
    state.posts.splice(state.index + 1, 0, copy);
    select(state.index + 1);
    markDirty();
  }

  function uniqueSlug(base) {
    var slug = base;
    var n = 2;
    while (state.posts.some(function (p) { return p.slug === slug; })) {
      slug = base + "-" + n++;
    }
    return slug;
  }

  function removePost() {
    var p = state.posts[state.index];
    if (!p) return;
    if (!confirm("删除《" + (p.title || p.slug || "未命名") + "》？\n保存后才会真正从 posts.js 移除。")) return;
    state.posts.splice(state.index, 1);
    select(Math.min(state.index, state.posts.length - 1));
    markDirty();
    toast("已删除，记得保存");
  }

  function move(i, dir) {
    var j = i + dir;
    if (j < 0 || j >= state.posts.length) return;
    var tmp = state.posts[i];
    state.posts[i] = state.posts[j];
    state.posts[j] = tmp;
    state.index = j;
    renderList();
    markDirty();
  }

  /* ---------------- 校验 / 保存 ---------------- */

  function validate() {
    var errs = [];
    var seen = {};
    state.posts.forEach(function (p, i) {
      var no = "第 " + (i + 1) + " 篇";
      if (!String(p.title).trim()) errs.push(no + "缺少标题");
      if (!p.slug) errs.push(no + "缺少 slug");
      else if (!/^[a-z0-9][a-z0-9-]*$/i.test(p.slug)) errs.push(no + "的 slug 只能用字母、数字、连字符：" + p.slug);
      else if (seen[p.slug]) errs.push("slug 重复：" + p.slug);
      seen[p.slug] = true;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) errs.push(no + "日期要写成 YYYY-MM-DD");
    });
    return errs;
  }

  function download(source) {
    var blob = new Blob([source], { type: "text/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "posts.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function save() {
    var errs = validate();
    if (errs.length) {
      toast(errs[0], "err");
      return;
    }
    if (state.locked && !state.authed) {
      showAuth("请先验证再保存");
      return;
    }

    var source = serialize(state.posts);

    if (!state.online) {
      download(source);
      state.dirty = false;
      state.savedAt = clock();
      updateStatus();
      toast("已下载 posts.js，覆盖到项目目录就行");
      return;
    }

    $("btnSave").disabled = true;
    authFetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: source })
    })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false, error: "HTTP " + res.status }; });
      })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || "保存失败");
        state.dirty = false;
        state.savedAt = clock();
        updateStatus();
        toast("已写入 posts.js（" + data.count + " 篇）· " + state.savedAt);
      })
      .catch(function (e) {
        toast("保存失败：" + e.message + "，可以改用「下载」", "err");
      })
      .then(function () {
        $("btnSave").disabled = false;
      });
  }

  /* ---------------- 上传封面 ---------------- */

  function toBase64(u8) {
    var CH = 0x8000;
    var out = "";
    for (var i = 0; i < u8.length; i += CH) {
      out += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    }
    return btoa(out);
  }

  function upload(file) {
    if (state.locked && !state.authed) {
      showAuth("请先验证再上传");
      return;
    }
    if (!state.online) {
      toast("上传需要先运行 node serve.mjs", "err");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var bytes = new Uint8Array(reader.result);
      if (bytes.length > 12 * 1024 * 1024) {
        toast("图片超过 12MB", "err");
        return;
      }
      authFetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, data: toBase64(bytes) })
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data || !data.ok) throw new Error((data && data.error) || "上传失败");
          $("f-img").value = data.path;
          syncFromForm();
          toast("已保存到 " + data.path);
        })
        .catch(function (e) { toast("上传失败：" + e.message, "err"); });
    };
    reader.readAsArrayBuffer(file);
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

  /* 选中文本时的包裹模板：%s 是选中的内容 */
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
    if (!ta || ta.disabled) return;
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

  /* ---------------- 事件绑定 ---------------- */

  function bind() {
    $("btnNew").addEventListener("click", addPost);
    $("btnDup").addEventListener("click", duplicate);
    $("btnDel").addEventListener("click", removePost);
    $("btnSave").addEventListener("click", save);
    $("btnDownload").addEventListener("click", function () {
      download(serialize(state.posts));
      toast("已导出 posts.js");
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

    /* 取色器写回文本值，再交给表单的 input 处理 */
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

    $("btnUpload").addEventListener("click", function () { $("f-file").click(); });

    $("f-file").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (file) upload(file);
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

    var authForm = $("authForm");
    if (authForm) {
      authForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = $("authInput");
        var pw = input ? input.value : "";
        if (!pw) return;
        setToken(pw);
        state.locked = true;
        state.authed = false;
        ping();
      });
    }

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

  function ping() {
    authFetch("/api/ping", { cache: "no-store" })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        state.online = !!(data && data.ok);
        state.locked = !!(data && data.locked);
        state.authed = !!(data && data.authed);
        if (state.locked && !state.authed) showAuth();
        updateStatus();
      })
      .catch(function () {
        // 401 已在 authFetch 中处理；网络错误视为离线
        if (!state.online) {
          state.locked = false;
          state.authed = false;
        }
        updateStatus();
      });
  }

  function init() {
    var src = Array.isArray(window.POSTS) ? window.POSTS : [];
    state.posts = src.map(clone);

    bind();
    updateStatus();

    if (state.posts.length) select(0);
    else {
      renderList();
      renderForm();
      renderPreview();
    }

    ping();
  }

  init();
})();
