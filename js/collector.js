/* ============================================================
   collector.js — 收藏栏目
   首页索引（桌面桌面版 + 手机球体）+ 收藏详情页
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  /* 手机端：图片贴在球面上，可无限旋转 */
  var TILE_TOTAL = 15;
  var MOBILE_BREAK = 900;

  /* ---------------- 首页 ---------------- */

  function renderHome() {
    var list = PS.collector;

    if (!list.length) {
      PS.app.innerHTML = PS.emptyState("collector", "还没收东西", "先把值得看的工具和资源收进来。");
      return;
    }

    document.title = "ParamSpace · 我收藏的工具与开源项目";

    var pad = PS.pad;
    var esc = PS.esc;
    var fmtDate = PS.fmtDate;

    var rows = list
      .map(function (p, i) {
        return (
          '<a class="row' + (i === 0 ? " is-active" : "") + '" href="#/collector/' + p.slug + '" data-i="' + i + '">' +
            '<span class="num">' + pad(i + 1) + "</span>" +
            '<span class="name">' + esc(PS.shortTitle(p.title)) + "</span>" +
            '<span class="type">' + esc(p.tag) + "</span>" +
            '<span class="stack">' + esc(p.stack) + "</span>" +
            '<span class="date">' + fmtDate(p.date) + "</span>" +
            '<span class="go">↗</span>' +
          "</a>"
        );
      })
      .join("");

    var tiles = "";
    for (var t = 0; t < TILE_TOTAL; t++) {
      var tp = list[t % list.length];
      tiles +=
        '<a class="tile" href="#/collector/' + tp.slug + '" data-i="' + t + '">' +
          '<img src="' + esc(tp.img) + '" alt="" draggable="false" loading="lazy">' +
          '<span class="tile-name">' + esc(PS.shortTitle(tp.title)) + "</span>" +
        "</a>";
    }

    var workList = list
      .map(function (p, i) {
        return (
          '<a class="work-item" href="#/collector/' + p.slug + '">' +
            '<span class="work-num">' + pad(i + 1) + " / " + pad(list.length) + " · " + esc(p.tag) + "</span>" +
            '<span class="work-shot"><img src="' + esc(p.img) + '" alt="" draggable="false" loading="lazy"></span>' +
            '<span class="work-info"><b>' + esc(PS.shortTitle(p.title)) + "</b><em>" + p.minutes + " min read</em></span>" +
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

    var first = list[0];

    PS.app.innerHTML =
      '<div class="desk">' +
        '<section class="desk-main">' +
          '<p class="cmdline"><span class="sym">➜</span><span class="path">~/collector</span> paramspace ls --all</p>' +
          '<div class="masthead-line" id="mastheadField">' +
            '<h1 class="masthead">PARAM<br><span>SPACE</span></h1>' +
            '<div class="masthead-field" aria-hidden="true"><div class="id-study is-compact"><div class="id-fields"></div></div></div>' +
          "</div>" +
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
            '<img id="shotImg" src="' + esc(first.img) + '" alt="" />' +
            '<span class="shot-tag" id="shotTag">case 01 · ' + esc(first.tag) + "</span>" +
          "</div>" +
          '<div class="preview-meta"><span><b id="shotName">' + esc(PS.shortTitle(first.title)) + "</b></span>" +
            '<span id="shotStack">' + esc(first.stack) + '</span><span id="shotDate">' + fmtDate(first.date) + "</span></div>" +
          '<div class="preview-text" id="shotText"><p class="preview-excerpt" id="shotExcerpt">' + first.excerpt + "</p></div>" +
          '<a class="preview-open" id="shotOpen" href="#/collector/' + first.slug + '">open case study ↗</a>' +
          '<p class="preview-tip">命令行输入 <code>help</code> 获得帮助。</p>' +
        "</aside>" +
      "</div>" +

      '<div class="realm" id="realm" aria-label="收藏碎片画布">' +
        '<div class="matrix-bg" id="matrixBg" aria-hidden="true">' + matrix + '<span class="matrix-glow"></span></div>' +
        '<div class="realm-vignette"></div>' +
        '<div class="globe" id="globe"><div class="globe-inner" id="globeInner">' + tiles + "</div></div>" +
        '<div class="work-list" id="workList">' + workList + "</div>" +
        '<div class="realm-hud">' +
          '<p class="realm-index">' + pad(list.length) + " collected · infinite globe" + "</p>" +
        "</div>" +
        '<button class="mode-btn" id="modeToggle" type="button" aria-label="切换到列表模式" aria-pressed="false">' +
          '<span class="ps-loader" aria-hidden="true">' +
            '<span class="ps-sq"></span><span class="ps-sq"></span><span class="ps-sq"></span>' +
            '<span class="ps-sq"></span><span class="ps-sq"></span><span class="ps-sq"></span>' +
            '<span class="ps-sq"></span><span class="ps-sq"></span><span class="ps-sq"></span>' +
          "</span>" +
        "</button>" +
      "</div>";

    bindDesk();
    bindMastheadField();
    PS.mountShell("shell", "shellInput", "shellOut");
    bindGlobe();
  }

  /* 把首页的量化线场缩进 PARAM / SPACE 两个字标背后 */
  function bindMastheadField() {
    var host = document.getElementById("mastheadField");
    if (!host || !PS.IdentityField) return;

    var fields = host.querySelector(".id-fields");
    var title = host.querySelector(".masthead");
    if (!fields || !title) return;

    var stopField = null;
    var lastKey = "";

    function remountIfChanged() {
      if (measureKey() === lastKey) return;
      mountField();
    }

    function measureKey() {
      var t = glyphBoxes();
      return Math.round(t.width) + "x" + Math.round(t.capsH) + "x" + Math.round(t.band);
    }

    function rangeBox(node) {
      if (!node) return { width: 0, height: 0 };
      var rg = document.createRange();
      rg.selectNodeContents(node);
      return rg.getBoundingClientRect();
    }

    /* 真实字形框：line-height 和负字距会让 span 的盒子比字形高出一截，
       直接量 span 会把 SPACE 挤出标题容器，线场整块错位 */
    function glyphBoxes() {
      var span = title.querySelector("span");
      var node = span.firstChild;
      var width = 0;
      if (node && node.nodeType === 3) {
        var range = document.createRange();
        range.selectNodeContents(node);
        width = range.getBoundingClientRect().width;
      }
      var cs = window.getComputedStyle(title);
      /* 字号 + 负字距 → 两行字标的视觉宽度，CSS 里的 --mh-width 也按这个比例 */
      var fsNow = parseFloat(cs.fontSize) || 0;
      var lsNow = parseFloat(cs.letterSpacing) || 0;
      var ratio = (7 * 0.7222 + 5 * 0.6667 - 10 * (lsNow / (fsNow || 1))) / 7;
      if (ratio > 0) host.parentNode.style.setProperty("--mh-width", ratio.toFixed(3) + "em");
      var fs = parseFloat(cs.fontSize) || 0;
      var lh = parseFloat(cs.lineHeight);
      if (!(lh > 0)) lh = fs ? fs : 0;
      var box = host.getBoundingClientRect();
      width = Math.round(width || box.width);
      /* 量字形本身：跳开 line-height 和几乎不可见的文字，盒子会和视觉高度对不上 */
      var capsH = Math.round(rangeBox(span.firstChild).height || span.getBoundingClientRect().height);
      /* 两行字标之间的基线距离 */
      var pitch = Math.round(lh || capsH * 0.86);
      /* 字标行只占 pitch + capsH；shell 输入框上方那块留白也一并让给矩阵 */
      var shell = host.parentNode.querySelector(".shell");
      var gap = 0;
      if (shell) {
        var sTop = shell.getBoundingClientRect().top;
        gap = Math.max(0, Math.round(sTop - box.top) - Math.round(pitch + capsH));
      }
      var totalH = Math.round(pitch + capsH) + gap;
      /* 采样时用同一个字体族，字宽比例才能和真实字标对上 */
      var font = [cs.fontStyle, cs.fontWeight, "200px", cs.fontFamily].join(" ");
      return {
        width: width,
        capsH: capsH,
        pitch: pitch,
        band: totalH,
        totalH: totalH,
        gap: gap,
        spacing: (parseFloat(cs.letterSpacing) || 0).toFixed(2) + "px",
        font: font
      };
    }

    function mountField() {
      if (stopField) stopField();
      stopField = null;
      /* 重排时清掉上一轮的卡片，避免重叠 */
      fields.textContent = "";

      var g = glyphBoxes();
      if (g.width < 40 || g.capsH < 20 || g.band < 40) return;

      /* 矩阵铺满整块：两行字标 + shell 上方留白 */
      host.style.setProperty("--mh-band", g.band + "px");
      /* 卡片挂载时就拿到最终尺寸，布局首帧不会按默认宽高比量错 */
      fields.style.setProperty("--mh-band", g.band + "px");

      stopField = PS.IdentityField.mount(host, [
        {
          word: "PARAM SPACE",
          text: "PARAM SPACE",
          font: g.font,
          spacing: g.spacing,
          seed: 3,
          mode: "dots",
          sizing: "fit",
          slot: 0,
          fit: { w: g.width, h: g.band },
          bg: "transparent",
          ink: "#f1f0ec",
          detect: "#267dff"
        }
      ]);
      var desk = host.closest(".desk");
      desk.classList.add("is-field-on");
      desk.classList.add("is-dots");
      lastKey = measureKey();
    }

    mountField();

    /* 字号随视口缩放，量到的字标尺寸变了才需要重挂，否则带子和字形会错位 */
    var frame = 0;
    PS.listen(window, "resize", function () {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        remountIfChanged();
      });
    });
    PS.onCleanup(function () {
      if (frame) cancelAnimationFrame(frame);
      if (stopField) stopField();
    });
  }

  function bindDesk() {
    var app = PS.app;
    var list = PS.collector;
    var shot = document.getElementById("shot");
    var shotImg = document.getElementById("shotImg");
    var shotTag = document.getElementById("shotTag");
    var shotName = document.getElementById("shotName");
    var shotStack = document.getElementById("shotStack");
    var shotDate = document.getElementById("shotDate");
    var shotExcerpt = document.getElementById("shotExcerpt");
    var shotOpen = document.getElementById("shotOpen");
    var shotText = document.getElementById("shotText");
    var preview = app.querySelector(".preview");
    var rows = Array.prototype.slice.call(app.querySelectorAll(".row"));

    if (!shot || !preview) return;

    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var track = window.matchMedia("(hover: hover)").matches && !calm;
    var current = 0;
    var swapTimer = 0;

    function select(i, animate) {
      var p = list[i];
      if (!p) return;
      if (i === current && animate) return;
      current = i;
      shot.classList.remove("is-on");
      var img = new Image();
      img.onload = function () {
        shotImg.src = p.img;
        shotImg.alt = p.title;
        requestAnimationFrame(function () { shot.classList.add("is-on"); });
      };
      img.src = p.img;
      if (!animate) {
        fill(p, i);
        shotText.classList.remove("swap");
        return;
      }
      /* 文字先下沉淡出，再换内容上浮回来 */
      shot.classList.add("swap");
      shotText.classList.add("swap");
      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = 0;
      }
      swapTimer = setTimeout(function () {
        swapTimer = 0;
        fill(p, i);
        requestAnimationFrame(function () {
          shot.classList.remove("swap");
          shotText.classList.remove("swap");
        });
      }, 110);
    }

    function fill(p, i) {
      shotTag.textContent = "case " + PS.pad(i + 1) + " · " + p.tag;
      shotName.textContent = PS.shortTitle(p.title);
      shotStack.textContent = p.stack;
      shotDate.textContent = PS.fmtDate(p.date);
      shotExcerpt.textContent = p.excerpt;
      shotOpen.href = "#/collector/" + p.slug;
    }

    rows.forEach(function (row) {
      var i2 = Number(row.getAttribute("data-i"));
      row.addEventListener("mouseenter", function () { select(i2, track); });
      row.addEventListener("focus", function () { select(i2, false); });
    });

    if (track) {
      PS.onCleanup(function () {
        if (swapTimer) clearTimeout(swapTimer);
      });
    }
  }

  /* ---------------- 手机球体 ---------------- */

  function bindGlobe() {
    var realm = document.getElementById("realm");
    var inner = document.getElementById("globeInner");
    if (!realm || !inner) return;

    var tiles = Array.prototype.slice.call(inner.querySelectorAll(".tile"));
    var n = tiles.length;
    if (!n) return;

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
      if (window.innerWidth >= MOBILE_BREAK || document.hidden) return;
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

      if (matrixBg) {
        matrixBg.style.transform =
          "translate3d(" + (-yaw * 0.45).toFixed(1) + "px," + (pitch * 0.3).toFixed(1) + "px,0)";
      }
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

    PS.listen(window, "resize", measure);
    PS.listen(realm, "pointerdown", onDown, { passive: true });
    PS.listen(window, "pointermove", onMove, { passive: true });
    PS.listen(window, "pointerup", onUp);
    PS.listen(window, "pointercancel", onUp);
    PS.listen(realm, "click", onClickCapture, true);
    PS.onCleanup(function () {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    });
  }

  /* ---------------- 收藏详情 ---------------- */

  function renderCollectorPost(slug) {
    var list = PS.collector;
    var post = PS.findBy(list, slug);
    if (!post) return PS.renderNotFound();

    var i = list.indexOf(post);
    var newer = list[i - 1];
    var older = list[i + 1];
    var pad = PS.pad;
    var esc = PS.esc;

    document.title = post.title + " · ParamSpace";

    var nav =
      '<nav class="post-nav">' +
        (newer
          ? '<a href="#/collector/' + newer.slug + '"><span class="label">← prev</span><span class="name">' + esc(newer.title) + "</span></a>"
          : '<a href="#/"><span class="label">← back</span><span class="name">全部收藏</span></a>') +
        (older
          ? '<a class="next" href="#/collector/' + older.slug + '"><span class="label">next →</span><span class="name">' + esc(older.title) + "</span></a>"
          : '<a class="next" href="#/"><span class="label">end →</span><span class="name">全部收藏</span></a>') +
      "</nav>";

    PS.app.innerHTML =
      '<article class="page">' +
        '<a class="back" href="#/">← cd ..</a>' +
        '<div class="post-meta">' +
          '<span class="tag">' + esc(post.tag) + "</span>" +
          "<span>No. " + pad(i + 1) + "</span>" +
          "<span>" + PS.fmtDate(post.date) + "</span>" +
          "<span>" + post.minutes + " min read</span>" +
        "</div>" +
        '<h1 class="post-title">' + post.title + "</h1>" +
        '<p class="post-lead">' + post.excerpt + "</p>" +
        (post.img ? '<figure class="post-shot"><img src="' + esc(post.img) + '" alt="' + esc(post.title) + '"></figure>' : "") +
        '<div class="prose">' + post.body + "</div>" +
        nav +
      "</article>";

    PS.onScroll(PS.updateProgress);
    PS.updateProgress();
  }

  PS.renderHome = renderHome;
  PS.renderCollectorPost = renderCollectorPost;
})();
