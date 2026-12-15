#!/usr/bin/env node
/**
 * ParamSpace 编辑服务（本地 + 线上通用）
 *
 *   node serve.mjs                       默认 http://0.0.0.0:8000
 *   PORT=5173 node serve.mjs             换端口
 *   EDITOR_TOKEN=你的密码 node serve.mjs  开启编辑鉴权（线上部署必设）
 *
 * 提供：
 *   1. 静态文件（站点本身 + admin 编辑器）
 *   2. GET  /api/ping    探活 + 返回是否已鉴权
 *   3. POST /api/posts   把编辑器序列化好的内容写回 posts.js（自动备份）
 *   4. POST /api/upload  把封面图存进 assets/
 *
 * 鉴权：设置了 EDITOR_TOKEN 后，/api/posts 和 /api/upload 需要
 *       Authorization: Bearer <EDITOR_TOKEN>，未配置时本地免密（仅本机用）。
 *
 * 写入路径：打包目录在线上只读，运行时生成的 posts.js / assets 统一写到
 *           DATA_DIR（默认 ${TMPDIR}/paramspace）。读取时优先运行时副本，
 *           没有则回退到打包原始文件。注意：该目录不保证跨重启持久化。
 */
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { readFile, writeFile, rename, mkdir, stat, copyFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 8000);

const EDITOR_TOKEN = String(process.env.EDITOR_TOKEN || "");

const DATA_DIR = process.env.DATA_DIR || path.join(process.env.TMPDIR || os.tmpdir() || "/tmp", "paramspace");
const POSTS_SRC = path.join(ROOT, "posts.js");
const POSTS_RUNTIME = path.join(DATA_DIR, "posts.js");
const ASSETS_SRC = path.join(ROOT, "assets");
const ASSETS_RUNTIME = path.join(DATA_DIR, "assets");
const BACKUPS = path.join(DATA_DIR, ".backups");

const MAX_BODY = 16 * 1024 * 1024;
const MAX_IMAGE = 12 * 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
  ".txt": "text/plain; charset=utf-8"
};

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);

/* ---------------- 基础工具 ---------------- */

function sendJSON(res, code, payload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("请求体过大"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJSON(req) {
  const raw = await readBody(req);
  if (!raw.length) throw new Error("请求体为空");
  try {
    return JSON.parse(raw.toString("utf8"));
  } catch {
    throw new Error("请求体不是合法 JSON");
  }
}

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (fwd) return String(fwd).split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "?";
}

/* ---------------- 鉴权 ---------------- */

const fails = new Map(); // ip -> { count, until }

function getBearer(req) {
  const h = req.headers["authorization"] || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : "";
}

function tokenEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function hasValidToken(req) {
  if (!EDITOR_TOKEN) return true; // 未配置 = 本地免密
  return tokenEqual(getBearer(req), EDITOR_TOKEN);
}

// 写操作鉴权：失败返回 false 并已写出 401/429
function requireAuth(req, res) {
  if (!EDITOR_TOKEN) return true;
  const ip = clientIp(req);
  const now = Date.now();
  const rec = fails.get(ip);
  if (rec && rec.until > now) {
    sendJSON(res, 429, { ok: false, error: "尝试次数过多，请稍后再试" });
    return false;
  }
  if (hasValidToken(req)) {
    fails.delete(ip);
    return true;
  }
  if (rec) {
    rec.count += 1;
    if (rec.count >= 15) rec.until = now + 5 * 60 * 1000;
  } else {
    fails.set(ip, { count: 1, until: 0 });
  }
  sendJSON(res, 401, { ok: false, error: "未授权或密码错误", authed: false });
  return false;
}

/* ---------------- posts.js 校验与写入 ---------------- */

async function postsPath() {
  try {
    await stat(POSTS_RUNTIME);
    return POSTS_RUNTIME;
  } catch {
    return POSTS_SRC;
  }
}

function validateSource(source) {
  if (typeof source !== "string" || !source.trim()) throw new Error("缺少 source 内容");
  if (source.length > 4 * 1024 * 1024) throw new Error("内容超过 4MB");
  if (!/window\.POSTS\s*=/.test(source)) throw new Error("不是 posts.js 格式：缺少 window.POSTS =");

  // 语法校验：只编译不执行
  new vm.Script(source, { filename: "posts.js" });

  // 在隔离上下文里跑一遍，确认产出的是数组
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { timeout: 2000 });
  const posts = sandbox.window.POSTS;
  if (!Array.isArray(posts)) throw new Error("window.POSTS 不是数组");
  if (!posts.length) throw new Error("至少保留一条内容，避免首页空白");

  posts.forEach((p, i) => {
    if (!p || typeof p !== "object") throw new Error(`第 ${i + 1} 条不是对象`);
    if (typeof p.slug !== "string" || !p.slug) throw new Error(`第 ${i + 1} 条缺少 slug`);
    if (typeof p.title !== "string" || !p.title) throw new Error(`第 ${i + 1} 条缺少标题`);
    if (typeof p.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.date)) {
      throw new Error(`第 ${i + 1} 条日期格式不对`);
    }
  });

  return posts.length;
}

