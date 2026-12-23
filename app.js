/* ============================================================
   app.js — 启动入口
   各栏目的渲染逻辑在 js/ 下，这里只做路由分发与全局监听
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;
  var app = PS.app;

  /* ---------------- 路由表 ---------------- */
  /* 前缀优先：detail 类路由必须排在同名列表路由之前 */
  PS.route("collector/", "collector", function (slug) { PS.renderCollectorPost(slug); });
  PS.route("blog/", "blog", function (slug) { PS.renderBlogPost(slug); });
  PS.route("collector", "collector", function () { PS.renderHome(); });
  PS.route("projects", "projects", function () {
    location.replace("./projects/index.html");
  });
  PS.route("blog", "blog", function () { PS.renderBlog(); });
  PS.route("about", "about", function () { PS.renderAbout(); });
  PS.route("cli", "", function () { PS.renderCli(); });
  PS.route("", "", function () { PS.renderHome(); });

  /* ---------------- 桌面根路由 ---------------- */

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, "");

    /* 去掉可能的末尾斜杠，但保留 slug 里的斜杠 */
    if (raw.length > 1 && raw.charAt(raw.length - 1) === "/") raw = raw.slice(0, -1);
    return raw;
  }

  function route() {
    PS.resetPage();

    var hash = parseHash();
    var match = PS.matchRoute(hash);

    if (match) {
      var rest = hash.slice(match.key.length).replace(/^\//, "");
      match.fn(rest);
      PS.setNav(match.nav);
    } else {
      PS.renderNotFound();
      PS.setNav("");
    }

    /* 手机首页才锁滚动显示球体 */
    if (match && match.key === "" && window.innerWidth < 900) {
      document.body.classList.add("is-realm");
    }

    var html = document.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;

    app.style.animation = "none";
    void app.offsetWidth;
    app.style.animation = "";

    PS.updateProgress();
  }

  /* ---------------- 全局监听 ---------------- */

  window.addEventListener("hashchange", route);
  window.addEventListener("scroll", PS.updateProgress, { passive: true });
  window.addEventListener("resize", PS.updateProgress);
  window.addEventListener("resize", function () {
    var isHome = location.hash === "" || location.hash === "#/" || location.hash === "#";
    if (isHome && window.innerWidth < 900) document.body.classList.add("is-realm");
    else document.body.classList.remove("is-realm");
  });

  if (PS.toTop) {
    PS.toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  route();
})();
