/* ============================================================
   projects.js — 项目总览与独立详情页共用渲染
   数据统一来自 projects.js；标签、正文和按钮不写死在 HTML 里。
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  var KNOWN_GROUPS = [
    { key: "mobile", label: "移动端", note: "Android 工具，装在手机上用" },
    { key: "android", label: "移动端", note: "Android 工具，装在手机上用" },
    { key: "desktop", label: "桌面 / 脚本", note: "本地跑的工具" },
    { key: "cli", label: "命令行工具", note: "终端里用的" },
    { key: "web", label: "Web 服务", note: "需要部署起来的服务" },
    { key: "windows", label: "Windows 桌面", note: "面向 Windows 10+ 的桌面应用" },
    { key: "browser", label: "浏览器扩展", note: "装在 Chrome / Edge 里的本地扩展" }
  ];

  var toastTimer = 0;

  function groupOf(p) {
    return String((p && p.platform) || "").trim().toLowerCase();
  }

  function groupLabel(platform) {
    var key = String(platform || "").trim().toLowerCase();
    for (var i = 0; i < KNOWN_GROUPS.length; i++) {
      if (KNOWN_GROUPS[i].key === key) return KNOWN_GROUPS[i].label;
    }
    return key || "其他";
  }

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

  function isExternal(href) {
    return /^(?:https?:)?\/\//i.test(String(href || ""));
  }

  /**
   * 数据里的站内路径统一按站点根目录书写，例如 assets/x.zip。
   * root 是当前页面到站点根目录的相对前缀：列表页 ../，详情页 ../../。
   */
  function resolveHref(href, root) {
    var value = String(href || "").trim();
    if (!value) return "#";
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(value)) return value;
    return String(root || "") + value.replace(/^\.\//, "");
  }

  function detailHref(slug, root) {
    return String(root || "") + "projects/" + encodeURIComponent(slug) + "/index.html";
  }

  function prettyProjectUrl(slug, root) {
    var rel = String(root || "") + "projects/" + encodeURIComponent(slug) + "/";
    try {
      return new URL(rel, location.href).href;
    } catch (e) {
      return rel;
    }
  }

  function prettyListUrl(root) {
    var rel = String(root || "") + "projects/";
    try {
      return new URL(rel, location.href).href;
    } catch (e) {
      return rel;
    }
  }

  function localizeHtml(html, root) {
    if (!html) return "";
    var box = document.createElement("div");
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll("[href],[src]"), function (el) {
      ["href", "src"].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        var value = el.getAttribute(attr);
        if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(value)) return;
        el.setAttribute(attr, resolveHref(value, root));
      });
    });
    return box.innerHTML;
  }

  function linkType(link) {
    var type = String((link && link.type) || "").trim().toLowerCase();
    if (type === "primary" || type === "download") return type;
    return "link";
  }

  function actionLink(link, root) {
    var type = linkType(link);
    var href = resolveHref(link.href, root);
    var external = isExternal(link.href);
    var cls = "proj-action" + (type === "primary" || type === "download" ? " is-primary" : "");
    if (type === "download") cls += " is-download";

    var attrs = "";
    var icon = "→";
    if (type === "download") {
      attrs = " download";
      icon = "↓";
    } else if (external) {
      attrs = ' target="_blank" rel="noopener"';
      icon = "↗";
    }

    return (
      '<a class="' + cls + '" href="' + PS.esc(href) + '"' + attrs + ">" +
        PS.esc(link.text || "打开链接") +
        '<span aria-hidden="true">' + icon + "</span>" +
      "</a>"
    );
  }

  function tagsHtml(p) {
    var stack = Array.isArray(p.stack) ? p.stack : [];
    if (!stack.length) return "";
    return (
      '<ul class="proj-stack" aria-label="项目标签">' +
        stack.map(function (tag) { return "<li>" + PS.esc(tag) + "</li>"; }).join("") +
      "</ul>"
    );
  }

  function actionsHtml(p, root, includeDetail) {
    var links = Array.isArray(p.links) ? p.links : [];
    var primary = links.filter(function (link) {
      var type = linkType(link);
      return type === "primary" || type === "download";
    });
    var secondary = links.filter(function (link) {
      var type = linkType(link);
      return type !== "primary" && type !== "download";
    });

    var html = "";
    if (includeDetail) {
      html +=
        '<a class="proj-action" href="' + PS.esc(detailHref(p.slug, root)) + '">' +
          "查看详情" +
          '<span aria-hidden="true">→</span>' +
        "</a>";
    }
    html += primary.map(function (link) { return actionLink(link, root); }).join("");
    html += secondary.map(function (link) { return actionLink(link, root); }).join("");
    html +=
      '<button type="button" class="proj-share" data-project-share="' + PS.esc(p.slug) +
        '" data-project-title="' + PS.esc(p.title) + '">' +
        "分享链接" +
        '<span aria-hidden="true">⧉</span>' +
      "</button>";

    return '<div class="proj-actions">' + html + "</div>";
  }

  function projectCard(p, index, root) {
    var href = detailHref(p.slug, root);
    return (
      '<article class="proj-card" id="' + PS.esc(p.slug) + '">' +
        '<header class="proj-head">' +
          '<span class="proj-num">' + PS.pad(index) + "</span>" +
          '<h2 class="proj-title"><a href="' + PS.esc(href) + '">' + PS.esc(p.title) + "</a></h2>" +
          (p.year ? '<span class="proj-year">' + PS.esc(p.year) + "</span>" : "") +
        "</header>" +
        (p.summary ? '<p class="proj-what">' + PS.esc(p.summary) + "</p>" : "") +
        tagsHtml(p) +
        actionsHtml(p, root, true) +
      "</article>"
    );
  }

  function setMeta(attr, key, content) {
    var selector = 'meta[' + attr + '="' + key + '"]';
    var el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content || "");
  }

  function updateDocumentMeta(title, description, url) {
    document.title = title;
    setMeta("name", "description", description || "");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description || "");
    if (url) {
      setMeta("property", "og:url", url);
      var canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", url);
    }
  }

  function cleanPrettyUrl() {
    if (location.protocol === "file:") return;
    if (!/\/index\.html$/i.test(location.pathname)) return;
    var pretty = location.pathname.replace(/index\.html$/i, "") + location.search + location.hash;
    try {
      history.replaceState(null, "", pretty);
    } catch (e) {}
  }

  function renderProjectList(root) {
    var list = PS.projects || [];
    root = root == null ? (document.body.getAttribute("data-root") || "") : root;

    if (!list.length) {
      document.title = "Projects · ParamSpace";
      PS.app.innerHTML = PS.emptyState(
        "projects",
        "还没放项目",
        "这里放我自己写的东西：Android 工具、Python 脚本、浏览器扩展与服务。"
      );
      return;
    }

    var indexBySlug = {};
    list.forEach(function (p, i) { indexBySlug[p.slug] = i + 1; });

    var groups = buildGroups(list).map(function (g) {
      var items = list.filter(function (p) {
        return g.keys.indexOf(groupOf(p) || "other") !== -1;
      });
      if (!items.length) return "";

      return (
        '<section class="proj-group">' +
          '<div class="proj-group-head">' +
            "<h2>" + PS.esc(g.label) + "</h2>" +
            (g.note ? "<span>" + PS.esc(g.note) + "</span>" : "") +
          "</div>" +
          items.map(function (p) {
            return projectCard(p, indexBySlug[p.slug] || 1, root);
          }).join("") +
        "</section>"
      );
    }).join("");

    PS.app.innerHTML =
      '<section class="page projects">' +
        '<p class="about-kicker kicker-case">$ ls ~/projects</p>' +
        '<h1 class="section-title">PROJECTS<span>' + PS.pad(list.length) + "</span></h1>" +
        '<p class="post-lead">' +
          "Do it yourself, or it won’t be done your way. No one knows your needs better than you." +
        "</p>" +
        groups +
      "</section>";

    updateDocumentMeta(
      "Projects · ParamSpace",
      "ParamSpace 的自有项目：可下载、可查看详情，并支持直接复制分享链接。",
      prettyListUrl(root)
    );
  }

  function renderProjectDetail(slug, root) {
    root = root == null ? (document.body.getAttribute("data-root") || "") : root;
    var p = PS.findBy(PS.projects || [], slug);

    if (!p) {
      document.title = "项目不存在 · ParamSpace";
      PS.app.innerHTML =
        '<section class="page">' +
          '<p class="about-kicker">404 · project not found</p>' +
          '<h1 class="about-title" style="margin-top:18px">EMPTY<span>PROJECT</span></h1>' +
          '<p class="post-lead">这个项目可能已经改名或移除。</p>' +
          '<p style="margin-top:26px"><a class="back" href="' + PS.esc(root + "projects/index.html") + '">← 所有项目</a></p>' +
        "</section>";
      return;
    }

    var url = prettyProjectUrl(p.slug, root);
    var detail =
      '<section class="page project-detail">' +
        '<a class="back" href="' + PS.esc(root + "projects/index.html") + '">← cd ../projects</a>' +
        '<header class="project-detail-head">' +
          '<div class="post-meta">' +
            '<span class="tag">' + PS.esc(groupLabel(p.platform)) + "</span>" +
            (p.year ? "<span>" + PS.esc(p.year) + "</span>" : "") +
          "</div>" +
          '<h1 class="post-title">' + PS.esc(p.title) + "</h1>" +
          (p.summary ? '<p class="post-lead">' + PS.esc(p.summary) + "</p>" : "") +
          tagsHtml(p) +
          actionsHtml(p, root, false) +
        "</header>" +
        (p.readme ? '<div class="proj-readme prose">' + localizeHtml(p.readme, root) + "</div>" : "") +
        '<footer class="project-detail-foot">' +
          '<a class="back" href="' + PS.esc(root + "projects/index.html") + '">← 所有项目</a>' +
        "</footer>" +
      "</section>";

    PS.app.innerHTML = detail;
    updateDocumentMeta(
      p.title + " · Projects · ParamSpace",
      p.summary || (p.title + " — ParamSpace 项目"),
      url
    );
  }

  function legacyCopyText(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      try {
        if (document.execCommand("copy")) resolve();
        else reject(new Error("copy failed"));
      } catch (e) {
        reject(e);
      } finally {
        ta.remove();
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopyText(text);
      });
    }
    return legacyCopyText(text);
  }

  function showToast(text, isError) {
    var el = document.querySelector(".share-toast");
    if (!el) return;
    el.textContent = text;
    el.className = "share-toast is-on" + (isError ? " is-error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.className = "share-toast";
    }, isError ? 3600 : 2400);
  }

  function shareProject(slug, title) {
    var root = document.body.getAttribute("data-root") || "";
    var url = prettyProjectUrl(slug, root);
    var shareData = {
      title: title + " · ParamSpace",
      text: title + " — ParamSpace 项目",
      url: url
    };
    var prefersNative = navigator.share && window.matchMedia &&
      window.matchMedia("(pointer: coarse)").matches;

    if (prefersNative) {
      navigator.share(shareData).catch(function (e) {
        if (e && e.name === "AbortError") return;
        copyText(url).then(function () {
          showToast("链接已复制");
        }).catch(function () {
          showToast("复制失败，请手动复制地址栏链接", true);
        });
      });
      return;
    }

    copyText(url).then(function () {
      showToast("链接已复制");
    }).catch(function () {
      showToast("复制失败，请手动复制地址栏链接", true);
    });
  }

  function bindStaticPage() {
    if (window.__psProjectPagesBound) return;
    window.__psProjectPagesBound = true;

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-project-share]");
      if (!btn) return;
      shareProject(
        btn.getAttribute("data-project-share"),
        btn.getAttribute("data-project-title") || "项目"
      );
    });

    var top = document.getElementById("toTop");
    if (top) {
      top.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  function bootStaticPage() {
    var body = document.body;
    var view = body && body.getAttribute("data-projects-view");
    if (!view) return;

    bindStaticPage();
    var root = body.getAttribute("data-root") || "";
    if (view === "list") renderProjectList(root);
    else if (view === "detail") renderProjectDetail(body.getAttribute("data-project") || "", root);
    cleanPrettyUrl();
  }

  PS.renderProjectList = renderProjectList;
  PS.renderProjectDetail = renderProjectDetail;
  PS.renderProjects = renderProjectList;
  PS.projectDetailHref = detailHref;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootStaticPage);
  } else {
    bootStaticPage();
  }
})();
