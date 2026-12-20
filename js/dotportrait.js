/* ============================================================
   dotportrait.js — 点阵人像
   一次采样 → 亮度网格 → 每格一个点（大小随亮度、带噪声漂移）
   指针靠近时点会轻微让开，离开后弹簧回位
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  /* 列数随画布实际像素密度取，窄屏不至于过密，大屏也不糊 */
  var COLS_MIN = 72;
  var COLS_MAX = 150;
  var COLS_BASE = 96;

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  /**
   * 把图片采样成 cols × rows 的亮度网格，顺手把每格的颜色也记下来，
   * 画点的时候直接用原图的颜色（彩色点阵）
   * @returns {{grid: Float32Array, cols: number, rows: number, tint: Uint8ClampedArray}}
   */
  function sample(img, sampleCols) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih) throw new Error("empty image");

    var cols = sampleCols || clamp(COLS_BASE, COLS_MIN, COLS_MAX);
    var rows = Math.max(8, Math.round((cols * ih) / iw));
    var cv = document.createElement("canvas");
    cv.width = cols;
    cv.height = rows;
    var ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("no 2d");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, cols, rows);
    ctx.drawImage(img, 0, 0, cols, rows);

    /* 再按每格 5×5 采样一次，只为量出每格被剪影盖住了多少 ——
       只沾到边的那一圈格子覆盖率低，就是轮廓线。
       用 alpha 求平均，而不是数"够不够实"，抗锯齿的半透明边才算得进来 */
    var SUB = 5;
    var scv = document.createElement("canvas");
    scv.width = cols * SUB;
    scv.height = rows * SUB;
    var sctx = scv.getContext("2d", { willReadFrequently: true });
    if (!sctx) throw new Error("no 2d");
    /* 放大值守最近邻：每个子格只代表一整块像素，
       否则平滑会丢掉比采样格还细的边缘 */
    sctx.imageSmoothingEnabled = false;
    sctx.clearRect(0, 0, scv.width, scv.height);
    sctx.drawImage(img, 0, 0, scv.width, scv.height);

    var data = ctx.getImageData(0, 0, cols, rows).data;
    var grid = new Float32Array(cols * rows);
    var tint = new Uint8ClampedArray(cols * rows * 3);
    var cover = new Float32Array(cols * rows);
    for (var i = 0, n = cols * rows; i < n; i++) {
      var p = i * 4;
      var a = data[p + 3] / 255;
      if (a < 0.02) continue;
      /* 透明背景上按 alpha 还原，避免边缘被预乘成灰色。
         极淡的抗锯齿像素里颜色是引擎补的（常是 255），直接除 alpha 会放大成纯白，
         所以还原力度跟着 alpha 渐入，边缘不会被抬亮 */
      var un = Math.min(1, a / 0.35);
      var r0 = data[p] / 255, g0 = data[p + 1] / 255, b0 = data[p + 2] / 255;
      var r1 = r0 + (r0 / a - r0) * un;
      var g1 = g0 + (g0 / a - g0) * un;
      var b1 = b0 + (b0 / a - b0) * un;
      grid[i] = clamp(0.2126 * r1 + 0.7152 * g1 + 0.0722 * b1, 0, 1);
      /* 颜色整体压低一点，深色背景上只留冷暖差异，不会跳成一片白 */
      tint[i * 3] = Math.min(255, 18 + r1 * 255 * 0.66);
      tint[i * 3 + 1] = Math.min(255, 18 + g1 * 255 * 0.66);
      tint[i * 3 + 2] = Math.min(255, 18 + b1 * 255 * 0.66);
    }

    var sdata = sctx.getImageData(0, 0, scv.width, scv.height).data;
    /* 顺带用同一批子格算每格的 alpha 加权颜色和，只有边上那圈格子会用到 */
    var avg = new Float32Array(cols * rows * 3);
    for (var ry = 0; ry < rows; ry++) {
      for (var rx = 0; rx < cols; rx++) {
        var sum = 0, sr = 0, sg = 0, sb = 0;
        for (var sy = 0; sy < SUB; sy++) {
          for (var sx = 0; sx < SUB; sx++) {
            var sp = ((ry * SUB + sy) * scv.width + rx * SUB + sx) * 4;
            var sa = sdata[sp + 3] / 255;
            sum += sdata[sp + 3];
            sr += sdata[sp] * sa;
            sg += sdata[sp + 1] * sa;
            sb += sdata[sp + 2] * sa;
          }
        }
        cover[ry * cols + rx] = sum / (SUB * SUB * 255);
        var q3 = (ry * cols + rx) * 3;
        avg[q3] = sr;
        avg[q3 + 1] = sg;
        avg[q3 + 2] = sb;
      }
    }

    /* 只压最外一圈：自己没铺满、或者上下左右/斜角有空格（含画外），
       就算贴着轮廓 —— 真正压暗的是从这块剪影里数进去的第一环，
       第二环起原样保留，所以整幅图的亮度和颜色都不动 */
    for (var ry0 = 0; ry0 < rows; ry0++) {
      for (var rx0 = 0; rx0 < cols; rx0++) {
        var qi = ry0 * cols + rx0;
        var cv1 = cover[qi];
        if (cv1 <= 0) continue;
        var onEdge = cv1 < 0.75;
        for (var ny = -1; ny <= 1 && !onEdge; ny++) {
          for (var nx = -1; nx <= 1; nx++) {
            if (!nx && !ny) continue;
            var ax = rx0 + nx, ay = ry0 + ny;
            if (ax < 0 || ay < 0 || ax >= cols || ay >= rows || cover[ay * cols + ax] < 0.2) {
              onEdge = true;
              break;
            }
          }
        }
        if (!onEdge) continue;
        /* 越靠外越暗：铺满的边格也只留三成，半盖的格几乎不画 */
        var k = clamp(cv1, 0, 1);
        grid[qi] *= 0.1 + 0.22 * k * k;
        /* 边上那格的未预乘颜色很容易被引擎补出来的浅色抬成纯白，
           换成整格按 alpha 加权的平均色，轮廓就不会冒出亮点 */
        var wsum = cv1 * 255 * SUB * SUB;
        if (wsum > 0) {
          tint[qi * 3] = Math.min(255, 18 + (avg[qi * 3] / wsum) * 0.66);
          tint[qi * 3 + 1] = Math.min(255, 18 + (avg[qi * 3 + 1] / wsum) * 0.66);
          tint[qi * 3 + 2] = Math.min(255, 18 + (avg[qi * 3 + 2] / wsum) * 0.66);
        }
        var tintK = 0.14 + 0.18 * k;
        tint[qi * 3] = 18 + (tint[qi * 3] - 18) * tintK;
        tint[qi * 3 + 1] = 18 + (tint[qi * 3 + 1] - 18) * tintK;
        tint[qi * 3 + 2] = 18 + (tint[qi * 3 + 2] - 18) * tintK;
      }
    }

    cv.width = 0;
    cv.height = 0;
    scv.width = 0;
    scv.height = 0;
    return { grid: grid, cols: cols, rows: rows, tint: tint };
  }

  /**
   * 读不到像素时的降级：本地双击（file://）打开时，浏览器把页面和图片
   * 当成两个不同的来源，'getImageData' 一律被拒。图片本身能正常解码显示，
   * 所以直接把原图缩放好放进一个独立的离屏盒子里，交给 CSS 的渐变遮罩
   * 挖成点阵 —— 全程不碰像素，也不依赖网络。
   * @returns {HTMLDivElement}
   */
  function maskedArt(img, cols, label) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih) throw new Error("empty image");
    var h = Math.max(8, Math.round((cols * ih) / iw));
    var art = document.createElement("div");
    art.className = "dotportrait-art";
    art.style.setProperty("--dot-cols", cols);
    art.style.setProperty("--dot-rows", h);
    var shot = document.createElement("div");
    shot.className = "dotportrait-art-img";
    shot.setAttribute("role", "img");
    shot.setAttribute("aria-label", label || "点阵人像");
    shot.style.backgroundImage = "url('" + encodeURI(img.currentSrc || img.src) + "')";
    art.appendChild(shot);
    return art;
  }

  function mount(root, opts) {
    opts = opts || {};
    var canvas = root.querySelector("canvas");
    if (!canvas) return function () {};
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      root.classList.add("is-broken");
      return function () {};
    }

    var offs = [];
    function on(target, ev, fn, o) {
      target.addEventListener(ev, fn, o);
      offs.push(function () { target.removeEventListener(ev, fn, o); });
    }

    var rmMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var motionOn = !(rmMq && rmMq.matches);

    var state = {
      grid: null,
      tint: null,
      cols: 0,
      rows: 0,
      offsets: null,
      vel: null,
      cssW: 0,
      cssH: 0,
      cell: 0,
      originX: 0,
      originY: 0,
      pointer: null,
      entered: false,
      hovered: false,
      elapsed: 0,
      visible: true,
      revealed: performance.now(),
      raf: 0,
      lastT: 0,
      broken: false
    };

    var revealMs = opts.revealMs || 1100;
    var accent = opts.accent || "#f1f0ec";

    function flashFailed() {
      state.broken = true;
      root.classList.add("is-broken");
    }

    /* 优先用 data-src；若相对路径在当前访问方式下解析失败，
       再依次尝试相对文档根、绝对根路径 */
    var rawSrc = root.getAttribute("data-src") || canvas.getAttribute("data-src");
    var candidates = [];
    if (rawSrc) {
      candidates.push(rawSrc);
      var base = rawSrc.replace(/^\.?\//, "");
      var abs;
      try {
        abs = new URL(rawSrc, document.baseURI).href;
      } catch (e) {
        abs = null;
      }
      if (abs && candidates.indexOf(abs) < 0) candidates.push(abs);
      if (candidates.indexOf("/" + base) < 0) candidates.push("/" + base);
    }
    var tryIndex = 0;
    var img = null;

    function loadNext() {
      if (tryIndex >= candidates.length) {
        flashFailed();
        return;
      }
      var src = candidates[tryIndex++];
      img = new Image();
      img.decoding = "async";
      /* 本地双击（file://）时不能加 crossOrigin，加了图片会直接加载失败；
         http(s) 下走匿名 CORS，图片换了域名也能读像素 */
      if (!/^file:$/.test(location.protocol)) img.crossOrigin = "anonymous";
      img.addEventListener("load", onLoad);
      img.addEventListener("error", onError);
      img.src = src;
      if (img.complete && img.naturalWidth) onLoad();
    }

    function onError() {
      detachImg();
      loadNext();
    }

    function detachImg() {
      if (!img) return;
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    }

    function onLoad() {
      detachImg();
      var s;
      try {
        s = sample(img, cols);
      } catch (e) {
        /* getImageData 被安全策略挡住（双击打开 page 时就是这种情形），
           换下一个来源也没用，直接交给遮罩版点阵 */
        try {
          mountMasked(maskedArt(img, cols, root.getAttribute("aria-label")));
        } catch (e2) {
          flashFailed();
        }
        return;
      }
      state.grid = s.grid;
      state.tint = s.tint || null;
      state.cols = s.cols;
      state.rows = s.rows;
      var n = s.cols * s.rows;
      state.offsets = new Float32Array(n * 2);
      state.vel = new Float32Array(n * 2);
      mountGrid();
    }

    /** 点阵版：canvas 上逐点绘制 */
    function mountGrid() {
      measure();
      draw(0);
      ensureLoop();
      root.classList.add("is-ready");
    }

    /** 遮罩版：只负责挂上去，指针舞动用 CSS 变量驱动；
        没有逐点的排斥物理，提示语相应改成热度响应 */
    function mountMasked(art) {
      var frame = canvas.parentNode;
      if (!frame) {
        flashFailed();
        return;
      }
      canvas.remove();
      frame.appendChild(art);
      root.classList.add("is-masked", "is-ready");
      var hint = document.querySelector(".dotportrait-hint");
      if (hint) hint.textContent = "把指针移到贴图上，点阵会跟着亮起来。";
      bindMasked(art);
    }

    /* 遮罩版没有逐点物理：默认停在静止的柔光里，
       指针进入后那块区域亮起来，离开就淡回原样 */
    function bindMasked(art) {
      var raf = 0;
      var target = { x: 50, y: 38 };
      var cur = { x: 50, y: 38 };
      var glow = 0;
      var reduced = !motionOn;
      var pointer = null;
      art.style.setProperty("--dot-hx", "50");
      art.style.setProperty("--dot-hy", "38");
      art.style.setProperty("--dot-glow", "0");

      function frame() {
        raf = 0;
        if (state.broken || document.hidden || !state.visible) return;
        cur.x += (target.x - cur.x) * 0.12;
        cur.y += (target.y - cur.y) * 0.12;
        glow += ((pointer ? 1 : 0) - glow) * 0.1;
        art.style.setProperty("--dot-hx", cur.x.toFixed(2));
        art.style.setProperty("--dot-hy", cur.y.toFixed(2));
        art.style.setProperty("--dot-glow", glow.toFixed(3));
        if (Math.abs(target.x - cur.x) > 0.1 || Math.abs(target.y - cur.y) > 0.1 || Math.abs((pointer ? 1 : 0) - glow) > 0.01) {
          raf = requestAnimationFrame(frame);
        }
      }

      function kick() {
        if (!raf) raf = requestAnimationFrame(frame);
      }

      function settle() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }

      on(art, "pointermove", function (e) {
        var r = art.getBoundingClientRect();
        pointer = { x: clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1), y: clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1) };
        target.x = pointer.x * 100;
        target.y = pointer.y * 100;
        if (reduced) {
          art.style.setProperty("--dot-hx", target.x.toFixed(2));
          art.style.setProperty("--dot-hy", target.y.toFixed(2));
          art.style.setProperty("--dot-glow", "1");
          return;
        }
        kick();
      });
      on(art, "pointerleave", function () {
        pointer = null;
        target.x = 50;
        target.y = 38;
        if (reduced) {
          art.style.setProperty("--dot-hx", "50");
          art.style.setProperty("--dot-hy", "38");
          art.style.setProperty("--dot-glow", "0");
          return;
        }
        kick();
      });

      if (typeof IntersectionObserver === "function") {
        var io = new IntersectionObserver(function (entries) {
          for (var k = 0; k < entries.length; k++) state.visible = entries[k].isIntersecting;
          if (state.visible) kick();
          else settle();
        });
        io.observe(art);
        offs.push(function () { io.disconnect(); });
      }

      if (reduced) {
        art.style.setProperty("--dot-glow", "0");
      }
      offs.push(settle);
    }

    function colsForCanvas() {
      var r = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      var px = Math.max(r.width, 1) * dpr;
      return Math.round(clamp(px / 6.4, COLS_MIN, COLS_MAX));
    }

    var cols = colsForCanvas();
    loadNext();
    offs.push(detachImg);

    /* 画布铺满容器，点按采样列数等比缩放，竖直居中 */
    function measure() {
      var r = canvas.getBoundingClientRect();
      var cssW = Math.max(1, Math.round(r.width));
      var cssH = Math.max(1, Math.round(r.height));
      state.cssW = cssW;
      state.cssH = cssH;
      var cols = state.cols || colsForCanvas();
      var rows = state.rows || Math.round((cols * cssH) / cssW) || 1;
      var cell = cssW / cols;
      var portraitH = rows * cell;
      state.cell = cell;
      state.originX = 0;
      state.originY = (cssH - portraitH) / 2;
    }

    function resize() {
      if (state.broken) return;
      var dpr = window.devicePixelRatio || 1;
      var bw = Math.round(state.cssW * dpr);
      var bh = Math.round(state.cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(dt) {
      if (!state.grid) return;
      var cssW = state.cssW, cssH = state.cssH;
      if (cssW < 4 || cssH < 4) return;
      resize();
      ctx.clearRect(0, 0, cssW, cssH);

      var cols = state.cols, rows = state.rows, cell = state.cell;
      var grid = state.grid, tint = state.tint, off = state.offsets, vel = state.vel;
      var t = state.elapsed;
      var p = state.pointer;
      var influence = state.hovered && p ? cell * 7 : 0;
      var now = performance.now();
      var reveal = motionOn ? clamp((now - state.revealed) / revealMs, 0, 1) : 1;
      var hover = { x: 0, y: 0 };

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var i = r * cols + c;
          var lum = grid[i];
          if (lum < 0.045) continue;

          var x = (c + 0.5) * cell;
          var y = state.originY + (r + 0.5) * cell;
          var o2 = i * 2;

          /* 指针排斥：靠近的点向外让开、变大、变亮，离开后弹簧收回 */
          var push = 0;
          if (influence > 0) {
            var dx = x - p.x;
            var dy = y - p.y;
            var d = Math.sqrt(dx * dx + dy * dy);
            if (d > 0.001 && d < influence) {
              push = 1 - d / influence;
              var k = push * push * cell * 7.5;
              off[o2] += ((dx / d) * k - off[o2]) * 0.3;
              off[o2 + 1] += ((dy / d) * k - off[o2 + 1]) * 0.3;
            }
          }
          vel[o2] += (0 - off[o2]) * 0.12;
          vel[o2 + 1] += (0 - off[o2 + 1]) * 0.12;
          vel[o2] *= 0.82;
          vel[o2 + 1] *= 0.82;
          off[o2] += vel[o2];
          off[o2 + 1] += vel[o2 + 1];
          x += off[o2];
          y += off[o2 + 1];

          /* 入场：下半部分先出现，再往上长 */
          var revealY = clamp((reveal * 1.5 - r / rows) * 2.4, 0, 1);
          if (revealY <= 0) continue;
          /* 暗的点只是更小，不再额外放大，免得压暗过的轮廓又撑成亮边 */
          var size = cell * (0.18 + lum * 0.92) * reveal;
          size *= revealY;
          /* 让开的点会鼓起来，配合变亮，指针扫过能看到一圈涟漪 */
          size *= 1 + push * 1.3;
          if (size < 0.35) continue;

          if (tint) {
            var ti = i * 3;
            ctx.fillStyle = "rgb(" + tint[ti] + "," + tint[ti + 1] + "," + tint[ti + 2] + ")";
          } else {
            ctx.fillStyle = accent;
          }
          ctx.globalAlpha = Math.min(1, (tint ? 0.2 + lum * 0.62 : 0.3 + lum * 0.5) + push * 0.35);
          if (size < 1.6) ctx.fillRect(x - size / 2, y - size / 2, size, size);
          else {
            ctx.beginPath();
            ctx.arc(x, y, size / 2, 0, 6.283185307179586);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function tick() {
      state.raf = requestAnimationFrame(tick);
      if (document.hidden || !state.visible || state.broken) return;
      var now = performance.now();
      var dt = Math.min(0.05, Math.max(0, (now - state.lastT) / 1000));
      state.lastT = now;
      if (motionOn) state.elapsed += dt;
      draw(dt);
    }

    function ensureLoop() {
      if (state.raf || state.broken) return;
      state.lastT = performance.now();
      state.raf = requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    }

    function toLocal(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    on(canvas, "pointerenter", function (e) {
      state.hovered = true;
      state.pointer = toLocal(e);
      if (!motionOn) draw(0);
    });
    on(canvas, "pointermove", function (e) {
      state.hovered = true;
      state.pointer = toLocal(e);
    });
    on(canvas, "pointerleave", function () {
      state.hovered = false;
      state.pointer = null;
    });
    on(canvas, "pointercancel", function () {
      state.hovered = false;
      state.pointer = null;
    });

    var ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(function () {
        measure();
        if (!state.raf) draw(0);
      });
      ro.observe(canvas);
      offs.push(function () { ro.disconnect(); });
    }

    if (typeof IntersectionObserver === "function") {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) state.visible = entries[i].isIntersecting;
        if (!state.visible) stopLoop();
        else ensureLoop();
      });
      io.observe(root);
      offs.push(function () { io.disconnect(); });
    }

    on(document, "visibilitychange", function () {
      if (document.hidden) stopLoop();
      else ensureLoop();
    });

    if (rmMq) {
      var rmFn = function (e) {
        motionOn = !e.matches;
        if (!motionOn) {
          stopLoop();
          state.revealed = performance.now() - revealMs;
          draw(0);
        } else ensureLoop();
      };
      if (rmMq.addEventListener) rmMq.addEventListener("change", rmFn);
      else if (rmMq.addListener) rmMq.addListener(rmFn);
      offs.push(function () {
        if (rmMq.removeEventListener) rmMq.removeEventListener("change", rmFn);
        else if (rmMq.removeListener) rmMq.removeListener(rmFn);
      });
    }

    return function () {
      stopLoop();
      offs.forEach(function (f) { f(); });
      canvas.width = 0;
      canvas.height = 0;
      var art = root.querySelector(".dotportrait-art");
      if (art && art.parentNode) art.parentNode.removeChild(art);
    };
  }

  PS.DotPortrait = { mount: mount };
})();
