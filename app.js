(function () {
  "use strict";

  var posts = (window.POSTS || []).slice().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  /* 手机端：图片贴在一个球面上，可无限旋转 */
  var TILE_TOTAL = 15;
  var TILE_SIZE = 128;

  var app = document.getElementById("app");
  var progress = document.getElementById("readProgress");
  var toTop = document.getElementById("toTop");
  var cleanups = [];

  function fmtDate(v) {
    return String(v).replace(/-/g, ".");
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function bySlug(slug) {
    for (var i = 0; i < posts.length; i++) if (posts[i].slug === slug) return posts[i];
    return null;
  }

  function resetPage() {
    cleanups.forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
    cleanups = [];
    document.body.classList.remove("is-realm");
  }

  function listen(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    cleanups.push(function () { target.removeEventListener(type, fn, opts); });
  }

  /* ---------------- 首页 ---------------- */
  function renderHome() {
    document.title = "ParamSpace · AI、科技与开源项目观察";

    var rows = posts
      .map(function (p, i) {
        return (
          '<a class="row' + (i === 0 ? " is-active" : "") + '" href="#/post/' + p.slug + '" data-i="' + i + '">' +
            '<span class="num">' + pad(i + 1) + "</span>" +
            '<span class="name">' + esc(p.title.split("：")[0]) + "</span>" +
            '<span class="type">' + p.tag + "</span>" +
            '<span class="stack">' + p.stack + "</span>" +
            '<span class="date">' + fmtDate(p.date) + "</span>" +
            '<span class="go">↗</span>' +
          "</a>"
        );
      })
      .join("");

    var tiles = "";
    for (var t = 0; t < TILE_TOTAL; t++) {
      var tp = posts[t % posts.length];
      tiles +=
        '<a class="tile" href="#/post/' + tp.slug + '" data-i="' + t + '">' +
          '<img src="' + tp.img + '" alt="" draggable="false" loading="lazy">' +
          '<span class="tile-name">' + esc(tp.title.split("：")[0]) + "</span>" +
        "</a>";
    }

    var workList = posts
      .map(function (p, i) {
        return (
          '<a class="work-item" href="#/post/' + p.slug + '">' +
            '<span class="work-num">' + pad(i + 1) + " / " + pad(posts.length) + " · " + p.tag + "</span>" +
            '<span class="work-shot"><img src="' + p.img + '" alt="" draggable="false" loading="lazy"></span>' +
            '<span class="work-info"><b>' + esc(p.title.split("：")[0]) + "</b><em>" + p.minutes + " min read</em></span>" +
          "</a>"
        );
      })
      .join("");

    /* 背景矩阵数字：铺满整页的 0/1 雨
       From Uiverse.io by PriyanshuGupta28 - https://uiverse.io/PriyanshuGupta28/bright-bobcat-12
       MIT License, Copyright (c) PriyanshuGupta28 (Priyanshu Gupta) */
    var matrix = "";
    (function () {
      var n = 0;
      for (var r = 0; r < 10; r++) {
        for (var c = 0; c < 8; c++) {
          var x = c * 12.5 + 6.25 + (r % 2 ? 2.2 : -2.2);
          var y = r * 10 + 5;
          var fs = 14 + ((r + c) % 4) * 4;
          var delay = (((r * 0.27 + c * 0.13) % 2)).toFixed(2);
          matrix +=
            '<span class="mx-digit" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + "%;font-size:" + fs + "px;animation-delay:" + delay + 's">' +
            (n++ % 3 ? "0" : "1") +
            "</span>";
        }
      }
    })();

    var first = posts[0];
    var fm = first;

    app.innerHTML =
      '<div class="desk">' +
        '<section class="desk-main">' +
          '<p class="cmdline"><span class="sym">➜</span><span class="path">~/projects</span> paramspace ls --all</p>' +
          '<h1 class="masthead">PARAM<br><span>SPACE</span></h1>' +
          '<form class="shell" id="shell" autocomplete="off">' +
            '<div class="shell-out" id="shellOut"><p class="dim">ParamSpace shell — 输入 help 查看可用命令</p></div>' +
            '<label class="shell-line"><span class="ps1">➜ ~</span>' +
              '<input id="shellInput" placeholder="help" spellcheck="false" aria-label="命令输入" />' +
            "</label>" +
          "</form>" +
          '<div class="tbl">' +
            '<div class="tbl-head"><span>#</span><span>name</span><span>type</span><span>stack</span><span>updated</span><span></span></div>' +
            rows +
          "</div>" +
        "</section>" +
        '<aside class="preview">' +
          '<div class="shot is-on" id="shot">' +
            '<img id="shotImg" src="' + fm.img + '" alt="" />' +
            '<span class="shot-tag" id="shotTag">case 01 · ' + first.tag + "</span>" +
          "</div>" +
          '<div class="preview-meta"><span><b id="shotName">' + esc(first.title.split("：")[0]) + "</b></span>" +
            '<span id="shotStack">' + fm.stack + "</span><span id=\"shotDate\">" + fmtDate(first.date) + "</span></div>" +
          '<p class="preview-excerpt" id="shotExcerpt">' + first.excerpt + "</p>" +
          '<a class="preview-open" id="shotOpen" href="#/post/' + first.slug + '">open case study ↗</a>' +
          '<p class="preview-tip">命令行输入 <code>help</code> 获得帮助。</p>' +
        "</aside>" +
      "</div>" +

      '<div class="realm" id="realm" aria-label="项目碎片画布">' +
        '<div class="matrix-bg" id="matrixBg" aria-hidden="true">' + matrix + '<span class="matrix-glow"></span></div>' +
        '<div class="realm-vignette"></div>' +
        '<div class="globe" id="globe"><div class="globe-inner" id="globeInner">' + tiles + "</div></div>" +
        '<div class="work-list" id="workList">' + workList + "</div>" +
        '<div class="realm-hud">' +
          '<p class="realm-index">' + pad(posts.length) + " projects · infinite globe" + "</p>" +
        "</div>" +
        '<button class="mode-btn" id="modeToggle" type="button" aria-label="切换到列表模式" aria-pressed="false">' +
          '<span class="ps-loader" aria-hidden="true">' +
            '<span class="ps-sq" id="psSq1"></span><span class="ps-sq" id="psSq2"></span><span class="ps-sq" id="psSq3"></span>' +
            '<span class="ps-sq" id="psSq4"></span><span class="ps-sq" id="psSq5"></span><span class="ps-sq" id="psSq6"></span>' +
            '<span class="ps-sq" id="psSq7"></span><span class="ps-sq" id="psSq8"></span><span class="ps-sq" id="psSq9"></span>' +
          "</span>" +
        "</button>" +
      "</div>";

    bindDesk();
    bindShell();
    bindGlobe();
  }

  function bindDesk() {
    var shot = document.getElementById("shot");
    var shotImg = document.getElementById("shotImg");
    var shotTag = document.getElementById("shotTag");
    var shotName = document.getElementById("shotName");
    var shotStack = document.getElementById("shotStack");
    var shotDate = document.getElementById("shotDate");
    var shotExcerpt = document.getElementById("shotExcerpt");
    var shotOpen = document.getElementById("shotOpen");
    var rows = Array.prototype.slice.call(app.querySelectorAll(".row"));

    function select(i) {
      var p = posts[i];
      if (!p) return;
      var m = p;
      rows.forEach(function (r, j) { r.classList.toggle("is-active", j === i); });
      shot.classList.remove("is-on");
      var img = new Image();
      img.onload = function () {
        shotImg.src = m.img;
        shotImg.alt = p.title;
        requestAnimationFrame(function () { shot.classList.add("is-on"); });
      };
      img.src = m.img;
      shotTag.textContent = "case " + pad(i + 1) + " · " + p.tag;
      shotName.textContent = p.title.split("：")[0];
      shotStack.textContent = m.stack;
      shotDate.textContent = fmtDate(p.date);
      shotExcerpt.textContent = p.excerpt;
      shotOpen.href = "#/post/" + p.slug;
    }

    rows.forEach(function (row, i) {
      var i2 = Number(row.getAttribute("data-i"));
      row.addEventListener("mouseenter", function () { select(i2); });
      row.addEventListener("focus", function () { select(i2); });
    });
  }

  function mountShell(formId, inputId, outId, opts) {
    var form = document.getElementById(formId);
    var input = document.getElementById(inputId);
    var out = document.getElementById(outId);
    if (!form || !input || !out) return;

    var history = [];
    var cursor = -1;

    function line(html, cls) {
      var p = document.createElement("p");
      if (cls) p.className = cls;
      p.innerHTML = html;
      out.appendChild(p);
      out.scrollTop = out.scrollHeight;
    }

    function find(arg) {
      if (!arg) return null;
      if (/^\d+$/.test(arg)) return posts[Number(arg) - 1] || null;
      return bySlug(arg);
    }

    function run(raw) {
      var cmd = raw.trim();
      if (!cmd) return;
      line('<span class="ok">➜ ~</span> ' + esc(cmd));

      var parts = cmd.split(/\s+/);
      var name = parts[0].toLowerCase();
      var arg = parts.slice(1).join(" ");

      if (name === "help") {
        line("可用命令：");
        line("  ls                  列出全部项目");
        line("  open &lt;序号|名称&gt;    打开项目（open 2 / open magpie）");
        line("  cat &lt;序号|名称&gt;     查看项目简介");
        line("  about               关于本站");
        line("  cli                 回到这个终端");
        line("  clear               清屏", "dim");
        return;
      }

      if (name === "ls") {
        var narrow = window.innerWidth < 520;
        posts.forEach(function (p, i) {
          line(
            pad(i + 1) + "  " + p.slug.padEnd(narrow ? 12 : 14, " ") + p.tag +
            "  ·  " + p.stack + (narrow ? "" : "  ·  " + fmtDate(p.date))
          );
        });
        return;
      }

      if (name === "open") {
        var p = find(arg.replace(/^\.\//, ""));
        if (!p) return line("没有找到这个项目：" + esc(arg), "err");
        line("打开 " + p.slug + " …", "dim");
        location.hash = "#/post/" + p.slug;
        return;
      }

      if (name === "cat") {
        var c = find(arg);
        if (!c) return line("没有找到这个项目：" + esc(arg), "err");
        line("<b>" + esc(c.title) + "</b>");
        line(esc(c.excerpt));
        return;
      }

      if (name === "about") {
        location.hash = "#/about";
        return;
      }

      if (name === "cli") {
        location.hash = "#/cli";
        return;
      }

      if (name === "clear") {
        out.innerHTML = "";
        return;
      }

      if (name === "whoami") return line("visitor", "dim");

      line("command not found: " + esc(name), "err");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      history.push(v);
      cursor = history.length;
      input.value = "";
      run(v);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!history.length) return;
        cursor = Math.max(0, cursor - 1);
        input.value = history[cursor] || "";
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        cursor = Math.min(history.length, cursor + 1);
        input.value = history[cursor] || "";
      }
    });

    out.addEventListener("click", function () { input.focus(); });

    if (opts && opts.welcome) {
      line("ParamSpace shell · v1.0", "ok");
      line("输入 <b>help</b> 查看命令，<b>ls</b> 列出全部项目。", "dim");
      line("", "dim");
    }

    if (opts && opts.focus && window.innerWidth >= 900) {
      setTimeout(function () { input.focus(); }, 120);
    }

    return { run: run };
  }

  function bindShell() {
    mountShell("shell", "shellInput", "shellOut");
  }

  function renderCli() {
    document.title = "CLI · ParamSpace";

    app.innerHTML =
      '<section class="cli">' +
        '<div class="cli-head">' +
          '<span class="cli-dots"><i></i><i></i><i></i></span>' +
          "<span>PARAMSPACE — SHELL — ZSH</span>" +
        "</div>" +
        '<form class="cli-line" id="cliForm" autocomplete="off">' +
          '<span class="cli-ps1">➜ ~</span>' +
          '<input id="cliInput" placeholder="help" spellcheck="false" aria-label="命令输入" />' +
        "</form>" +
        '<div class="cli-quick" id="cliQuick">' +
          '<button type="button" data-cmd="ls">ls</button>' +
          '<button type="button" data-cmd="help">help</button>' +
          '<button type="button" data-cmd="open 1">open 1</button>' +
          '<button type="button" data-cmd="cat 3">cat 3</button>' +
          '<button type="button" data-cmd="about">about</button>' +
        "</div>" +
        '<div class="cli-out" id="cliOut"></div>' +
      "</section>";

    var api = mountShell("cliForm", "cliInput", "cliOut", { focus: true, welcome: true });
    var quick = document.getElementById("cliQuick");
    var cliForm = document.getElementById("cliForm");
    if (quick && api) {
      quick.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-cmd]");
        if (!btn) return;
        quick.classList.add("is-hidden");
        api.run(btn.getAttribute("data-cmd"));
        var input = document.getElementById("cliInput");
        if (input && window.innerWidth >= 900) input.focus();
      });
    }
    if (quick && cliForm) {
      cliForm.addEventListener("submit", function () { quick.classList.add("is-hidden"); });
    }
  }

  /* ---------------- 手机碎片画布 ---------------- */
  function bindGlobe() {
    var realm = document.getElementById("realm");
    var inner = document.getElementById("globeInner");
    if (!realm || !inner) return;

    var tiles = Array.prototype.slice.call(inner.querySelectorAll(".tile"));
    var n = tiles.length;
    var points = [];
    var R = 240;
    var yaw = 18;
    var pitch = -12;
    var vyaw = 0;
    var vpitch = 0;
    var dragging = false;
    var moved = 0;
    var last = null;
    var raf = 0;
    var lastInput = 0;
    var listEl = document.getElementById("workList");
    var toggle = document.getElementById("modeToggle");
    var globeEl = document.getElementById("globe");
    var mode = "globe";
    var matrixBg = document.getElementById("matrixBg");
    var GOLD = 2.399963229728653;

    var FOV = 560;

    function setMode(next) {
      mode = next;
      var isList = mode === "list";
      listEl.classList.toggle("is-on", isList);
      realm.classList.toggle("is-list", isList);
      globeEl.style.opacity = isList ? "0" : "1";
      globeEl.style.pointerEvents = isList ? "none" : "";
      toggle.classList.toggle("is-list", isList);
      toggle.setAttribute("aria-label", isList ? "切换回球体" : "切换到列表模式");
      toggle.setAttribute("aria-pressed", isList ? "true" : "false");
      if (isList) listEl.scrollTop = 0;
    }

    function measure() {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      R = Math.max(260, Math.min(vw * 0.95, vh * 0.46));
      FOV = R * 2.2;

      for (var i = 0; i < n; i++) {
        var u = -1 + (2 * i + 1) / n;
        var ring = Math.sqrt(Math.max(0, 1 - u * u));
        var theta = i * GOLD;
        points[i] = {
          x: R * ring * Math.cos(theta),
          y: R * u,
          z: R * ring * Math.sin(theta)
        };
      }
    }

    function render() {
      var y = (yaw * Math.PI) / 180;
      var p = (pitch * Math.PI) / 180;
      var cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(p), sx = Math.sin(p);

      for (var i = 0; i < n; i++) {
        var pt = points[i];

        /* 绕 Y 轴（水平拖动），再绕 X 轴（垂直拖动） */
        var x1 = pt.x * cy + pt.z * sy;
        var z1 = -pt.x * sy + pt.z * cy;
        var y1 = pt.y;
        var y2 = y1 * cx - z1 * sx;
        var z2 = y1 * sx + z1 * cx;

        var s = FOV / (FOV - z2);
        var d = (z2 + R) / (2 * R);

        if (!tiles[i].style.width) tiles[i].style.width = (150 + (i % 3) * 18) + "px";
        tiles[i].style.transform =
          "translate(-50%,-50%) translate3d(" + (x1 * s).toFixed(1) + "px," + (y2 * s).toFixed(1) + "px,0) scale(" + s.toFixed(3) + ")";
        tiles[i].style.filter = "brightness(" + (0.3 + 0.7 * Math.pow(d, 0.9)).toFixed(3) + ")";
        tiles[i].style.zIndex = String(Math.round(z2 + 2000));
      }
    }

    function tick() {
      raf = requestAnimationFrame(tick);
      if (window.innerWidth >= 900 || document.hidden) return;
      if (mode === "list") return;

      if (!dragging) {
        yaw += vyaw;
        pitch += vpitch;
        vyaw *= 0.94;
        vpitch *= 0.94;
        if (Math.abs(vyaw) < 0.02) vyaw = 0;
        if (Math.abs(vpitch) < 0.02) vpitch = 0;
        if (performance.now() - lastInput > 2400) yaw += 0.13;
      }

      if (pitch > 360) pitch -= 360;
      if (pitch < -360) pitch += 360;

      render();

      if (matrixBg) matrixBg.style.transform = "translate3d(" + (-yaw * 0.45).toFixed(1) + "px," + (pitch * 0.3).toFixed(1) + "px,0)";
    }

    function onDown(e) {
      if (mode === "list") return;
      dragging = true;
      moved = 0;
      vyaw = 0;
      vpitch = 0;
      last = { x: e.clientX, y: e.clientY };
      lastInput = performance.now();
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - last.x;
      var dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);

      yaw += dx * 0.34;
      pitch += dy * 0.22;
      vyaw = dx * 0.05;
      vpitch = dy * 0.035;
      last = { x: e.clientX, y: e.clientY };
      lastInput = performance.now();

    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      lastInput = performance.now();
    }

    function onClickCapture(e) {
      if (mode === "globe" && moved > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    measure();
    render();
    raf = requestAnimationFrame(tick);

    toggle.addEventListener("click", function () {
      setMode(mode === "list" ? "globe" : "list");
    });
    cleanups.push(function () {});
    listen(window, "resize", measure);
    listen(realm, "pointerdown", onDown, { passive: true });
    listen(window, "pointermove", onMove, { passive: true });
    listen(window, "pointerup", onUp);
    listen(window, "pointercancel", onUp);
    listen(realm, "click", onClickCapture, true);
    cleanups.push(function () {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    });
  }

  /* ---------------- 文章 ---------------- */
  function renderPost(slug) {
    var post = bySlug(slug);
    if (!post) return renderNotFound();

    var i = posts.indexOf(post);
    var m = post;
    var newer = posts[i - 1];
    var older = posts[i + 1];

    document.title = post.title + " · ParamSpace";

    var nav =
      '<nav class="post-nav">' +
        (newer
          ? '<a href="#/post/' + newer.slug + '"><span class="label">← prev</span><span class="name">' + esc(newer.title) + "</span></a>"
          : '<a href="#/"><span class="label">← back</span><span class="name">全部项目</span></a>') +
        (older
          ? '<a class="next" href="#/post/' + older.slug + '"><span class="label">next →</span><span class="name">' + esc(older.title) + "</span></a>"
          : '<a class="next" href="#/"><span class="label">end →</span><span class="name">全部项目</span></a>') +
      "</nav>";

    app.innerHTML =
      '<article class="page">' +
        '<a class="back" href="#/">← cd ..</a>' +
        '<div class="post-meta">' +
          '<span class="tag">' + post.tag + "</span>" +
          "<span>No. " + pad(i + 1) + "</span>" +
          "<span>" + fmtDate(post.date) + "</span>" +
          "<span>" + post.minutes + " min read</span>" +
        "</div>" +
        '<h1 class="post-title">' + post.title + "</h1>" +
        '<p class="post-lead">' + post.excerpt + "</p>" +
        (m.img ? '<figure class="post-shot"><img src="' + m.img + '" alt="' + esc(post.title) + '"></figure>' : "") +
        '<div class="prose">' + post.body + "</div>" +
        nav +
      "</article>";

    onScroll(updateProgress);
    updateProgress();
  }

  /* ============================================================
     Identity, in lines. — 量化线场
     一次采样 → 60×60 亮度表 → 噪声漂移 / 指针弹簧 / 蓝色检测框
     无依赖：Canvas 2D + Path2D，仅初始化时读取一次像素
     ============================================================ */
  var IdentityField = (function () {
    "use strict";

    var GRID = 60;
    var SEGS = 30;
    var SEGS_N = GRID * SEGS;
    var SS = 5;
    var SCRATCH = GRID * SS;
    var CUTS = [0.12, 0.42, 0.89];
    var LEVEL_W = [0.38, 1.12, 2.28, 3.8];
    var LEVEL_O = [0.15, 0.64, 0.93, 1];
    var PLOT_ASPECT = 3;
    var NOISE_N = 128;
    var SCAN_MS = 100;
    var MONO = "ui-monospace, Menlo, Consolas, monospace";

    /* ---------------- 共享噪声：128² xorshift(7319) 格点 ---------------- */
    var lattice = null;

    function buildLattice() {
      var s = 7319;
      var n = NOISE_N * NOISE_N;
      var lat = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        s ^= s << 13; s >>>= 0;
        s ^= s >>> 17;
        s ^= s << 5; s >>>= 0;
        lat[i] = (s / 4294967295) * 2 - 1;
      }
      return lat;
    }

    function noise2D(x, y) {
      var x0 = Math.floor(x), y0 = Math.floor(y);
      var fx = x - x0, fy = y - y0;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      var xa = x0 & 127, xb = (x0 + 1) & 127;
      var ya = y0 & 127, yb = (y0 + 1) & 127;
      var t = ya * NOISE_N;
      var u = yb * NOISE_N;
      var v00 = lattice[t + xa], v10 = lattice[t + xb];
      var v01 = lattice[u + xa], v11 = lattice[u + xb];
      return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy;
    }

    function hexToRgb(h) {
      return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    }

    /* ---------------- 一次性采样：字标 → 60×60 Rec.709 亮度表 ---------------- */
    function sampleTable(mark) {
      var cv = document.createElement("canvas");
      cv.width = SCRATCH;
      cv.height = SCRATCH;
      var ctx = cv.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, SCRATCH, SCRATCH);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = "900 200px Arial, Helvetica, sans-serif";
      var m = ctx.measureText(mark.word);
      var asc = m.actualBoundingBoxAscent || 144;
      var desc = m.actualBoundingBoxDescent || 0;
      var aNat = m.width / (asc + desc);
      var boxW = mark.scale * SCRATCH;
      var boxH = Math.min(SCRATCH * 0.94, boxW * PLOT_ASPECT / aNat);
      var sx = boxW / m.width;
      var sy = boxH / (asc + desc);
      ctx.setTransform(sx, 0, 0, sy, SCRATCH / 2, SCRATCH / 2 + ((asc - desc) / 2) * sy);
      ctx.fillText(mark.word, 0, 0);

      /* 全生命周期唯一一次像素读取 */
      var img = ctx.getImageData(0, 0, SCRATCH, SCRATCH).data;
      var table = new Float32Array(GRID * GRID);
      for (var r = 0; r < GRID; r++) {
        for (var c = 0; c < GRID; c++) {
          var sum = 0;
          for (var y = 0; y < SS; y++) {
            var row = (r * SS + y) * SCRATCH;
            for (var x = 0; x < SS; x++) {
              var i = (row + c * SS + x) * 4;
              sum += 0.2126 * img[i] + 0.7152 * img[i + 1] + 0.0722 * img[i + 2];
            }
          }
          table[r * GRID + c] = sum / (SS * SS * 255);
        }
      }
      cv.width = 0;
      cv.height = 0;
      return table;
    }

    /* ---------------- 挂载 ---------------- */
    function mount(root, marks) {
      var doc = document;
      var cardsHost = root.querySelector(".id-cards");
      if (!cardsHost) return function () {};

      var testCv = doc.createElement("canvas");
      if (!testCv.getContext || !testCv.getContext("2d") || !window.Path2D) {
        cardsHost.innerHTML =
          '<p class="id-fallback">This study needs Canvas 2D, which appears to be ' +
          "unavailable here — the line field cannot render.</p>";
        return function () {};
      }

      try {
        if (!lattice) lattice = buildLattice();
      } catch (e) {
        cardsHost.innerHTML = '<p class="id-fallback">The line field could not be initialized.</p>';
        return function () {};
      }

      var offs = [];
      function on(target, ev, fn, opts) {
        target.addEventListener(ev, fn, opts);
        offs.push(function () { target.removeEventListener(ev, fn, opts); });
      }

      var rmMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      var motionOn = !(rmMq && rmMq.matches);
      var rafId = 0;
      var lastT = 0;
      var cards = [];
      var dprMq = null;
      var dprFn = null;

      /* ---------- 卡片 DOM 与状态 ---------- */
      marks.forEach(function (mark, mi) {
        var wrap = doc.createElement("figure");
        wrap.className = "id-cardwrap";
        wrap.setAttribute("style", "--card-det:" + mark.detect);
        wrap.innerHTML =
          '<div class="id-card" tabindex="0" role="group" aria-label="' +
            mark.word + ' — quantized line field">' +
            '<div class="id-plot"><canvas class="id-canvas" aria-hidden="true"></canvas></div>' +
          "</div>";
        cardsHost.appendChild(wrap);

        var cardEl = wrap.querySelector(".id-card");
        var cv = wrap.querySelector(".id-canvas");
        var ink = hexToRgb(mark.ink);
        var det = hexToRgb(mark.detect);

        var card = {
          mark: mark,
          i: mi,
          wrap: wrap,
          el: cardEl,
          plot: wrap.querySelector(".id-plot"),
          canvas: cv,
          ctx: cv.getContext("2d"),
          table: null,
          segVals: new Float32Array(SEGS_N),
          ox: new Float32Array(SEGS_N),
          oy: new Float32Array(SEGS_N),
          vx: new Float32Array(SEGS_N),
          vy: new Float32Array(SEGS_N),
          tgtX: new Float32Array(SEGS_N),
          tgtY: new Float32Array(SEGS_N),
          means: new Float32Array(GRID * GRID),
          field: new Float32Array(GRID * GRID),
          sat: new Float64Array((GRID + 1) * (GRID + 1)),
          slots: [],
          pulse: 0,
          impX: 0,
          impY: 0,
          lastImpCX: 0,
          lastImpCY: 0,
          inside: false,
          focused: false,
          wasInside: false,
          hasPending: false,
          forceImp: false,
          pendingX: 0,
          pendingY: 0,
          elapsed: 0,
          lastScan: 0,
          revealed: false,
          visible: true,
          cssW: 0,
          cssH: 0,
          colW: 0,
          rowH: 0,
          dpr: 0,
          inkStr: "rgb(" + ink[0] + "," + ink[1] + "," + ink[2] + ")",
          detStr: "rgb(" + det[0] + "," + det[1] + "," + det[2] + ")",
          detFill: "rgba(" + det[0] + "," + det[1] + "," + det[2] + ",0.06)"
        };
        cards.push(card);

        /* 采样失败 → 整体降级 */
        try {
          card.table = sampleTable(mark);
        } catch (err) {
          card.table = null;
        }

        /* 指针：只存最新坐标，下一帧统一处理；暂停时直接静态重绘 */
        function pausedDraw(card) {
          if (!rafId) staticDraw(card, performance.now());
        }
        on(cardEl, "pointerenter", function (e) {
          card.inside = true;
          card.pendingX = e.clientX;
          card.pendingY = e.clientY;
          card.hasPending = true;
          pausedDraw(card);
        });
        on(cardEl, "pointermove", function (e) {
          card.pendingX = e.clientX;
          card.pendingY = e.clientY;
          card.hasPending = true;
        });
        on(cardEl, "pointerdown", function (e) {
          card.inside = true;
          card.pendingX = e.clientX;
          card.pendingY = e.clientY;
          card.hasPending = true;
          card.forceImp = true;
          pausedDraw(card);
        });
        on(cardEl, "pointerleave", function () {
          card.inside = false;
          card.wasInside = false;
          card.hasPending = false;
          pausedDraw(card);
        });
        on(cardEl, "pointercancel", function () {
          card.inside = false;
          card.wasInside = false;
          card.hasPending = false;
          pausedDraw(card);
        });
        on(cardEl, "focusin", function () {
          card.focused = true;
          pausedDraw(card);
        });
        on(cardEl, "focusout", function (e) {
          if (e && e.relatedTarget && cardEl.contains(e.relatedTarget)) return;
          card.focused = false;
          pausedDraw(card);
        });
      });

      var anyBroken = false;
      for (var ci = 0; ci < cards.length; ci++) if (!cards[ci].table) anyBroken = true;
      if (anyBroken) {
        cardsHost.innerHTML =
          '<p class="id-fallback">The line field could not be sampled in this browser.</p>';
        return function () { offs.forEach(function (f) { f(); }); };
      }

      /* ---------- 主循环 ---------- */
      function anyActive() {
        if (!motionOn || doc.hidden) return false;
        for (var i = 0; i < cards.length; i++) if (cards[i].visible) return true;
        return false;
      }
      function ensureLoop() {
        if (rafId || !anyActive()) return;
        lastT = performance.now();
        rafId = requestAnimationFrame(tick);
      }
      function stopLoop() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      }
      function tick() {
        rafId = requestAnimationFrame(tick);
        var now = performance.now();
        var dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
        lastT = now;
        var any = false;
        for (var i = 0; i < cards.length; i++) {
          var card = cards[i];
          if (!card.visible) continue;
          any = true;
          card.elapsed += dt;
          processPointer(card);
          updateSprings(card, dt);
          drawField(card);
          updateDetection(card, dt, now, false);
          drawDetections(card);
        }
        if (!any) stopLoop();
      }

      /* ---------- 指针：合并事件，一帧只读一次边界 ---------- */
      function processPointer(card) {
        if (!card.hasPending) return;
        card.hasPending = false;
        var rect = card.plot.getBoundingClientRect();
        var x = card.pendingX - rect.left;
        var y = card.pendingY - rect.top;
        var fire = card.forceImp || !card.wasInside;
        if (!fire) {
          var dx = card.pendingX - card.lastImpCX;
          var dy = card.pendingY - card.lastImpCY;
          fire = dx * dx + dy * dy > 2.25;
        }
        if (fire && motionOn && card.colW > 0) {
          card.pulse = 1;
          card.impX = x;
          card.impY = y;
          card.lastImpCX = card.pendingX;
          card.lastImpCY = card.pendingY;
        }
        card.wasInside = true;
        card.forceImp = false;
      }

      /* ---------- 段落弹簧：k=145 c=19，步长 ≤ 1/30s ---------- */
      function updateSprings(card, dt) {
        var pulse = card.pulse;
        if (pulse > 0 && dt > 0) {
          pulse *= Math.exp(-dt * 5.5);
          if (pulse < 0.0008) pulse = 0;
          card.pulse = pulse;
        }
        if (dt <= 0) return;
        var colW = card.colW, rowH = card.rowH;
        if (colW <= 0) return;
        var ox = card.ox, oy = card.oy, vx = card.vx, vy = card.vy;
        var tx = card.tgtX, ty = card.tgtY;
        if (pulse > 0) {
          var R = card.cssW / 4;
          var ix = card.impX, iy = card.impY;
          for (var j = 0; j < SEGS; j++) {
            var ry = (j * 2 + 1) * rowH;
            for (var c = 0; c < GRID; c++) {
              var idx = j * GRID + c;
              var rx = (c + 0.5) * colW;
              var dx = rx - ix, dy = ry - iy;
              var d = Math.sqrt(dx * dx + dy * dy);
              if (d > 0.001 && d < R) {
                var infl = 1 - d / R;
                infl *= infl;
                var mag = infl * pulse * 25;
                tx[idx] = (dx / d) * mag;
                ty[idx] = (dy / d) * mag * 0.58;
              } else {
                tx[idx] = 0;
                ty[idx] = 0;
              }
            }
          }
        }
        var steps = Math.min(4, Math.max(1, Math.ceil(dt / (1 / 30))));
        var h = dt / steps;
        var free = pulse === 0;
        for (var s = 0; s < steps; s++) {
          for (var i = 0; i < SEGS_N; i++) {
            var t0 = free ? 0 : tx[i];
            var t1 = free ? 0 : ty[i];
            vx[i] += ((t0 - ox[i]) * 145 - 19 * vx[i]) * h;
            ox[i] += vx[i] * h;
            vy[i] += ((t1 - oy[i]) * 145 - 19 * vy[i]) * h;
            oy[i] += vy[i] * h;
          }
        }
      }

      /* ---------- 线场绘制：60 列 × 30 段，按级别分 4 次描边 ---------- */
      function drawField(card) {
        var cv = card.canvas, ctx = card.ctx;
        var cssW = cv.clientWidth, cssH = cv.clientHeight;
        if (cssW < 4 || cssH < 4) return;
        var dpr = window.devicePixelRatio || 1;
        var bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
        if (cv.width !== bw || cv.height !== bh) {
          cv.width = bw;
          cv.height = bh;
        }
        card.dpr = dpr;
        card.cssW = cssW;
        card.cssH = cssH;
        card.colW = cssW / GRID;
        card.rowH = cssH / GRID;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);

        var colW = card.colW, rowH = card.rowH;
        var cell = rowH;
        var segH = 2 * rowH - 0.7;
        var table = card.table, segVals = card.segVals;
        var ox = card.ox, oy = card.oy;
        var seed = card.mark.seed;
        var t = card.elapsed;
        var paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
        for (var j = 0; j < SEGS; j++) {
          var yTop = j * 2 * rowH + 0.35;
          var ny = (j * 2 + 1) * 0.16 - t * 0.17;
          var r0 = j * 2 * GRID;
          var r1 = (j * 2 + 1) * GRID;
          for (var c = 0; c < GRID; c++) {
            var idx = j * GRID + c;
            var L = (table[r0 + c] + table[r1 + c]) * 0.5;
            var nz = noise2D(c * 0.15 + seed, ny);
            var adj = L * 0.94 + nz * 0.12 * (0.25 + L * 0.75);
            segVals[idx] = adj;
            var lvl = adj < CUTS[0] ? 0 : adj < CUTS[1] ? 1 : adj < CUTS[2] ? 2 : 3;
            var x = (c + 0.5) * colW + ox[idx];
            var y0 = yTop + oy[idx];
            var p = paths[lvl];
            p.moveTo(x, y0);
            p.lineTo(x, y0 + segH);
          }
        }
        ctx.lineCap = "butt";
        ctx.strokeStyle = card.inkStr;
        for (var l = 0; l < 4; l++) {
          ctx.globalAlpha = LEVEL_O[l];
          ctx.lineWidth = LEVEL_W[l] * cell / 5.25;
          ctx.stroke(paths[l]);
        }
        ctx.globalAlpha = 1;
      }

      /* ---------- 检测：SAT 评分 7×7 窗，NMS，最多 3 个目标 ---------- */
      function deposit(field, v, x, y) {
        var x0 = Math.floor(x), y0 = Math.floor(y);
        var fx = x - x0, fy = y - y0;
        var xa = x0 < 0 ? 0 : x0 > GRID - 1 ? GRID - 1 : x0;
        var xb = x0 + 1 < 0 ? 0 : x0 + 1 > GRID - 1 ? GRID - 1 : x0 + 1;
        var ya = y0 < 0 ? 0 : y0 > GRID - 1 ? GRID - 1 : y0;
        var yb = y0 + 1 < 0 ? 0 : y0 + 1 > GRID - 1 ? GRID - 1 : y0 + 1;
        var w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy);
        var w01 = (1 - fx) * fy, w11 = fx * fy;
        field[ya * GRID + xa] += v * w00;
        field[ya * GRID + xb] += v * w10;
        field[yb * GRID + xa] += v * w01;
        field[yb * GRID + xb] += v * w11;
      }

      function spatialPrior(slots, cx, cy) {
        var best = Infinity;
        for (var i = 0; i < slots.length; i++) {
          var s = slots[i];
          if (!s.live) continue;
          var dx = cx - s.tx, dy = cy - s.ty;
          var d2 = dx * dx + dy * dy;
          if (d2 < best) best = d2;
        }
        if (best === Infinity) return 0;
        return 0.025 * Math.exp(-best / 128);
      }

      function nms(cands, minD) {
        var out = [];
        var md = minD * minD;
        for (var i = 0; i < cands.length && out.length < 3; i++) {
          var ok = true;
          for (var k = 0; k < out.length; k++) {
            var dx = cands[i].cx - out[k].cx;
            var dy = cands[i].cy - out[k].cy;
            if (dx * dx + dy * dy < md) { ok = false; break; }
          }
          if (ok) out.push(cands[i]);
        }
        return out;
      }

      function scan(card, now) {
        var dtScan = Math.max(0.016, (now - card.lastScan) / 1000);
        card.lastScan = now;
        var field = card.field;
        field.fill(0);
        var colW = card.colW || 1, rowH = card.rowH || 1;
        var segVals = card.segVals, ox = card.ox, oy = card.oy;
        for (var j = 0; j < SEGS; j++) {
          for (var c = 0; c < GRID; c++) {
            var idx = j * GRID + c;
            var v = segVals[idx];
            var gx = c + ox[idx] / colW;
            var dy = oy[idx] / rowH;
            deposit(field, v, gx, j * 2 + dy);
            deposit(field, v, gx, j * 2 + 1 + dy);
          }
        }

        var sat = card.sat;
        var W = GRID + 1;
        for (var r = 1; r <= GRID; r++) {
          var rowSum = 0;
          var frow = (r - 1) * GRID;
          var srow = r * W;
          var prow = (r - 1) * W;
          for (var q = 1; q <= GRID; q++) {
            rowSum += field[frow + q - 1];
            sat[srow + q] = sat[prow + q] + rowSum;
          }
        }

        var means = card.means;
        var best = 0;
        for (var cy = 3; cy <= GRID - 4; cy++) {
          for (var cx = 3; cx <= GRID - 4; cx++) {
            var y0 = cy - 3, y1 = cy + 4, x0 = cx - 3, x1 = cx + 4;
            var sum =
              sat[y1 * W + x1] - sat[y0 * W + x1] - sat[y1 * W + x0] + sat[y0 * W + x0];
            var mean = sum / 49;
            means[cy * GRID + cx] = mean;
            if (mean > best) best = mean;
          }
        }

        var slots = card.slots;
        if (best < 0.04) {
          for (var s0 = 0; s0 < slots.length; s0++) slots[s0].dying = true;
          return;
        }
        var cut = best * 0.48;
        var cands = [];
        for (var cy2 = 3; cy2 <= GRID - 4; cy2++) {
          for (var cx2 = 3; cx2 <= GRID - 4; cx2++) {
            var m2 = means[cy2 * GRID + cx2];
            if (m2 < cut) continue;
            cands.push({ cx: cx2, cy: cy2, score: m2 + spatialPrior(slots, cx2, cy2) });
          }
        }
        cands.sort(function (a, b) { return b.score - a.score; });
        var picked = nms(cands, 16);
        if (picked.length < 2) picked = nms(cands, 12);
        if (picked.length > 3) picked.length = 3;
        matchTargets(card, picked, dtScan);
      }

      /* 旧目标 12 格内保身份，无关目标先淡出再淡入 */
      function matchTargets(card, picked, dtScan) {
        var slots = card.slots;
        var pairs = [];
        var i, k, slot;
        for (i = 0; i < slots.length; i++) {
          slot = slots[i];
          if (!slot.live) continue;
          var px = slot.tx + slot.tvx * dtScan;
          var py = slot.ty + slot.tvy * dtScan;
          for (k = 0; k < picked.length; k++) {
            var dx = picked[k].cx - px;
            var dy = picked[k].cy - py;
            var d2 = dx * dx + dy * dy;
            if (d2 <= 144) pairs.push({ d2: d2, s: i, c: k });
          }
        }
        pairs.sort(function (a, b) { return a.d2 - b.d2; });
        var slotTaken = [], candTaken = [];
        for (i = 0; i < pairs.length; i++) {
          if (slotTaken[pairs[i].s] || candTaken[pairs[i].c]) continue;
          slotTaken[pairs[i].s] = true;
          candTaken[pairs[i].c] = true;
          slot = slots[pairs[i].s];
          slot.tvx = (picked[pairs[i].c].cx - slot.tx) / dtScan;
          slot.tvy = (picked[pairs[i].c].cy - slot.ty) / dtScan;
          slot.tx = picked[pairs[i].c].cx;
          slot.ty = picked[pairs[i].c].cy;
          slot.dying = false;
        }
        for (i = 0; i < slots.length; i++) {
          if (slots[i].live && !slotTaken[i]) slots[i].dying = true;
        }
        for (k = 0; k < picked.length; k++) {
          if (candTaken[k]) continue;
          var free = -1;
          for (i = 0; i < slots.length; i++) {
            if (!slots[i].live && slots[i].alpha < 0.04) { free = i; break; }
          }
          if (free < 0 && slots.length >= 3) continue;
          if (free >= 0) {
            slot = slots[free];
            slot.cx = picked[k].cx;
            slot.cy = picked[k].cy;
            slot.vx = 0;
            slot.vy = 0;
            slot.tx = picked[k].cx;
            slot.ty = picked[k].cy;
            slot.tvx = 0;
            slot.tvy = 0;
          } else {
            slot = {
              cx: picked[k].cx,
              cy: picked[k].cy,
              vx: 0,
              vy: 0,
              tx: picked[k].cx,
              ty: picked[k].cy,
              tvx: 0,
              tvy: 0,
              alpha: 0,
              dying: false,
              live: true
            };
            slots.push(slot);
          }
          slot.dying = false;
          slot.live = true;
        }
      }

      /* 框体：临界阻尼弹簧 k=144 c=24，子步 ≤ 1/120s，不透明度 1-e^(-16dt) */
      function updateDetection(card, dt, now, isStatic) {
        var revealed = card.inside || card.focused;
        if (revealed !== card.revealed) {
          card.revealed = revealed;
          if (!revealed) {
            var slots0 = card.slots;
            for (var q = 0; q < slots0.length; q++) slots0[q].dying = true;
          }
        }
        if (revealed && now - card.lastScan >= SCAN_MS) {
          scan(card, now);
        }
        if (isStatic) {
          snapSlots(card);
          return;
        }
        if (dt <= 0) return;
        var slots = card.slots;
        var steps = Math.max(1, Math.ceil(dt / (1 / 120)));
        var h = dt / steps;
        var f = 1 - Math.exp(-dt * 16);
        for (var i = 0; i < slots.length; i++) {
          var s = slots[i];
          for (var k = 0; k < steps; k++) {
            var ax = (s.tx - s.cx) * 144 - 24 * s.vx;
            var ay = (s.ty - s.cy) * 144 - 24 * s.vy;
            s.vx += ax * h;
            s.cx += s.vx * h;
            s.vy += ay * h;
            s.cy += s.vy * h;
          }
          s.alpha += ((s.dying ? 0 : 1) - s.alpha) * f;
          if (s.dying && s.alpha < 0.04) {
            s.alpha = 0;
            s.live = false;
          } else if (!s.dying && s.alpha > 0.999) {
            s.alpha = 1;
          }
        }
      }

      function snapSlots(card) {
        var slots = card.slots;
        for (var i = 0; i < slots.length; i++) {
          var s = slots[i];
          if (s.dying || !s.live) {
            s.alpha = 0;
            s.live = false;
          } else {
            s.cx = s.tx;
            s.cy = s.ty;
            s.vx = 0;
            s.vy = 0;
            s.alpha = 1;
          }
        }
      }

      function drawDetections(card) {
        var slots = card.slots;
        var any = false;
        var i;
        for (i = 0; i < slots.length; i++) {
          if (slots[i].alpha > 0.01) { any = true; break; }
        }
        if (!any) return;
        var ctx = card.ctx;
        var colW = card.colW, rowH = card.rowH;
        if (colW <= 0) return;

        ctx.strokeStyle = card.detStr;
        ctx.lineWidth = 1;
        for (i = 0; i < slots.length - 1; i++) {
          var a = slots[i], b = slots[i + 1];
          var al = Math.min(a.alpha, b.alpha);
          if (al <= 0.01) continue;
          ctx.globalAlpha = al * 0.8;
          ctx.beginPath();
          ctx.moveTo((a.cx + 0.5) * colW, (a.cy + 0.5) * rowH);
          ctx.lineTo((b.cx + 0.5) * colW, (b.cy + 0.5) * rowH);
          ctx.stroke();
        }

        var corner = Math.max(3, Math.min(colW, rowH) * 2.2);
        for (i = 0; i < slots.length; i++) {
          var s = slots[i];
          if (s.alpha <= 0.01) continue;
          var px = (s.cx + 0.5) * colW;
          var py = (s.cy + 0.5) * rowH;
          var bx = px - 4.5 * colW;
          var by = py - 4.5 * rowH;
          var bw = 9 * colW;
          var bh = 9 * rowH;
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = card.detFill;
          ctx.fillRect(bx, by, bw, bh);
          ctx.lineWidth = 1.1;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(bx, by + corner); ctx.lineTo(bx, by); ctx.lineTo(bx + corner, by);
          ctx.moveTo(bx + bw - corner, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + corner);
          ctx.moveTo(bx + bw, by + bh - corner); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw - corner, by + bh);
          ctx.moveTo(bx + corner, by + bh); ctx.lineTo(bx, by + bh); ctx.lineTo(bx, by + bh - corner);
          ctx.stroke();
          var fs = Math.max(8, Math.min(10, rowH * 1.8));
          ctx.font = fs + "px " + MONO;
          ctx.fillStyle = card.detStr;
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          var ly = by < fs + 8 ? by + bh + fs + 4 : by - 5;
          ctx.fillText(s.cx.toFixed(1) + ", " + s.cy.toFixed(1), bx, ly);
        }
        ctx.globalAlpha = 1;
      }

      /* ---------- 静态帧（暂停/不可见/弹窗时） ---------- */
      function staticDraw(card, now) {
        drawField(card);
        updateDetection(card, 0, now, true);
        drawDetections(card);
      }

      if (rmMq) {
        var rmFn = function (e) {
          motionOn = !e.matches;
          if (motionOn) ensureLoop();
          else {
            stopLoop();
            var now = performance.now();
            for (var i = 0; i < cards.length; i++) staticDraw(cards[i], now);
          }
        };
        if (rmMq.addEventListener) rmMq.addEventListener("change", rmFn);
        else if (rmMq.addListener) rmMq.addListener(rmFn);
        offs.push(function () {
          if (rmMq.removeEventListener) rmMq.removeEventListener("change", rmFn);
          else if (rmMq.removeListener) rmMq.removeListener(rmFn);
        });
      }

      /* ---------- 观察：尺寸 / 可见性 / DPR / 文档 ---------- */
      if (typeof ResizeObserver === "function") {
        var ro = new ResizeObserver(function (entries) {
          var now = performance.now();
          for (var i = 0; i < entries.length; i++) {
            var card = null;
            for (var k = 0; k < cards.length; k++) {
              if (cards[k].plot === entries[i].target) { card = cards[k]; break; }
            }
            if (!card) continue;
            if (!rafId) staticDraw(card, now);
          }
        });
        cards.forEach(function (c) { ro.observe(c.plot); });
        offs.push(function () { ro.disconnect(); });
      }

      if (typeof IntersectionObserver === "function") {
        var io = new IntersectionObserver(function (entries) {
          for (var i = 0; i < entries.length; i++) {
            for (var k = 0; k < cards.length; k++) {
              if (cards[k].wrap === entries[i].target) {
                cards[k].visible = entries[i].isIntersecting;
              }
            }
          }
          if (rafId && !anyActive()) stopLoop();
          else ensureLoop();
        });
        cards.forEach(function (c) { io.observe(c.wrap); });
        offs.push(function () { io.disconnect(); });
      } else {
        cards.forEach(function (c) { c.visible = true; });
      }

      function armDpr() {
        var dpr = window.devicePixelRatio || 1;
        if (dprMq) {
          try {
            if (dprMq.removeEventListener && dprFn) dprMq.removeEventListener("change", dprFn);
            else if (dprMq.removeListener && dprFn) dprMq.removeListener(dprFn);
          } catch (e) {}
        }
        dprMq = window.matchMedia ? window.matchMedia("(resolution: " + dpr + "dppx)") : null;
        if (!dprMq) return;
        dprFn = function () {
          var now = performance.now();
          for (var i = 0; i < cards.length; i++) {
            if (!rafId) staticDraw(cards[i], now);
          }
          armDpr();
        };
        if (dprMq.addEventListener) dprMq.addEventListener("change", dprFn);
        else if (dprMq.addListener) dprMq.addListener(dprFn);
      }
      armDpr();
      offs.push(function () {
        try {
          if (dprMq && dprMq.removeEventListener && dprFn) dprMq.removeEventListener("change", dprFn);
          else if (dprMq && dprMq.removeListener && dprFn) dprMq.removeListener(dprFn);
        } catch (e) {}
      });

      function onVis() {
        if (doc.hidden) stopLoop();
        else ensureLoop();
      }
      on(doc, "visibilitychange", onVis);

      /* ---------- 启动 ---------- */
      var now0 = performance.now();
      cards.forEach(function (c) {
        staticDraw(c, now0);
      });
      ensureLoop();

      return function () {
        stopLoop();
        offs.forEach(function (f) { f(); });
      };
    }

    return { mount: mount };
  })();

  /* ---------------- 关于：Identity, in lines. ---------------- */
  function renderAbout() {
    document.title = "关于 · ParamSpace";

    app.innerHTML =
      '<section class="id-study" id="idStudy" aria-label="ParamSpace — 量化线场">' +
        '<div class="id-cards"></div>' +
        '<footer class="id-foot">' +
          '<div class="id-facts">' +
            '<div class="id-fact"><span>projects</span><b>' + pad(posts.length) + "</b></div>" +
            '<div class="id-fact"><span>updated</span><b>' + fmtDate(posts[0].date) + "</b></div>" +
            '<div class="id-fact"><span>author</span><b>dannylam</b></div>' +
          "</div>" +
        "</footer>" +
      "</section>";

    var marks = [
      {
        word: "PARAM",
        seed: 3,
        scale: 0.92,
        bg: "transparent",
        ink: "#f1f0ec",
        detect: "#267dff"
      },
      {
        word: "SPACE",
        seed: 29,
        scale: 0.92,
        bg: "transparent",
        ink: "#c8f751",
        detect: "#1d4fd8"
      }
    ];
    var el = document.getElementById("idStudy");
    if (el) cleanups.push(IdentityField.mount(el, marks));
  }

  function renderNotFound() {
    document.title = "404 · ParamSpace";
    app.innerHTML =
      '<section class="page">' +
        '<p class="about-kicker">404 · not found</p>' +
        '<h1 class="about-title" style="margin-top:18px">EMPTY<span>PATH</span></h1>' +
        '<p class="post-lead">这个地址没有对应的项目，可能已经被移动或改名了。</p>' +
        '<p style="margin-top:26px"><a class="back" href="#/">← cd ..</a></p>' +
      "</section>";
  }

  /* ---------------- 进度条 ---------------- */
  function updateProgress() {
    if (location.hash.indexOf("#/post/") !== 0) {
      progress.style.width = "0%";
      return;
    }
    var doc = document.documentElement;
    var total = doc.scrollHeight - window.innerHeight;
    var ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
    progress.style.width = (ratio * 100).toFixed(2) + "%";
  }

  function onScroll(fn) {
    listen(window, "scroll", fn, { passive: true });
    listen(window, "resize", fn);
  }

  /* ---------------- 路由 ---------------- */
  function setNav(hash) {
    var isAbout = hash === "about";
    var isCli = hash === "cli";
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      var key = a.getAttribute("data-nav");
      a.classList.toggle(
        "is-active",
        (key === "about" && isAbout) || (key === "cli" && isCli) || (key === "home" && !isAbout && !isCli)
      );
    });
  }

  function route() {
    resetPage();

    var hash = location.hash.replace(/^#\/?/, "");
    var isHome = hash === "" || hash === "/";
    var isPost = hash.indexOf("post/") === 0;

    if (isPost) renderPost(hash.slice(5));
    else if (hash === "about") renderAbout();
    else if (hash === "cli") renderCli();
    else renderHome();

    setNav(hash);

    if (isHome && window.innerWidth < 900) document.body.classList.add("is-realm");

    var html = document.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;

    app.style.animation = "none";
    void app.offsetWidth;
    app.style.animation = "";

    updateProgress();
  }

  window.addEventListener("hashchange", route);
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("resize", function () {
    var isHome = location.hash === "" || location.hash === "#/" || location.hash === "#";
    if (isHome && window.innerWidth < 900) document.body.classList.add("is-realm");
    else document.body.classList.remove("is-realm");
  });

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  route();
})();
