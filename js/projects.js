/* ============================================================
   projects.js — 我自己的项目
   工具类为主，没有线上 demo，所以按「形态 + 文字说明」组织，
   不做卡片墙：读的是技术选择，不是截图
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  /* 分组顺序固定，数据里没出现的组自动跳过 */
  var GROUPS = [
    { key: "mobile", label: "移动端", note: "Android 工具，装在手机上用" },
    { key: "desktop", label: "桌面 / 脚本", note: "本地跑的 Python 工具" },
    { key: "web", label: "Web 服务", note: "需要部署起来的服务" }
  ];

  function groupOf(p) {
    return String(p.platform || "web").toLowerCase();
  }

  function renderProjects() {
    var list = PS.projects;

    if (!list.length) {
      PS.app.innerHTML = PS.emptyState(
        "projects",
        "还没放项目",
        "这里放我自己写的东西：Android 工具、Python 脚本、需要部署的 Web 服务。"
      );
      return;
    }

    document.title = "Projects · ParamSpace";

    var esc = PS.esc;
    var pad = PS.pad;

    var html = GROUPS.map(function (g) {
      var items = list.filter(function (p) { return groupOf(p) === g.key; });
      if (!items.length) return "";

      var rows = items
        .map(function (p, i) {
          var links = (p.links || [])
            .map(function (l) {
              return '<a href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.text) + "</a>";
            })
            .join("");

          return (
            '<article class="proj" id="' + esc(p.slug) + '">' +
              '<header class="proj-head">' +
                '<span class="proj-num">' + pad(i + 1) + "</span>" +
                '<h2 class="proj-title">' + esc(p.title) + "</h2>" +
                (p.year ? '<span class="proj-year">' + esc(p.year) + "</span>" : "") +
              "</header>" +
              '<p class="proj-what">' + esc(p.summary) + "</p>" +
              (p.why
                ? '<div class="proj-why"><span class="proj-label">为什么这么写</span><p>' + esc(p.why) + "</p></div>"
                : "") +
              (p.stack && p.stack.length
                ? '<ul class="proj-stack">' +
                    p.stack.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
                  "</ul>"
                : "") +
              (links ? '<div class="links proj-links">' + links + "</div>" : "") +
            "</article>"
          );
        })
        .join("");

      return (
        '<section class="proj-group">' +
          '<div class="proj-group-head">' +
            '<h2>' + esc(g.label) + "</h2>" +
            '<span>' + esc(g.note) + "</span>" +
          "</div>" +
          rows +
        "</section>"
      );
    }).join("");

    PS.app.innerHTML =
      '<section class="page projects">' +
        '<p class="about-kicker kicker-case">$ ls ~/projects</p>' +
        '<h1 class="section-title">PROJECTS<span>' + pad(list.length) + "</span></h1>" +
        '<p class="post-lead">' +
          "自己写的东西。基本是工具类，没有能点开就玩的 demo——所以这里写的是它解决什么问题、当初为什么这么选。" +
        "</p>" +
        html +
      "</section>";
  }

  PS.renderProjects = renderProjects;
})();
