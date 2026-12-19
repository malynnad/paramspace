/* 自有项目数据：供 js/projects.js 渲染
   platform: 自由填写（android / desktop / web / cli …），按值自动分组
   readme:   正文，支持 HTML（h3 / p / ul / li / blockquote / pre / code / a / strong）
   stack:    技术栈标签数组
   links:    [{ text, href }] */
window.PROJECTS = [
  {
    slug: "dbook",
    platform: "android",
    title: "dbook",
    year: "2026",
    summary: "基于 Wenku8 Flutter 0.5.6 的 Android 定制版，专注本地书籍管理与离线阅读。",
    readme: `
      <p>一个把「下载、整理、读」三件事塞进同一台手机的工具。原生 Flutter 重写界面，但保留了 Wenku8 的书源规则，所以老的订阅和书单能直接用。</p>

      <h3>它能做什么</h3>
      <ul>
        <li><strong>多格式导入。</strong>TXT、EPUB、MOBI/AZW、FB2、PDF、DOC、RTF、HTML、Markdown，直接扔进书架。</li>
        <li><strong>三维书架。</strong>按分类、阅读状态、来源筛选，同系列的分卷自动合并。</li>
        <li><strong>沉浸式阅读器。</strong>双页 / 分页 / 滚动三种布局，段落、滑动、封面三种翻页动画，字号行距按书记忆。</li>
        <li><strong>标注系统。</strong>书签、批注、章节内搜索、全书搜索、长按摘录。</li>
        <li><strong>导出档案风 PDF。</strong>书签库按书分组，展开一本就能导出 A4 PDF——封面、档案编号、章节序号、摘录、批注、页眉页码齐全。</li>
      </ul>

      <h3>为什么值得单独说</h3>
      <p>导出那一块做得比同类工具讲究。走的是<strong>原生矢量排版</strong>加系统字体，文字在 PDF 里仍然可选中、可搜索，而且不打包字体文件——安装包体积没有因此变大。</p>
      <p>批量清理书签也是同样的思路：长按删除后，红色进度条要填满才弹确认，避免手滑清空整本书的批注。</p>

      <blockquote><p>读书软件最难的不是排版，是让「读到哪里了」这件事跨设备、跨版本都不丢。</p></blockquote>

      <h3>其他细节</h3>
      <ul>
        <li>备份与恢复：书籍、分类、偏好一键导出导入，纯文件方式，不经过服务器。</li>
        <li>本地统计：阅读时长、节奏、书籍分布、标记覆盖率。</li>
        <li>深色 / 浅色主题，支持系统 Monet 取色，阅读器还能独立配色。</li>
        <li>档案化编号：<code>NO-xxxxx</code> 格式，书架、详情页、评论页保持一致。</li>
      </ul>
    `,
    stack: [
      "Dart",
      "Kotlin",
      "HTML",
      "Swift",
      "Python",
      "Other"
    ],
    links: [
      { text: "GitHub", href: "https://github.com/malynnad/dbook" },
      { text: "AtomGit", href: "https://gitcode.com/DannyLam/dbook" },
      { text: "Gitee", href: "https://gitee.com/dannylam/dbook" }
    ]
  }
];
