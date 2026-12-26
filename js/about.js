/* ============================================================
   about.js — 关于页 + 404
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  var PORTRAIT_SRC = "assets/about/oldman-cutout.png";

  function renderAbout() {
    document.title = "关于 · ParamSpace";

    var list = PS.collector;
    var latest = list.length ? PS.fmtDate(list[0].date) : "—";

    PS.app.innerHTML =
      '<section class="info-wrap" aria-label="关于 ParamSpace">' +
        '<div class="info-main">' +
          '<p class="info-kicker"><span class="sym">➜</span> ~/about paramspace cat</p>' +
          '<h1 class="info-title">PARAM<br><span>SPACE</span></h1>' +
          '<div class="info-facts">' +
            '<div class="info-fact"><span>collected</span><b>' + PS.pad(list.length) + "</b></div>" +
            '<div class="info-fact"><span>projects</span><b>' + PS.pad(PS.projects.length) + "</b></div>" +
            '<div class="info-fact"><span>notes</span><b>' + PS.pad(PS.blog.length) + "</b></div>" +
            '<div class="info-fact"><span>updated</span><b>' + latest + "</b></div>" +
            '<div class="info-fact"><span>author</span><b>dannylam</b></div>' +
            '<p class="dotportrait-hint">把指针移到贴图上，点阵会向外散开一点。</p>' +
          "</div>" +
        "</div>" +
        '<aside class="dotportrait" id="dotPortrait" data-src="' + PORTRAIT_SRC + '" aria-label="点阵人像">' +
          '<div class="dotportrait-frame"><canvas aria-hidden="true"></canvas></div>' +
          '<div class="dotportrait-meta"><span>dot field · luminance grid</span><span>oldman-cutout.png</span></div>' +
        "</aside>" +
      "</section>";

    var el = document.getElementById("dotPortrait");
    if (el && PS.DotPortrait) {
      PS.onCleanup(PS.DotPortrait.mount(el, { accent: "#f1f0ec", revealMs: 1200 }));
    }
  }

  function renderNotFound() {
    document.title = "404 · ParamSpace";
    PS.app.innerHTML =
      '<section class="page">' +
        '<p class="about-kicker">404 · not found</p>' +
        '<h1 class="about-title" style="margin-top:18px">EMPTY<span>PATH</span></h1>' +
        '<p class="post-lead">这个地址没有对应的内容，可能已经被移动或改名了。</p>' +
        '<p style="margin-top:26px"><a class="back" href="#/">← cd ..</a></p>' +
      "</section>";
  }

  PS.renderAbout = renderAbout;
  PS.renderNotFound = renderNotFound;
})();
