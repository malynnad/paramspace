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
      <h3>功能概览</h3>
      <ul>
        <li><strong>多格式导入：</strong>TXT、EPUB、MOBI/AZW、FB2、PDF、DOC、RTF、HTML、Markdown，直接扔进书架。</li>
        <li><strong>三维书架：</strong>按分类、阅读状态、来源筛选，同系列的分卷自动合并。</li>
        <li><strong>沉浸式阅读器：</strong>双页 / 分页 / 滚动三种布局，段落、滑动、封面三种翻页动画，字号行距按书记忆。</li>
        <li><strong>标注系统：</strong>书签、批注、章节内搜索、全书搜索、长按摘录。</li>
        <li><strong>导出档案风 PDF：</strong>书签库按书分组，展开一本就能导出 A4 PDF——封面、档案编号、章节序号、摘录、批注、页眉页码齐全。</li>
      </ul>

      <h3>项目约束</h3>
      <ul>
        <li><strong>仅 Android 26+（8.0）</strong> minSdk 26，只构建 arm64-v8a</li>
        <li><strong>Flutter 固定版本 3.50</strong> pubspec 中 Dart SDK 约束 ^3.11.3</li>
        <li><strong>C++ target</strong> 固定为 mobi + wenku_mobi — 分别负责 mobi 解析和正文转换</li>
      </ul>

      <h3>Releases</h3>
      <p>下载页：<a href="https://gitcode.com/DannyLam/dbook/releases" target="_blank" rel="noopener">DBOOK v0.6.2</a></p>

      <h3>许可证</h3>
      <blockquote><p>GPL v3，详见 LICENSE 与 assets/licenses/。上游来源：mikufoxxx/Wenku8_Flutter（保留原始版权声明）。</p></blockquote>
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
