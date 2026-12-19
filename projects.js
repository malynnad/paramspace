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
    summary: "",
    why: "不引框架是因为内容结构很简单，用不着 React 那一套，拆成多文件，编辑器也做成离线优先，改完直接下载覆盖，省掉维护一个服务端的成本。",
    stack: [
      "HTML",
      "CSS",
      "原生JS",
      "Cloudflare Pages"
    ],
    links: [
      { text: "GitHub · malynnad/paramspace", href: "https://github.com/malynnad/paramspace" }
    ]
  }
];
