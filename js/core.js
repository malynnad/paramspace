/* ============================================================
   core.js — 共用状态、工具函数、页面生命周期
   所有模块挂在 window.PS 下，避免全局污染，也不用构建工具
   ============================================================ */
(function () {
  "use strict";

  var PS = (window.PS = window.PS || {});

  /* ---------------- 数据 ---------------- */

  function byDateDesc(a, b) {
    return b.date.localeCompare(a.date);
  }

  PS.collector = (window.COLLECTOR || []).slice().sort(byDateDesc);
  PS.projects = (window.PROJECTS || []).slice();
  PS.blog = (window.BLOG || []).slice().sort(byDateDesc);

  /* ---------------- DOM 引用 ---------------- */

  PS.app = document.getElementById("app");
  PS.progress = document.getElementById("readProgress");
  PS.toTop = document.getElementById("toTop");

  /* ---------------- 清理栈 ---------------- */

  var cleanups = [];

  PS.resetPage = function () {
    cleanups.forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
    cleanups = [];
    document.body.classList.remove("is-realm");
  };

  PS.listen = function (target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    cleanups.push(function () { target.removeEventListener(type, fn, opts); });
  };

  PS.onCleanup = function (fn) {
    cleanups.push(fn);
  };

  /* ---------------- 工具 ---------------- */

  PS.fmtDate = function (v) {
    return String(v).replace(/-/g, ".");
  };

  PS.pad = function (n) {
    return n < 10 ? "0" + n : String(n);
  };

  PS.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /** 标题里 "：前面的部分"，用于列表里显示短名 */
  PS.shortTitle = function (title) {
    return String(title || "").split("：")[0];
  };

  PS.findBy = function (list, slug) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].slug === slug) return list[i];
    }
    return null;
  };

  /* ---------------- 路由注册表 ---------------- */

  var routes = [];

  /**
   * 注册一条路由
   * @param {string} key  匹配的 hash 前缀（''=首页，'collector/'，'blog/' …）
   * @param {string} nav  对应导航的 data-nav 值
   * @param {Function} fn 渲染函数，参数是 hash 剩下的部分
   */
  PS.route = function (key, nav, fn) {
    routes.push({ key: key, nav: nav, fn: fn });
  };

  PS.matchRoute = function (hash) {
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];

      if (r.key === "") {
        if (hash === "" || hash === "/") return r;
        continue;
      }

      /* 带斜杠的路由是详情页，必须后面真的还有 slug，不能只匹配前缀本身 */
      if (r.key.charAt(r.key.length - 1) === "/") {
        if (hash.indexOf(r.key) === 0 && hash.length > r.key.length) return r;
        continue;
      }

      /* 列表路由：精确匹配，或后跟斜杠 */
      if (hash === r.key || hash.indexOf(r.key + "/") === 0) return r;
    }
    return null;
  };

  /* ---------------- 导航高亮 ---------------- */

  PS.setNav = function (navKey) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === navKey);
    });
  };

  /* ---------------- 阅读进度条 ---------------- */

  PS.updateProgress = function () {
    var p = PS.progress;
    if (!p) return;

    var hash = location.hash.replace(/^#\/?/, "");
    var isArticle = /^(collector|blog)\//.test(hash);

    if (!isArticle) {
      p.style.width = "0%";
      return;
    }

    var doc = document.documentElement;
    var total = doc.scrollHeight - window.innerHeight;
    var ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
    p.style.width = (ratio * 100).toFixed(2) + "%";
  };

  PS.onScroll = function (fn) {
    PS.listen(window, "scroll", fn, { passive: true });
    PS.listen(window, "resize", fn);
  };

  /* ---------------- 空状态 ---------------- */

  PS.emptyState = function (kicker, title, note) {
    return (
      '<section class="page empty-state">' +
        '<p class="about-kicker">' + PS.esc(kicker) + "</p>" +
        '<h1 class="empty-title">' + PS.esc(title) + "</h1>" +
        '<p class="post-lead">' + PS.esc(note) + "</p>" +
        '<p style="margin-top:26px"><a class="back" href="#/">← cd ..</a></p>' +
      "</section>"
    );
  };
})();
