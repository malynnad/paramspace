/* 自有项目数据：供 js/projects.js 渲染
   platform: mobile | desktop | web
   stack:    技术栈标签数组
   links:    [{ text, href }] */
window.PROJECTS = [
  {
    slug: "paramspace",
    platform: "web",
    title: "ParamSpace",
    year: "2026",
    summary: "你现在看的这个站。零框架、零构建的静态站点，加一个可视化内容编辑器。",
    why: "不引框架是因为内容结构很简单，用不着 React 那一套；拆成多文件而不是单文件，是因为栏目从 1 个涨到 3 个之后，单文件改起来找不到地方。编辑器做成离线优先，改完直接下载覆盖，省掉维护一个服务端的成本。",
    stack: ["HTML", "CSS", "原生 JS", "Cloudflare Pages"],
    links: [
      { text: "GitHub · malynnad/paramspace", href: "https://github.com/malynnad/paramspace" }
    ]
  }
];
