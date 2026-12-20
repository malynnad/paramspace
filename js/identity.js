/* ============================================================
   identity.js — 关于页的量化线场
   一次采样 → 60×60 亮度表 → 噪声漂移 / 指针弹簧 / 检测框
   无依赖：Canvas 2D + Path2D，仅初始化时读取一次像素
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  var GRID = 60;
  var COLS_COMPACT = 220;
  var SEGS = 30;
  var SEGS_N = GRID * SEGS;
  /* 检测场分辨率：与线场网格解耦，紧凑模式也沿用这套坐标 */
  var W_FIELD = GRID;
  var H_FIELD = SEGS * 2;
  var SS = 5;
  var SCRATCH = GRID * SS;
  var CUTS = [0.1, 0.36, 0.84];
  /* 紧凑模式（嵌在字标里）：色阶更高更细，避免小带高下糊成色块 */
  var CUTS_COMPACT = [0.18, 0.5, 0.9];
  var LEVEL_W_COMPACT = 1;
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

  /* ---------------- 紧凑模式：按目标框反推字号，让字标正好铺满 ---------------- */
  function fitCompact(card, mark) {
    /* 紧凑模式：网格按目标框铺满，横向列数固定，纵向行数跟着宽高比走 */
    var fw = card.fit.w > 0 ? card.fit.w : 1;
    var fh = card.fit.h > 0 ? card.fit.h : PLOT_ASPECT;
    var cols = COLS_COMPACT;
    var rows = clampInt(Math.round((cols * fh) / fw), 4, 400);
    card.mainCols = cols;
    card.mainRows = rows;
    card.cuts = CUTS_COMPACT;
    card.levelW = LEVEL_W_COMPACT;
    card.colW = 0;
    card.cells = card.mainCols * card.mainRows;
    var cells = card.mainCols * card.mainRows;
    card.segVals = new Float32Array(cells);
    card.ox = new Float32Array(cells);
    card.oy = new Float32Array(cells);
    card.vx = new Float32Array(cells);
    card.vy = new Float32Array(cells);
    card.tgtX = new Float32Array(cells);
    card.tgtY = new Float32Array(cells);

    try {
      card.table = sampleTableInto(mark, rows, cols, {
        font: mark.font,
        words: mark.words,
        spacing: mark.spacing,
        aspect: fw / fh
      });
    } catch (e) {
      /* 保留原表，绘制时按行取模 */
    }
  }

  function clampInt(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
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

  /* 采样到指定行数；紧凑模式用它把字标压成一条横带。
     font 传页面实际使用的字体，字形才和真实字标对得上；行高也由调用方给定 */
  function sampleTableInto(mark, rows, cols, opt) {
    opt = opt || {};
    var cv = document.createElement("canvas");
    cv.width = SCRATCH;
    cv.height = SCRATCH;
    var ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, SCRATCH, SCRATCH);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = opt.font || "900 200px Arial, Helvetica, sans-serif";
    if (opt.spacing && "letterSpacing" in ctx) {
      /* 浏览器支持时才生效；不支持就按默认字距，盒子会略宽 */
      try { ctx.letterSpacing = opt.spacing; } catch (e) { /* 忽略 */ }
    }

    /* 逐词量宽；整句放不进可用比例就按词折行，取更贴近框的一组 */
    var words = (opt.words && opt.words.length ? opt.words : [opt.text || mark.word]).slice();
    var wordW = words.map(function (w) { return ctx.measureText(w).width; });
    var spaceW = ctx.measureText(" ").width;
    var capsH = 144;
    var lineGap = 0.18;
    var aspect = opt.aspect > 0 ? opt.aspect : PLOT_ASPECT;

    function lineText(from, to) {
      return words.slice(from, to).join(" ");
    }
    function lineWidth(from, to) {
      var w = 0;
      for (var k = from; k < to; k++) w += wordW[k];
      return w + spaceW * (to - from - 1);
    }
    function blockOf(cuts) {
      var widest = 0;
      for (var k = 0; k + 1 < cuts.length; k++) {
        widest = Math.max(widest, lineWidth(cuts[k], cuts[k + 1]));
      }
      var n = cuts.length - 1;
      return { w: widest, h: n * capsH + (n - 1) * capsH * lineGap, n: n };
    }
    /* 候选排法：一行放完，或每个词各占一行；取更贴近可用比例的一组 */
    var candidates = [[0, words.length]];
    for (var gi = 0; gi < words.length; gi++) candidates.push([gi, gi + 1]);
    var best = null, bestErr = Infinity;
    for (var s = 0; s < candidates.length; s++) {
      var cuts = [];
      var step = candidates[s][1] - candidates[s][0];
      for (var q = 0; q < words.length; q += step) {
        cuts.push(q);
        cuts.push(Math.min(words.length, q + step));
      }
      var b2 = blockOf(cuts);
      var err = Math.abs(Math.log(b2.w / b2.h / aspect));
      if (err < bestErr) {
        bestErr = err;
        best = { cuts: cuts, block: b2 };
      }
    }
    var rowsText = [];
    for (var c2 = 0; c2 + 1 < best.cuts.length; c2++) {
      rowsText.push(lineText(best.cuts[c2], best.cuts[c2 + 1]));
    }
    var widestW = best.block.w;
    var blockH = best.block.h;

    /* 等比缩放到框内（contain）：不变形，也不裁切 */
    /* 按一条真实边来拟合：横向要么受宽约束，要么受高约束，
       否则字标只占到可用框的一半甚至更少 */
    var targetW = SCRATCH * 0.92;
    var targetH = SCRATCH * (SCRATCH / aspect) * 0.94;
    if (targetH > SCRATCH * 0.92) {
      targetH = SCRATCH * 0.92;
      targetW = Math.min(targetW, targetH * aspect);
    }
    var scale = Math.min(targetW / widestW, targetH / blockH);
    var drawW = widestW * scale;
    var drawH = blockH * scale;
    var boxW = Math.max(4, Math.round(drawW));
    var boxH = Math.max(4, Math.round(drawH));
    var top = clampInt(Math.round((SCRATCH - boxH) / 2), 0, SCRATCH - boxH);
    var left = clampInt(Math.round((SCRATCH - boxW) / 2), 0, SCRATCH - 1);

    var lineStep = (capsH + capsH * lineGap) * scale;
    for (var t2 = 0; t2 < rowsText.length; t2++) {
      var lw = lineWidth(best.cuts[t2], best.cuts[t2 + 1]) * scale;
      ctx.save();
      ctx.translate(
        SCRATCH / 2 + (lw - boxW) / 2,
        top + t2 * lineStep + (capsH * scale) / 2
      );
      ctx.scale(scale, scale);
      ctx.fillText(rowsText[t2], 0, 0);
      ctx.restore();
    }

    var img = ctx.getImageData(0, 0, SCRATCH, SCRATCH).data;

    /* 每个格子按它覆盖的真实面积取平均：格子只有一两个像素宽时，
       格子中心那一个采样点很容易落在字母腹腔里，只剩竖条纹。
       这里按整数像素边界累加整行前缀和，格子再窄也能拿到覆盖率。 */
    var stride = SCRATCH + 1;
    var prefix = new Float32Array(stride * stride);
    for (var py = 0; py < SCRATCH; py++) {
      var s = 0;
      var out = (py + 1) * stride;
      var prev = py * stride;
      prefix[out] = prefix[prev];
      for (var px = 0; px < SCRATCH; px++) {
        var o = (py * SCRATCH + px) * 4;
        s += 0.2126 * img[o] + 0.7152 * img[o + 1] + 0.0722 * img[o + 2];
        prefix[out + px + 1] = prefix[prev + px + 1] + s;
      }
    }
    var table = new Float32Array(cols * rows);
    var rowPx = boxH / rows;
    var cW = boxW / cols;
    for (var r = 0; r < rows; r++) {
      var y0 = top + r * rowPx;
      var y1 = y0 + rowPx;
      var ry0 = clampInt(Math.floor(y0), 0, SCRATCH);
      var ry1 = clampInt(Math.ceil(y1), 0, SCRATCH);
      for (var c = 0; c < cols; c++) {
        var x0 = left + c * cW;
        var x1 = x0 + cW;
        var rx0 = clampInt(Math.floor(x0), 0, SCRATCH);
        var rx1 = clampInt(Math.ceil(x1), 0, SCRATCH);
        if (rx1 <= rx0 || ry1 <= ry0) {
          var mx = clampInt(Math.round(x0 + cW * 0.5), 0, SCRATCH - 1);
          var my = clampInt(Math.round(y0 + rowPx * 0.5), 0, SCRATCH - 1);
          var mi = (my * SCRATCH + mx) * 4;
          table[r * cols + c] =
            (0.2126 * img[mi] + 0.7152 * img[mi + 1] + 0.0722 * img[mi + 2]) / 255;
          continue;
        }
        var area = (x1 - x0) * (y1 - y0);
        var sum =
          prefix[ry1 * stride + rx1] - prefix[ry1 * stride + rx0] -
          prefix[ry0 * stride + rx1] + prefix[ry0 * stride + rx0];
        if (area <= 0) area = (rx1 - rx0) * (ry1 - ry0);
        table[r * cols + c] = clamp(sum / (area * 255), 0, 1);
      }
    }
    cv.width = 0;
    cv.height = 0;
    return table;
  }

  /* ---------------- 挂载 ---------------- */
  function mount(root, marks) {
    var doc = document;
    var cardsHost = root.querySelector(".id-cards, .id-fields");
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
      /* 紧凑模式：每个字标只占自己那一行，top 直接给像素偏移 */
      if (mark.slot != null || mark.fit) wrap.className += " is-slot";
      wrap.setAttribute(
        "style",
        "--card-det:" + mark.detect +
          (mark.aspect ? ";--id-aspect:" + mark.aspect : "") +
          (mark.band ? ";--id-band:" + mark.band + "px" : "") +
          (mark.top != null ? ";--id-top:" + mark.top + (mark.slot != null || mark.fit ? "px" : "%") : "")
      );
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
        compact: !!(mark.slot != null && mark.fit),
        fit: mark.fit || null,
        mainCols: GRID,
        mainRows: SEGS,
        wrap: wrap,
        el: cardEl,
        plot: wrap.querySelector(".id-plot"),
        canvas: cv,
        ctx: cv.getContext("2d"),
        table: null,
        cells: SEGS_N,
        cuts: CUTS,
        levelW: 0,
        segVals: new Float32Array(SEGS_N),
        ox: new Float32Array(SEGS_N),
        oy: new Float32Array(SEGS_N),
        vx: new Float32Array(SEGS_N),
        vy: new Float32Array(SEGS_N),
        tgtX: new Float32Array(SEGS_N),
        tgtY: new Float32Array(SEGS_N),
        means: new Float32Array(W_FIELD * H_FIELD),
        field: new Float32Array(W_FIELD * H_FIELD),
        sat: new Float64Array((W_FIELD + 1) * (H_FIELD + 1)),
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

      if (card.compact) fitCompact(card, mark);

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
      /* 紧凑模式（嵌在标题里）直接收尾，不要塞一整段提示把标题撑开 */
      if (!root.classList.contains("is-compact")) {
        cardsHost.innerHTML =
          '<p class="id-fallback">The line field could not be sampled in this browser.</p>';
      }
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
        var ix = card.impX, iy = card.impY;
        if (card.compact) {
          /* 圆点矩阵：按实际行列算位移目标，靠近指针的点向外让开 */
          var reach = Math.min(colW, rowH) * 2.6;
          var cCols = card.mainCols, cRows = card.mainRows;
          for (var rr = 0; rr < cRows; rr++) {
            var cy0 = (rr + 0.5) * rowH;
            for (var cc = 0; cc < cCols; cc++) {
              var idc = rr * cCols + cc;
              var cx0 = (cc + 0.5) * colW;
              var ddx = cx0 - ix, ddy = cy0 - iy;
              var dd = Math.sqrt(ddx * ddx + ddy * ddy);
              if (dd > 0.001 && dd < reach) {
                var inf = 1 - dd / reach;
                var mag2 = inf * inf * pulse * reach * 0.85;
                tx[idc] = (ddx / dd) * mag2;
                ty[idc] = (ddy / dd) * mag2;
              } else {
                tx[idc] = 0;
                ty[idc] = 0;
              }
            }
          }
        } else {
          var R = card.cssW / 4;
          var cols = card.mainCols;
          for (var j = 0; j < SEGS; j++) {
            var ry = (j * 2 + 1) * rowH;
            for (var c = 0; c < cols; c++) {
              var idx = j * cols + c;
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
      }
      var steps = Math.min(4, Math.max(1, Math.ceil(dt / (1 / 30))));
      var h = dt / steps;
      var free = pulse === 0;
      var cells = card.cells;
      for (var s = 0; s < steps; s++) {
        for (var i = 0; i < cells; i++) {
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
      card.colW = cssW / card.mainCols;
      card.rowH = cssH / card.mainRows;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      var colW = card.colW, rowH = card.rowH;
      var cell = Math.min(rowH, colW);
      /* 紧凑模式：整块由单元格小圆点组成，亮度决定点径，指针靠近时向四周让开 */
      if (card.compact) {
        drawDots(card, colW, rowH);
        return;
      }
      var segH = 2 * rowH - 0.7;
      var cuts = card.cuts;
      var table = card.table, segVals = card.segVals;
      var ox = card.ox, oy = card.oy;
      var seed = card.mark.seed;
      var t = card.elapsed;
      var cols = card.mainCols;
      var rows = card.mainRows * 2;
      var rowStride = cols;
      var nyStep = (rows / SEGS) * 0.16;
      var nySeed = cols / GRID;
      var paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      for (var j = 0; j < SEGS; j++) {
        var yTop = j * 2 * rowH + 0.35;
        var ny = (j * 2 + 1) * nyStep - t * 0.17;
        var r0 = (j * 2) % rows;
        var r1 = (j * 2 + 1) % rows;
        for (var c = 0; c < cols; c++) {
          var idx = j * cols + c;
          var L = (table[r0 * rowStride + c] + table[r1 * rowStride + c]) * 0.5;
          var nz = noise2D(c * 0.15 * nySeed + seed, ny);
          var adj = L * 0.94 + nz * 0.12 * (0.25 + L * 0.75);
          segVals[idx] = adj;
          var lvl = adj < cuts[0] ? 0 : adj < cuts[1] ? 1 : adj < cuts[2] ? 2 : 3;
          var x = (c + 0.5) * colW + ox[idx];
          var y0 = yTop + oy[idx];
          var p = paths[lvl];
          p.moveTo(x, y0);
          p.lineTo(x, y0 + segH);
        }
      }
      ctx.lineCap = "butt";
      ctx.strokeStyle = card.inkStr;
      ctx.globalCompositeOperation = "source-over";
      for (var l = 0; l < 4; l++) {
        ctx.globalAlpha = LEVEL_O[l];
        ctx.lineWidth = card.levelW || LEVEL_W[l] * cell / 5.25;
        ctx.stroke(paths[l]);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    /* ---------- 圆点矩阵：每格一个点，亮度决定点径 ---------- */
    function drawDots(card, colW, rowH) {
      var ctx = card.ctx;
      var table = card.table, segVals = card.segVals;
      var ox = card.ox, oy = card.oy;
      var cols = card.mainCols, rows = card.mainRows;
      if (!table) return;
      var cell = Math.min(colW, rowH);
      var seed = card.mark.seed;
      var t = card.elapsed;
      /* 屏幕上很小的点用方块更实，稍大一点再用圆 */
      var round = cell > 2.4;
      var fill = new Path2D();
      var square = new Path2D();
      for (var r = 0; r < rows; r++) {
        var base = r * cols;
        for (var c = 0; c < cols; c++) {
          var idx = base + c;
          var L = table[idx];
          if (L < 0.16) {
            segVals[idx] = L;
            continue;
          }
          var nz = noise2D(c * 0.08 + seed, r * 0.08 - t * 0.12);
          var rad = cell * (0.16 + L * 0.3) * (0.92 + nz * 0.16);
          if (rad < 0.3) continue;
          segVals[idx] = L;
          var x = (c + 0.5) * colW + ox[idx];
          var y = (r + 0.5) * rowH + oy[idx];
          if (round) {
            if (rad < 1.2) {
              square.moveTo(x - rad, y - rad);
              square.lineTo(x + rad, y - rad);
              square.lineTo(x + rad, y + rad);
              square.lineTo(x - rad, y + rad);
              square.closePath();
            } else {
              fill.moveTo(x + rad, y);
              fill.arc(x, y, rad, 0, 6.283185307179586);
            }
          } else {
            square.moveTo(x - rad, y - rad);
            square.lineTo(x + rad, y - rad);
            square.lineTo(x + rad, y + rad);
            square.lineTo(x - rad, y + rad);
            square.closePath();
          }
        }
      }
      ctx.fillStyle = card.inkStr;
      ctx.globalAlpha = 0.95;
      ctx.fill(fill);
      ctx.globalAlpha = 0.8;
      ctx.fill(square);
      ctx.globalAlpha = 1;
    }

    /* ---------- 检测：SAT 评分 7×7 窗，NMS，最多 3 个目标 ---------- */
    function deposit(field, v, x, y) {
      var x0 = Math.floor(x), y0 = Math.floor(y);
      var fx = x - x0, fy = y - y0;
      var maxX = W_FIELD - 1, maxY = H_FIELD - 1;
      var xa = x0 < 0 ? 0 : x0 > maxX ? maxX : x0;
      var xb = x0 + 1 < 0 ? 0 : x0 + 1 > maxX ? maxX : x0 + 1;
      var ya = y0 < 0 ? 0 : y0 > maxY ? maxY : y0;
      var yb = y0 + 1 < 0 ? 0 : y0 + 1 > maxY ? maxY : y0 + 1;
      var w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy);
      var w01 = (1 - fx) * fy, w11 = fx * fy;
      field[ya * W_FIELD + xa] += v * w00;
      field[ya * W_FIELD + xb] += v * w10;
      field[yb * W_FIELD + xa] += v * w01;
      field[yb * W_FIELD + xb] += v * w11;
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
      if (card.compact) {
        card.slots.length = 0;
        return;
      }
      var dtScan = Math.max(0.016, (now - card.lastScan) / 1000);
      card.lastScan = now;
      var field = card.field;
      field.fill(0);
      var colW = card.colW || 1, rowH = card.rowH || 1;
      var segVals = card.segVals, ox = card.ox, oy = card.oy;
      for (var j = 0; j < SEGS; j++) {
        for (var c = 0; c < card.mainCols; c++) {
          var idx = j * card.mainCols + c;
          var v = segVals[idx];
          var gx = ((c + 0.5) * colW + ox[idx]) / card.cssW * W_FIELD - 0.5;
          var dy = oy[idx] / rowH;
          deposit(field, v, gx, j * 2 + 0.5 + dy);
        }
      }

      var sat = card.sat;
      var W = W_FIELD + 1;
      for (var r = 1; r <= H_FIELD; r++) {
        var rowSum = 0;
        var frow = (r - 1) * W_FIELD;
        var srow = r * W;
        var prow = (r - 1) * W;
        for (var q = 1; q <= W_FIELD; q++) {
          rowSum += field[frow + q - 1];
          sat[srow + q] = sat[prow + q] + rowSum;
        }
      }

      var means = card.means;
      var best = 0;
      for (var cy = 3; cy <= H_FIELD - 4; cy++) {
        for (var cx = 3; cx <= W_FIELD - 4; cx++) {
          var y0 = cy - 3, y1 = cy + 4, x0 = cx - 3, x1 = cx + 4;
          var sum =
            sat[y1 * W + x1] - sat[y0 * W + x1] - sat[y1 * W + x0] + sat[y0 * W + x0];
          var mean = sum / 49;
          means[cy * W_FIELD + cx] = mean;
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
      for (var cy2 = 3; cy2 <= H_FIELD - 4; cy2++) {
        for (var cx2 = 3; cx2 <= W_FIELD - 4; cx2++) {
          var m2 = means[cy2 * W_FIELD + cx2];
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
      var gx = card.cssW / W_FIELD;
      var gy = card.cssH / H_FIELD;

      ctx.strokeStyle = card.detStr;
      ctx.lineWidth = 1;
      for (i = 0; i < slots.length - 1; i++) {
        var a = slots[i], b = slots[i + 1];
        var al = Math.min(a.alpha, b.alpha);
        if (al <= 0.01) continue;
        ctx.globalAlpha = al * 0.8;
        ctx.beginPath();
        ctx.moveTo((a.cx + 0.5) * gx, (a.cy + 0.5) * gy);
        ctx.lineTo((b.cx + 0.5) * gx, (b.cy + 0.5) * gy);
        ctx.stroke();
      }

      var corner = Math.max(3, Math.min(gx, gy) * 2.2);
      for (i = 0; i < slots.length; i++) {
        var s = slots[i];
        if (s.alpha <= 0.01) continue;
        var px = (s.cx + 0.5) * gx;
        var py = (s.cy + 0.5) * gy;
        var bx = px - 4.5 * gx;
        var by = py - 4.5 * gy;
        var bw = 9 * gx;
        var bh = 9 * gy;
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
        var fs = Math.max(8, Math.min(10, gy * 1.8));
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

  PS.IdentityField = { mount: mount };
})();
