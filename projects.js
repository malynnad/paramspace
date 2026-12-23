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
    slug: "dbooks",
    platform: "windows",
    title: "dbooks",
    year: "2026",
    summary: "基于 Wenku8 Flutter 0.5.6 定制的 Windows 本地电子书阅读器，专注本地书籍管理、离线阅读与笔记导出。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>多格式本地导入：</strong>TXT、EPUB、MOBI / AZW / AZW3 / PRC、PDF、FB2、DOC / DOCX、RTF、HTML、Markdown，支持 ZIP 批量导入。</li>
        <li><strong>立体书架与双栏浏览：</strong>左侧立体书架配合翻页动效，右侧列表联动，可按分类、阅读状态和来源筛选，并合并同系列分卷。</li>
        <li><strong>双内核阅读器：</strong>PDF 使用 pdfrx / PDFium 矢量渲染与按需加载；EPUB、MOBI、TXT 通过 foliate-js（WebView2）统一排版，图片型 MOBI 会自动识别为固定版式。</li>
        <li><strong>阅读进度与标注：</strong>按书保存章节、页码和百分比进度，重新打开自动恢复；支持书签、批注、章节内搜索、全书搜索和长按摘录。</li>
        <li><strong>笔记导出与备份：</strong>书签库按书分组导出 A4 档案风 PDF，文字可选中搜索；书籍、分类和偏好可通过纯文件方式备份与恢复。</li>
      </ul>

      <h3>下载与仓库</h3>
      <p>当前仓库提供 Windows 端源码与 MSI 构建脚本，暂未发布现成安装包。获取源码后可运行 <code>flutter build windows --release</code> 构建 <code>dbooks.exe</code>，也可以用 WiX Toolset v3 配合 <code>installer/build_msi.ps1</code> 生成单文件 MSI。</p>

      <h3>项目约束</h3>
      <ul>
        <li><strong>仅 Windows 10+：</strong>只构建 Windows x64，已移除 Android / iOS / 鸿蒙入口，以及在线书源、云同步与账号体系。</li>
        <li><strong>技术栈：</strong>Flutter 3.50、Dart SDK <code>^3.11.3</code>、WebView2、pdfrx / PDFium、foliate-js，当前版本 <code>0.6.2+2280</code>。</li>
      </ul>
      `,
    stack: [
      "Dart",
      "Flutter",
      "Windows",
      "WebView2",
      "EPUB",
      "PDF"
    ],
    links: [
      { text: "GitHub 仓库", href: "https://github.com/malynnad/dbooks", type: "primary" },
      { text: "下载源码 ZIP", href: "https://github.com/malynnad/dbooks/archive/refs/heads/main.zip" },
      { text: "版本说明", href: "https://github.com/malynnad/dbooks/blob/main/CHANGELOG.md" }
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
  },
  {
    slug: "study-buddy",
    platform: "desktop",
    title: "Study-buddy",
    year: "2026",
    summary: "可自托管的小学五年级 AI 练习应用：按教材章节出题、屏幕作答、自动批改，并用错题与薄弱知识点驱动巩固练习。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>AI 按章节出题：</strong>先选学科、学期与单元，再选 10–50 题；题量较大时会自动按 10 题一批并行生成，缩短等待时间。</li>
        <li><strong>多题型作答与判分：</strong>覆盖选择、填空、计算、应用题，数学还支持方格纸作图题，按对称、平移、面积等几何性质自动判分并给出错因。</li>
        <li><strong>错题本与学情分析：</strong>答错自动收录，可标记掌握、按学科筛选、一键再练；按知识点正确率生成薄弱点画像，并针对薄弱点继续出巩固题。</li>
        <li><strong>四科教材覆盖：</strong>面向深圳小学五年级，覆盖数学（北师大版）、语文（统编版）、英语（沪教牛津深圳版）与科学（教科版）。</li>
        <li><strong>本地数据与费用：</strong>练习记录、错题、设置和 API Key 只保存在本机 <code>data/</code>；每次出题与分析都会显示 tokens 和预估金额。</li>
      </ul>

      <h3>使用方式</h3>
      <p>安装 Node.js 22 或更高版本，下载源码后双击 macOS 的 <code>启动.command</code> 或 Windows 的 <code>启动.bat</code>，浏览器会打开本地页面。推荐在设置中配置 DeepSeek 或其他 OpenAI 兼容服务；没有 API Key 时，数学五上与语文五上有内置离线示例题库兜底。</p>

      <h3>技术实现</h3>
      <ul>
        <li><strong>零依赖：</strong>无需 <code>npm install</code> 或构建步骤，后端使用 Node 内置 HTTP 服务与 <code>node:sqlite</code>，前端为原生 JavaScript。</li>
        <li><strong>跨平台：</strong>支持 macOS、Windows 和 Linux；多步生成、答案解析与坏题重试由服务端统一处理。</li>
      </ul>
      `,
    stack: [
      "JavaScript",
      "Node.js",
      "SQLite",
      "HTML",
      "CSS",
      "LLM"
    ],
    links: [
      { text: "GitHub 仓库", href: "https://github.com/malynnad/study-buddy", type: "primary" },
      { text: "Gitee 镜像", href: "https://gitee.com/dannylam/study-buddy" },
      { text: "下载源码 ZIP", href: "https://github.com/malynnad/study-buddy/archive/refs/heads/main.zip" }
    ]
  },
  {
    slug: "wb-usage",
    platform: "cli",
    title: "wb-usage",
    year: "2026",
    summary: "读取本机 WorkBuddy 会话数据的用量面板：统计 token、上下文占用、耗时分解与 credit，全程不联网、不上传。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>用量与上下文：</strong>查看最近 7 / 30 天的 token、credit 趋势、当前会话上下文占用，以及上下文增长曲线中的压缩记录。</li>
        <li><strong>耗时与模型分析：</strong>把每轮耗时拆成模型、工具与其他部分；按模型统计消耗和单 M token 成本，并按 token 排序近期会话。</li>
        <li><strong>三种使用形态：</strong>命令行报告（<code>summary</code> / <code>live</code> / <code>watch</code>）、自包含单文件 HTML 快照，或安装为 WorkBuddy 左侧栏常驻面板。</li>
        <li><strong>本地与隐私：</strong>Python 标准库实现，无第三方依赖、不发起网络请求，不修改会话文件；解析结果按文件变化缓存在本机。</li>
      </ul>

      <h3>安装与使用</h3>
      <p>克隆仓库后执行 <code>bash install.sh</code> 可安装为 WorkBuddy Skill，然后在对话中说「看下用量统计」；也可以直接运行 <code>python3 scripts/usage.py summary --days 7</code>。分享导出的 HTML 前可加 <code>--redact</code> 隐去本地路径、会话标题与提问原文。</p>

      <h3>兼容性</h3>
      <p>当前版本 1.4.0，仅在 macOS 14 + WorkBuddy 2.176.0 / 5.13.1 实测；Linux 理论上兼容，Windows 尚未实测。工具解析的是 WorkBuddy 内部文件格式，应用改版后字段可能变化。</p>
      `,
    stack: [
      "Python",
      "SQLite",
      "CLI",
      "HTML"
    ],
    links: [
      { text: "GitHub 仓库", href: "https://github.com/malynnad/wb-usage", type: "primary" },
      { text: "Gitee 镜像", href: "https://gitee.com/dannylam/wb-usage" },
      { text: "GitCode 镜像", href: "https://gitcode.com/DannyLam/wb-usage" },
      { text: "下载源码 ZIP", href: "https://github.com/malynnad/wb-usage/archive/refs/heads/main.zip" }
    ]
  },
  {
    slug: "listener",
    platform: "android",
    title: "Listener",
    year: "2026",
    summary: "把本地音乐、B 站音源和网络电台整合在一起的 Android 播放器，支持下载编辑、媒体库与封面歌词补全。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>一体化媒体库：</strong>按歌曲、专辑、艺人、播放列表组织内容，可新建歌单并将本地与 B 站曲目混排；底部播放栏切换页面不中断播放。</li>
        <li><strong>下载与编辑：</strong>扫描本机音乐或搜索 B 站下载歌曲，完成后可在编辑页补全歌名、专辑、年份、封面和歌词，并通过 iTunes / LRCLIB 自动补全。</li>
        <li><strong>网络电台：</strong>按热门榜、关键词或国家筛选电台，并收藏常听频道。</li>
        <li><strong>格式覆盖：</strong>支持 MP3、FLAC、M4A、AAC、WAV、OGG、OPUS、WMA、APE、ALAC、AIFF；标签尽量写回文件，失败时会明确提示。</li>
      </ul>

      <h3>安装与版本</h3>
      <p>面向 Android 7.0+，仅提供 arm64 安装包，约 28 MB。当前版本 v0.2.10，APK 发布在 Gitee Releases 与 GitCode Releases；GitHub 仅托管源码。</p>

      <h3>技术与边界</h3>
      <ul>
        <li><strong>技术栈：</strong>Flutter + mpv，曲库、歌单、队列与 B 站登录态均保存在本机。</li>
        <li><strong>使用边界：</strong>B 站部分使用非官方 Web 接口，面向个人学习与本地收听；项目采用 MIT 许可。</li>
      </ul>
      `,
    stack: [
      "Flutter",
      "Dart",
      "Android",
      "mpv"
    ],
    links: [
      { text: "下载 Android APK", href: "https://gitee.com/dannylam/listener/releases", type: "primary" },
      { text: "GitCode Releases", href: "https://gitcode.com/DannyLam/Listener/releases" },
      { text: "GitHub 源码", href: "https://github.com/malynnad/Listener" }
    ]
  },
  {
    slug: "ragchat",
    platform: "android",
    title: "RAGchat",
    year: "2026",
    summary: "本地优先的 Android 记忆陪聊 App：基于 Flutter + nobodywho 在手机上运行 GGUF 模型，聊天、记忆与人设均保存在本机。",
    readme: `
      <h3>功能概览</h3>
      <ul>
        <li><strong>端上推理：</strong>通过 nobodywho（llama.cpp 的 Flutter 绑定）在手机 CPU 上运行 GGUF 模型，默认 Qwen3.5-4B Q4_K_M，离线使用不消耗云端 token。</li>
        <li><strong>长期记忆：</strong>从对话中提取事实、偏好、事件与关系，带重要度并支持编辑、停用和删除；安装嵌入模型后可按相关性检索记忆。</li>
        <li><strong>会话与人设：</strong>重启后恢复最近会话，新对话会整理上一段内容；本地和云端各有独立人设槽位，切换后端不会互相覆盖。</li>
        <li><strong>可选云端：</strong>支持 DeepSeek 或任意 OpenAI 兼容 API，Key 存放在系统 Keychain / Keystore；云端回复会显示本轮 tokens 与累计费用估算。</li>
        <li><strong>备份与朗读：</strong>可导出 <code>.ragchat.zip</code> 备份会话、记忆和设置（不含 Key 与模型），并支持系统 TTS 离线朗读。</li>
      </ul>

      <h3>下载与模型</h3>
      <p>当前版本 v1.4.1，面向 Android arm64，安装包约 45 MB。模型不打进 APK：首次打开可从 ModelScope 下载 Qwen3.5 2B / 4B / 9B，或导入手机里的 GGUF 文件；嵌入模型为可选项。</p>

      <h3>隐私与边界</h3>
      <p>本地模式下推理、记忆与会话全部留在本机；云端模式会把当轮对话、人设与记忆发送给服务商。项目目前只在 Android 实机验证，iOS 和桌面端没有构建目标。</p>
      `,
    stack: [
      "Flutter",
      "Dart",
      "Android",
      "llama.cpp",
      "GGUF",
      "SQLite"
    ],
    links: [
      { text: "下载 RAGchat v1.4.1（APK）", href: "https://gitee.com/dannylam/ragchat/releases/download/v1.4.1/RAGchat-1.4.1-arm64.apk", type: "primary" },
      { text: "GitCode APK", href: "https://gitcode.com/DannyLam/ragchat/releases/download/v1.4.1/RAGchat-1.4.1-arm64.apk" },
      { text: "GitHub 源码", href: "https://github.com/malynnad/ragchat" },
      { text: "Gitee 仓库", href: "https://gitee.com/dannylam/ragchat" }
    ]
  }
];