async function countPosts() {
  try {
    const file = await postsPath();
    const raw = await readFile(file, "utf8");
    const sandbox = { window: {} };
    vm.createContext(sandbox);
    vm.runInContext(raw, sandbox, { timeout: 2000 });
    return Array.isArray(sandbox.window.POSTS) ? sandbox.window.POSTS.length : 0;
  } catch {
    return 0;
  }
}

async function backupCurrent() {
  let src;
  try {
    src = await postsPath();
    await stat(src);
  } catch {
    return null;
  }

  await mkdir(BACKUPS, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+$/, "").replace("T", "-");
  const dest = path.join(BACKUPS, `posts-${stamp}.js`);
  await copyFile(src, dest);

  const files = (await readdir(BACKUPS)).filter((f) => f.startsWith("posts-") && f.endsWith(".js")).sort();
  while (files.length > 30) {
    const old = files.shift();
    await unlink(path.join(BACKUPS, old)).catch(() => {});
  }

  return path.relative(DATA_DIR, dest);
}

async function savePosts(source) {
  const count = validateSource(source);
  const backup = await backupCurrent();
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${POSTS_RUNTIME}.tmp`;
  await writeFile(tmp, source, "utf8");
  await rename(tmp, POSTS_RUNTIME);
  return { count, backup };
}

/* ---------------- 图片上传 ---------------- */

async function saveUpload(payload) {
  const name = String(payload.name || "image");
  const ext = path.extname(name).toLowerCase();
  if (!IMAGE_EXT.has(ext)) throw new Error("只支持 jpg / png / webp / avif / gif");

  const data = Buffer.from(String(payload.data || ""), "base64");
  if (!data.length) throw new Error("图片内容为空");
  if (data.length > MAX_IMAGE) throw new Error("图片超过 12MB");

  const base =
    path
      .basename(name, path.extname(name))
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";

  await mkdir(ASSETS_RUNTIME, { recursive: true });

  let file = `${base}${ext}`;
  let n = 1;
  for (;;) {
    try {
      await stat(path.join(ASSETS_RUNTIME, file));
      file = `${base}-${n++}${ext}`;
    } catch {
      break;
    }
  }

  await writeFile(path.join(ASSETS_RUNTIME, file), data);
  return `assets/${file}`;
}

/* ---------------- 静态文件 ---------------- */

function resolveStatic(pathname) {
  let rel = pathname === "/" ? "/index.html" : pathname;
  rel = decodeURIComponent(rel);
  const abs = path.resolve(ROOT, "." + rel);
  if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) return null;
  return abs;
}

function streamFile(req, res, abs, info) {
  const ext = path.extname(abs).toLowerCase();
  const noStore = [".html", ".js", ".mjs", ".css", ".json"].includes(ext);
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Content-Length": info.size,
    "Cache-Control": noStore ? "no-store" : "public, max-age=3600"
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(abs).pipe(res);
}

async function serveAsset(req, res, pathname) {
  const rel = decodeURIComponent(pathname.slice("/assets/".length));
  const safe = rel.split("/").filter(Boolean).join("/");
  const candidates = [path.join(ASSETS_RUNTIME, safe), path.join(ASSETS_SRC, safe)];
  for (const abs of candidates) {
    if (abs !== ASSETS_RUNTIME && !abs.startsWith(ASSETS_RUNTIME + path.sep) &&
        abs !== ASSETS_SRC && !abs.startsWith(ASSETS_SRC + path.sep)) continue;
    try {
      const info = await stat(abs);
      if (info.isFile()) return streamFile(req, res, abs, info);
    } catch {
      /* 试下一个 */
    }
  }
  return sendJSON(res, 404, { ok: false, error: "文件不存在：" + pathname });
}

async function serveStatic(req, res, pathname) {
  const abs = resolveStatic(pathname);
  if (!abs) return sendJSON(res, 403, { ok: false, error: "禁止访问" });

  let info;
  try {
    info = await stat(abs);
  } catch {
    return sendJSON(res, 404, { ok: false, error: "文件不存在：" + pathname });
  }

  if (info.isDirectory()) {
    res.writeHead(302, { Location: pathname.replace(/\/?$/, "/") + "index.html" });
    return res.end();
  }

  return streamFile(req, res, abs, info);
}

/* ---------------- 路由 ---------------- */

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = url.pathname;

  try {
    if (pathname === "/api/ping" && req.method === "GET") {
      const count = await countPosts();
      return sendJSON(res, 200, {
        ok: true,
        authed: hasValidToken(req),
        locked: !!EDITOR_TOKEN,
        posts: count
      });
    }

    if (pathname === "/api/posts" && req.method === "POST") {
      if (!requireAuth(req, res)) return;
      const payload = await readJSON(req);
      const result = await savePosts(payload.source);
      console.log(
        `[${new Date().toLocaleTimeString("zh-CN")}] 已保存 posts.js · ${result.count} 篇` +
          (result.backup ? ` · 备份 ${result.backup}` : "")
      );
      return sendJSON(res, 200, { ok: true, count: result.count, backup: result.backup });
    }

    if (pathname === "/api/upload" && req.method === "POST") {
      if (!requireAuth(req, res)) return;
      const payload = await readJSON(req);
      const saved = await saveUpload(payload);
      console.log(`[${new Date().toLocaleTimeString("zh-CN")}] 已上传 ${saved}`);
      return sendJSON(res, 200, { ok: true, path: saved });
    }

    if (pathname.startsWith("/api/")) {
      return sendJSON(res, 404, { ok: false, error: "没有这个接口" });
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJSON(res, 405, { ok: false, error: "不支持的方法" });
    }

    // posts.js 优先读运行时副本（编辑器保存后即时生效），没有则回退打包原件
    if (pathname === "/posts.js") {
      for (const abs of [POSTS_RUNTIME, POSTS_SRC]) {
        try {
          const info = await stat(abs);
          if (info.isFile()) return streamFile(req, res, abs, info);
        } catch {
          /* 试下一个 */
        }
      }
      return sendJSON(res, 404, { ok: false, error: "posts.js 不存在" });
    }

    if (pathname.startsWith("/assets/")) {
      return await serveAsset(req, res, pathname);
    }

    return await serveStatic(req, res, pathname);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("请求出错：", message);
    return sendJSON(res, 400, { ok: false, error: message });
  }
});

server.listen(PORT, HOST, () => {
  console.log("");
  console.log("  ParamSpace 服务已启动");
  console.log("  编辑器  http://" + HOST + ":" + PORT + "/admin.html");
  console.log("  站点    http://" + HOST + ":" + PORT + "/");
  console.log("  鉴权    " + (EDITOR_TOKEN ? "已开启（EDITOR_TOKEN）" : "未开启（本地免密）"));
  console.log("  数据目录 " + DATA_DIR);
  console.log("  Ctrl+C 退出");
  console.log("");
});

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(`端口 ${PORT} 已被占用，换一个：PORT=5174 node serve.mjs`);
    process.exit(1);
  }
  throw err;
});
