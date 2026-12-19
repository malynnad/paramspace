/* 笔记数据：供 js/blog.js 渲染
   字段比收藏简单：slug / title / date / tag / excerpt / body */
window.BLOG = [
  {
    slug: "why-no-framework",
    title: "为什么这个站不用框架",
    date: "2026-12-19",
    tag: "随笔",
    minutes: 3,
    excerpt: "PARAMSPACE的最初是打算起node服务器走线上更新的，但每次更新还需要重启服务，安全又不想折腾，就换成了离线版。edit—save—git push就完成更新了。",
    body: `
      <p>搭个人站最容易犯的错，是先选技术栈再想内容。React、Next、Astro 随便挑一个，脚手架跑起来，然后发现真正要写的东西只有十几页。</p>

      <h3>三个问题</h3>
      <ul>
        <li><strong>内容会动态变吗？</strong>不会。全是静态文章，改一次发一次。</li>
        <li><strong>需要状态管理吗？</strong>不需要。唯一的状态是当前路由，一个 hash 够了。</li>
        <li><strong>构建步骤能带来什么？</strong>压缩、打包、SSR——对一个十几页的站来说，收益小于它带来的维护成本。</li>
      </ul>

      <p>所以这个站的依赖数是 0。改一行 CSS，刷新就看见；部署就是把文件推上去。</p>

      <blockquote><p>框架解决的是复杂度，不是能力。没有复杂度的时候引进来，等于给自己添麻烦。</p></blockquote>
    `
  }
];
