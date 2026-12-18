/* ============================================================
   about.js — 关于页 + 404
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  function renderAbout() {
    document.title = "关于 · ParamSpace";

    var list = PS.collector;
    var latest = list.length ? PS.fmtDate(list[0].date) : "—";

    PS.app.innerHTML =
      '<section class="id-study" id="idStudy" aria-label="ParamSpace — 量化线场">' +
        '<div class="id-cards"></div>' +
        '<footer class="id-foot">' +
          '<div class="id-facts">' +
            '<div class="id-fact"><span>collected</span><b>' + PS.pad(list.length) + "</b></div>" +
            '<div class="id-fact"><span>projects</span><b>' + PS.pad(PS.projects.length) + "</b></div>" +
            '<div class="id-fact"><span>notes</span><b>' + PS.pad(PS.blog.length) + "</b></div>" +
            '<div class="id-fact"><span>updated</span><b>' + latest + "</b></div>" +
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
    if (el && PS.IdentityField) {
      PS.onCleanup(PS.IdentityField.mount(el, marks));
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
