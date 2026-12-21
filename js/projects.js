/* ============================================================
   projects.js — 我自己的项目
   工具类为主，没有线上 demo，所以按「形态 + 文字说明」组织，
   不做卡片墙：读的是技术选择，不是截图
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  /* 已知形态的中文标签与展示顺序。
     数据里出现的其他 platform 值会自动追加在后面，不会丢。 */
  var KNOWN_GROUPS = [
    { key: "mobile", label: "移动端", note: "Android 工具，装在手机上用" },
    { key: "android", label: "移动端", note: "Android 工具，装在手机上用" },
    { key: "desktop", label: "桌面 / 脚本", note: "本地跑的工具" },
    { key: "cli", label: "命令行工具", note: "终端里用的" },
    { key: "web", label: "Web 服务", note: "需要部署起来的服务" },
    { key: "browser", label: "浏览器扩展", note: "装在 Chrome / Edge 里的本地扩展" }
  ];

  function groupOf(p) {
    return String(p.platform || "").trim().toLowerCase();
  }

  /**
   * 按数据里实际出现的 platform 分组。
   * 已知的排在前面并用中文标签；未知的原样显示，排在最后。
   * 没有 platform 的归到「其他」。
   */
  function buildGroups(list) {
    var seen = {};
    list.forEach(function (p) {
      var key = groupOf(p) || "other";
      seen[key] = (seen[key] || 0) + 1;
    });

    var out = [];
    var used = {};

    KNOWN_GROUPS.forEach(function (g) {
      if (!seen[g.key] || used[g.key]) return;
      used[g.key] = true;
      /* mobile 与 android 是同一个中文标签，合并 */
      var existing = out.filter(function (o) { return o.label === g.label; })[0];
      if (existing) {
        existing.keys.push(g.key);
        existing.count += seen[g.key];
        return;
      }
      out.push({
        label: g.label,
        note: g.note,
        keys: [g.key],
        count: seen[g.key]
      });
    });

    /* 数据里有、但不在已知表里的 */
    Object.keys(seen).forEach(function (key) {
      if (used[key]) return;
      out.push({
        label: key === "other" ? "其他" : key,
        note: "",
        keys: [key],
        count: seen[key]
      });
    });

    return out;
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

    var html = buildGroups(list).map(function (g) {
      var items = list.filter(function (p) {
        var key = groupOf(p) || "other";
        return g.keys.indexOf(key) !== -1;
      });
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
              (p.summary ? '<p class="proj-what">' + esc(p.summary) + "</p>" : "") +
              (p.readme
                ? '<div class="proj-readme prose">' + p.readme + "</div>"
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
            (g.note ? '<span>' + esc(g.note) + "</span>" : "") +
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
          "Do it yourself, or it won’t be done your way. No one knows your needs better than you." +
        "</p>" +
        html +
      "</section>";
  }

  PS.renderProjects = renderProjects;
})();
