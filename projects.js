/* 自有项目数据：供 js/projects.js 渲染
   platform: 自由填写（android / desktop / web / cli …），按值自动分组
   readme:   正文，支持 HTML（h3 / p / ul / li / blockquote / pre / code / a / strong）
   stack:    项目标签 / 技术栈数组，列表页和详情页共用
   links:    [{ text, href, type?: "primary" | "download" }]
             本地文件写站点根目录下的相对路径，例如 assets/downloads/Collect-v0.1.0.zip */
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
      <p>当前发布版本：DBOOK v0.6.2。</p>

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
      { text: "下载 DBOOK v0.6.2", href: "https://gitcode.com/DannyLam/dbook/releases", type: "primary" },
      { text: "GitHub", href: "https://github.com/malynnad/dbook" },
      { text: "AtomGit", href: "https://gitcode.com/DannyLam/dbook" },
      { text: "Gitee", href: "https://gitee.com/dannylam/dbook" }
    ]
  },
  {
    slug: "collect",
    platform: "browser",
    title: "Collect",
    year: "2026",
    summary: "Chrome / Edge（Manifest V3）扩展：按顺序收集当前漫画章节的图片，筛选、拼接并打包为图片型 EPUB。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>章节探测：</strong>工具栏弹窗读取当前标签页，展示命中的适配器、书名、章节与图片数量；支持填写自定义 CSS 图片选择器并按域名记住。</li>
        <li><strong>预览与整理：</strong>条漫式连续预览，可勾选排除、移动、四色标记、分组、设置封面，以及追加网络图片、本地文件或选集清单。</li>
        <li><strong>跨页拼接：</strong>确认导出后会保存「拼接草稿」。下一页勾选「拼接上一页」，即可把多页内容接成一本 EPUB，并在预览区按来源页区分后统一编排。</li>
        <li><strong>本地生成 EPUB：</strong>纯 JavaScript 完成图片读取、EPUB 3 组装和 ZIP 打包，生成带书名、作者、封面与目录的图片型电子书，无需外部服务。</li>
      </ul>

      <h3>下载与安装</h3>
      <p>点击页面顶部的发布包按钮下载并解压，打开 <code>chrome://extensions/</code> 或 <code>edge://extensions/</code>，开启「开发人员模式」，点击「加载解压缩的扩展」，选择解压得到的 <code>Collect</code> 文件夹。</p>

      <h3>适配与实现</h3>
      <ul>
        <li><strong>站点适配：</strong>内置 songzi、manwaut 与集英社百万漫画适配器；通用模式扫描 <code>img</code>、懒加载属性与 <code>srcset</code>，过滤导航、广告位和小图。站点改版后也可能通过自定义选择器补充。</li>
        <li><strong>数据流：</strong><code>popup.js</code> 通过 <code>content/content.js</code> 探测并读取页面；<code>export.js</code> 负责预览、缓存、选集与导出；<code>lib/epub.js</code> 和 <code>lib/zip.js</code> 负责最终文件生成。</li>
      </ul>
      `,
    stack: [
      "JavaScript",
      "Chrome Extension",
      "Manifest V3",
      "EPUB 3",
      "IndexedDB"
    ],
    links: [
      { text: "下载 Collect v0.1.0（ZIP）", href: "assets/downloads/Collect-v0.1.0.zip", type: "download" }
    ]
  }
];
