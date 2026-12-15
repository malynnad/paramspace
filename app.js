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

  /* ---------------- 关于 ---------------- */
  function renderAbout() {
    document.title = "关于 · ParamSpace";

    app.innerHTML =
      '<section class="page">' +
        '<p class="about-kicker">$ cat about.txt</p>' +
        '<header class="about-head">' +
          '<h1 class="about-title">PARAM<span>SPACE</span></h1>' +
          '<p class="about-kicker">AI · TOOLS · OPEN SOURCE</p>' +
        "</header>" +
        '<div class="about-body">' +
          "<div>" +
            '<p class="big">这里收录三类东西：真正会每天打开的 AI 工具、自己部署过才敢推荐的开源项目、以及让页面变好看的设计与前端资源。</p>' +
            "<p>不追热点，也不做「一百个神器」式的清单。每个项目会写清楚它解决什么问题、哪里做得讲究、以及什么情况下其实不值得用。</p>" +
            "<p>站点有两种样子：桌面上是一条命令行般的索引，左边列表、右边预览；手机上则把同一批项目打散成深色星域里的碎片，能拖动、能点开。两种形态共享同一份数据，没有任何框架与构建。</p>" +
          "</div>" +
          '<div class="facts">' +
            '<div class="fact"><span>projects</span><b>' + pad(posts.length) + "</b></div>" +
            '<div class="fact"><span>updated</span><b>' + fmtDate(posts[0].date) + "</b></div>" +
            '<div class="fact"><span>stack</span><b>HTML/CSS/JS</b></div>' +
            '<div class="fact"><span>dependencies</span><b>0</b></div>' +
            '<div class="fact"><span>author</span><b>dannylam</b></div>' +
          "</div>" +
        "</div>" +
      "</section>";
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
