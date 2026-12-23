/* ============================================================
   shell.js — 终端组件
   首页内嵌的 shell 和独立的 CLI 页共用这一套
   ============================================================ */
(function () {
  "use strict";

  var PS = window.PS;

  /**
   * 挂载一个可交互的终端
   * @param {string} formId
   * @param {string} inputId
   * @param {string} outId
   * @param {{focus?:boolean, welcome?:boolean}} [opts]
   */
  function mountShell(formId, inputId, outId, opts) {
    var form = document.getElementById(formId);
    var input = document.getElementById(inputId);
    var out = document.getElementById(outId);
    if (!form || !input || !out) return null;

    var history = [];
    var cursor = -1;

    function line(html, cls) {
      var p = document.createElement("p");
      if (cls) p.className = cls;
      p.innerHTML = html;
      out.appendChild(p);
      out.scrollTop = out.scrollHeight;
    }

    function find(arg) {
      if (!arg) return null;
      if (/^\d+$/.test(arg)) return PS.collector[Number(arg) - 1] || null;
      return PS.findBy(PS.collector, arg);
    }

    function run(raw) {
      var cmd = raw.trim();
      if (!cmd) return;
      line('<span class="ok">➜ ~</span> ' + PS.esc(cmd));

      var parts = cmd.split(/\s+/);
      var name = parts[0].toLowerCase();
      var arg = parts.slice(1).join(" ");

      if (name === "help") {
        line("可用命令：");
        line("  ls                  列出全部收藏");
        line("  open &lt;序号|名称&gt;    打开收藏（open 2 / open magpie）");
        line("  cat &lt;序号|名称&gt;     查看简介");
        line("  projects            我的项目");
        line("  blog                笔记与文章");
        line("  about               关于本站");
        line("  clear               清屏", "dim");
        return;
      }

      if (name === "ls") {
        var narrow = window.innerWidth < 520;
        PS.collector.forEach(function (p, i) {
          line(
            PS.pad(i + 1) + "  " + p.slug.padEnd(narrow ? 12 : 14, " ") + p.tag +
            "  ·  " + p.stack + (narrow ? "" : "  ·  " + PS.fmtDate(p.date))
          );
        });
        return;
      }

      if (name === "open") {
        var p = find(arg.replace(/^\.\//, ""));
        if (!p) return line("没有找到这条收藏：" + PS.esc(arg), "err");
        line("打开 " + p.slug + " …", "dim");
        location.hash = "#/collector/" + p.slug;
        return;
      }

      if (name === "cat") {
        var c = find(arg);
        if (!c) return line("没有找到这条收藏：" + PS.esc(arg), "err");
        line("<b>" + PS.esc(c.title) + "</b>");
        line(PS.esc(c.excerpt));
        return;
      }

      if (name === "projects") { location.href = "./projects/index.html"; return; }
      if (name === "blog") { location.hash = "#/blog"; return; }
      if (name === "about") { location.hash = "#/about"; return; }

      if (name === "clear") {
        out.innerHTML = "";
        return;
      }

      if (name === "whoami") return line("visitor", "dim");

      line("command not found: " + PS.esc(name), "err");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value;
      history.push(v);
      cursor = history.length;
      input.value = "";
      run(v);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!history.length) return;
        cursor = Math.max(0, cursor - 1);
        input.value = history[cursor] || "";
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        cursor = Math.min(history.length, cursor + 1);
        input.value = history[cursor] || "";
      }
    });

    out.addEventListener("click", function () { input.focus(); });

    if (opts && opts.welcome) {
      line("ParamSpace shell · v1.0", "ok");
      line("输入 <b>help</b> 查看命令，<b>ls</b> 列出全部收藏。", "dim");
      line("", "dim");
    }

    if (opts && opts.focus && window.innerWidth >= 900) {
      setTimeout(function () { input.focus(); }, 120);
    }

    return { run: run };
  }

  /* ---------------- 独立 CLI 页 ---------------- */

  function renderCli() {
    document.title = "CLI · ParamSpace";

    PS.app.innerHTML =
      '<section class="cli">' +
        '<div class="cli-head">' +
          '<span class="cli-dots"><i></i><i></i><i></i></span>' +
          "<span>PARAMSPACE — SHELL — ZSH</span>" +
        "</div>" +
        '<form class="cli-line" id="cliForm" autocomplete="off">' +
          '<span class="cli-ps1">➜ ~</span>' +
          '<input id="cliInput" placeholder="help" spellcheck="false" aria-label="命令输入" />' +
        "</form>" +
        '<div class="cli-quick" id="cliQuick">' +
          '<button type="button" data-cmd="ls">ls</button>' +
          '<button type="button" data-cmd="help">help</button>' +
          '<button type="button" data-cmd="open 1">open 1</button>' +
          '<button type="button" data-cmd="cat 3">cat 3</button>' +
          '<button type="button" data-cmd="projects">projects</button>' +
        "</div>" +
        '<div class="cli-out" id="cliOut"></div>' +
      "</section>";

    var api = mountShell("cliForm", "cliInput", "cliOut", { focus: true, welcome: true });
    var quick = document.getElementById("cliQuick");
    var cliForm = document.getElementById("cliForm");

    if (quick && api) {
      quick.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-cmd]");
        if (!btn) return;
        quick.classList.add("is-hidden");
        api.run(btn.getAttribute("data-cmd"));
        var input = document.getElementById("cliInput");
        if (input && window.innerWidth >= 900) input.focus();
      });
    }

    if (quick && cliForm) {
      cliForm.addEventListener("submit", function () { quick.classList.add("is-hidden"); });
    }
  }

  PS.mountShell = mountShell;
  PS.renderCli = renderCli;
})();
