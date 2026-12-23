#!/usr/bin/env node
"use strict";

/**
 * 依据 projects.js 同步项目入口页。
 *
 * 用法：
 *   node tools/sync-project-pages.js
 *   node tools/sync-project-pages.js --check
 *
 * 页面正文、标签和按钮由浏览器读取 projects.js 动态渲染；
 * 本脚本负责创建 /projects/ 与 /projects/{slug}/index.html 入口及基础 meta。
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "projects.js");
const PROJECTS_DIR = path.join(ROOT, "projects");
const CHECK = process.argv.includes("--check");

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%230b0b0c'/%3E%3Ctext x='32' y='45' font-size='34' font-family='Menlo,monospace' font-weight='700' fill='%23c8f751' text-anchor='middle'%3EP%3C/text%3E%3C/svg%3E";

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

function loadProjects() {
  const source = fs.readFileSync(DATA_FILE, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { filename: DATA_FILE, timeout: 2000 });
  const projects = sandbox.window.PROJECTS;
  if (!Array.isArray(projects)) throw new Error("projects.js 没有导出 window.PROJECTS 数组");

  const seen = new Set();
  projects.forEach(function (project, index) {
    const slug = String(project.slug || "").trim();
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug)) {
      throw new Error("第 " + (index + 1) + " 个项目的 slug 不合法：" + slug);
    }
    if (seen.has(slug)) throw new Error("slug 重复：" + slug);
    seen.add(slug);
  });
  return projects;
}

function logo(root) {
  return (
    '<a class="logo" href="' + root + 'index.html#/" aria-label="ParamSpace 首页">' +
      '<span class="logo-btn">' +
        '<span class="logo-bg" aria-hidden="true"></span>' +
        '<span class="logo-icon">' +
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M7.5 7L3 12L7.5 17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />' +
            '<path d="M13 4L11 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />' +
            '<path d="M16.5 7L21 12L16.5 17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />' +
          "</svg>" +
        "</span>" +
      "</span>" +
      '<span class="logo-text">PARAMSPACE</span>' +
    "</a>"
  );
}

function topbar(root, view) {
  const home = root + "index.html#/";
  return (
    '<header class="topbar">' +
      logo(root) +
      '<p class="topbar-mid"><i></i> AI · TOOLS · OPEN SOURCE</p>' +
      '<nav class="topbar-nav" aria-label="主导航">' +
        '<a href="' + home + '">collector</a>' +
        '<a href="' + root + 'projects/index.html"' + (view !== "home" ? ' class="is-active"' : "") + ">projects</a>" +
        '<a href="' + home + 'blog">blog</a>' +
        '<a href="' + home + 'about">about</a>' +
      "</nav>" +
    "</header>"
  );
}

function page(options) {
  const root = options.root;
  const bodyAttrs =
    ' data-projects-view="' + esc(options.view) + '"' +
    (options.project ? ' data-project="' + esc(options.project) + '"' : "") +
    ' data-root="' + esc(root) + '"';

  return (
    "<!DOCTYPE html>\n" +
    '<html lang="zh-CN">\n' +
    "<head>\n" +
    '  <meta charset="utf-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />\n' +
    "  <title>" + esc(options.title) + "</title>\n" +
    '  <meta name="description" content="' + esc(options.description) + '" />\n' +
    '  <meta name="theme-color" content="#0b0b0c" />\n' +
    '  <meta property="og:type" content="website" />\n' +
    '  <meta property="og:site_name" content="ParamSpace" />\n' +
    '  <meta property="og:title" content="' + esc(options.title) + '" />\n' +
    '  <meta property="og:description" content="' + esc(options.description) + '" />\n' +
    '  <link rel="icon" href="' + FAVICON + '" />\n' +
    '  <link rel="stylesheet" href="' + root + 'styles.css" />\n' +
    "</head>\n" +
    "<body" + bodyAttrs + ">\n" +
    '  <div class="read-progress" id="readProgress" aria-hidden="true"></div>\n' +
    "  " + topbar(root, options.view) + "\n" +
    '  <main id="app"></main>\n' +
    '  <footer class="site-foot">\n' +
    "    <span>© 2026 ParamSpace</span>\n" +
    "    <span>handcrafted · no framework</span>\n" +
    '    <button class="to-top" id="toTop" type="button">top ↑</button>\n' +
    "  </footer>\n" +
    '  <div class="share-toast" role="status" aria-live="polite"></div>\n' +
    '  <script src="' + root + 'projects.js" defer></script>\n' +
    '  <script src="' + root + 'js/core.js" defer></script>\n' +
    '  <script src="' + root + 'js/projects.js?v=2" defer></script>\n' +
    "</body>\n" +
    "</html>\n"
  );
}

function renderListPage() {
  return page({
    view: "list",
    root: "../",
    title: "Projects · ParamSpace",
    description: "ParamSpace 的自有项目：可下载、可查看详情，并支持直接复制分享链接。"
  });
}

function renderDetailPage(project) {
  return page({
    view: "detail",
    project: project.slug,
    root: "../../",
    title: project.title + " · Projects · ParamSpace",
    description: project.summary || (project.title + " — ParamSpace 项目")
  });
}

function main() {
  const projects = loadProjects();
  const outputs = new Map();

  outputs.set(path.join(PROJECTS_DIR, "index.html"), renderListPage());
  projects.forEach(function (project) {
    outputs.set(
      path.join(PROJECTS_DIR, project.slug, "index.html"),
      renderDetailPage(project)
    );
  });

  if (CHECK) {
    const stale = [];
    outputs.forEach(function (content, file) {
      if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== content) stale.push(file);
    });
    if (stale.length) {
      console.error("项目入口页需要同步：");
      stale.forEach(function (file) {
        console.error("  " + path.relative(ROOT, file));
      });
      process.exit(1);
    }
    console.log("项目入口页已是最新：" + outputs.size + " 个 HTML");
    return;
  }

  let changed = 0;
  outputs.forEach(function (content, file) {
    if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === content) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    changed += 1;
    console.log("synced " + path.relative(ROOT, file));
  });

  if (!changed) console.log("项目入口页已是最新：" + outputs.size + " 个 HTML");

  const active = new Set(projects.map(function (project) { return project.slug; }));
  if (fs.existsSync(PROJECTS_DIR)) {
    fs.readdirSync(PROJECTS_DIR, { withFileTypes: true }).forEach(function (entry) {
      if (!entry.isDirectory() || active.has(entry.name)) return;
      const stalePage = path.join(PROJECTS_DIR, entry.name, "index.html");
      if (fs.existsSync(stalePage)) {
        console.warn("提示：发现已不在 projects.js 里的旧项目目录 projects/" + entry.name + "/（未自动删除）");
      }
    });
  }
}

main();
