/* ============================================================
   blog.js — 笔记与文章
   列表按年份分组；详情页复用收藏详情那套排版
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  function renderBlog() {
    var list = PS.blog;

    if (!list.length) {
      PS.app.innerHTML = PS.emptyState(
        "blog",
        "还没写东西",
        "这里放零散的笔记：踩过的坑、想明白的事、看过的东西。"
      );
      return;
    }

    document.title = "Blog · ParamSpace";

    var esc = PS.esc;
    var pad = PS.pad;
    var fmtDate = PS.fmtDate;

    /* 按年份分组，保持时间倒序 */
    var years = [];
    var bucket = {};
    list.forEach(function (p) {
      var y = String(p.date || "").slice(0, 4) || "——";
      if (!bucket[y]) {
        bucket[y] = [];
        years.push(y);
      }
      bucket[y].push(p);
    });

    var body = years
      .map(function (y) {
        var items = bucket[y]
          .map(function (p) {
            return (
              '<a class="blog-row" href="#/blog/' + p.slug + '">' +
                '<span class="blog-date">' + fmtDate(p.date).slice(5) + "</span>" +
                '<span class="blog-main">' +
                  '<span class="blog-title">' + esc(p.title) + "</span>" +
                  '<span class="blog-excerpt">' + esc(p.excerpt || "") + "</span>" +
                "</span>" +
                (p.tag ? '<span class="blog-tag">' + esc(p.tag) + "</span>" : "") +
                '<span class="go">↗</span>' +
              "</a>"
            );
          })
          .join("");

        return (
          '<section class="blog-year">' +
            '<div class="blog-year-head"><span>' + esc(y) + '</span><em>' + pad(bucket[y].length) + " 篇</em></div>" +
            items +
          "</section>"
        );
      })
      .join("");

    PS.app.innerHTML =
      '<section class="page blog">' +
        '<p class="about-kicker kicker-case">$ tail -f ~/notes</p>' +
        '<h1 class="section-title">BLOG<span>' + pad(list.length) + "</span></h1>" +
        '<p class="post-lead">A collection of scattered notes, insights, and observations. Write it down, leave it here.</p>' +
        body +
      "</section>";
  }

  function renderBlogPost(slug) {
    var list = PS.blog;
    var post = PS.findBy(list, slug);
    if (!post) return PS.renderNotFound();

    var i = list.indexOf(post);
    var newer = list[i - 1];
    var older = list[i + 1];
    var esc = PS.esc;

    document.title = post.title + " · ParamSpace";

    var nav =
      '<nav class="post-nav">' +
        (newer
          ? '<a href="#/blog/' + newer.slug + '"><span class="label">← prev</span><span class="name">' + esc(newer.title) + "</span></a>"
          : '<a href="#/blog"><span class="label">← back</span><span class="name">全部文章</span></a>') +
        (older
          ? '<a class="next" href="#/blog/' + older.slug + '"><span class="label">next →</span><span class="name">' + esc(older.title) + "</span></a>"
          : '<a class="next" href="#/blog"><span class="label">end →</span><span class="name">全部文章</span></a>') +
      "</nav>";

    PS.app.innerHTML =
      '<article class="page">' +
        '<a class="back" href="#/blog">← cd ..</a>' +
        '<div class="post-meta">' +
          (post.tag ? '<span class="tag">' + esc(post.tag) + "</span>" : "") +
          "<span>" + PS.fmtDate(post.date) + "</span>" +
          (post.minutes ? "<span>" + post.minutes + " min read</span>" : "") +
        "</div>" +
        '<h1 class="post-title">' + post.title + "</h1>" +
        (post.excerpt ? '<p class="post-lead">' + post.excerpt + "</p>" : "") +
        '<div class="prose">' + post.body + "</div>" +
        nav +
      "</article>";

    PS.onScroll(PS.updateProgress);
    PS.updateProgress();
  }

  PS.renderBlog = renderBlog;
  PS.renderBlogPost = renderBlogPost;
})();
