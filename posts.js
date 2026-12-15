/* 站点项目数据：纯静态内容，供 app.js 渲染 */
window.POSTS = [
  {
    slug: "MicroKitUI",
    img: "assets/microkitui.jpg",
    stack: "TypeScript·CSS",
    title: "MicroKit UI",
    tag: "设计资源",
    date: "2026-12-15",
    minutes: 5,
    tone: ["#1b1b20", "#0d0d0f"],
    excerpt: "MicroKit UI 是一套专注微交互的开源 UI 片段库，全部采用 MIT 协议，个人、商业项目均可免费使用，主打精致细腻的交互动效，专门用来提升界面细节质感",
    body: `      <p>需要一些精致的小 UI 点缀页面，MicroKit UI 是一个很不错的灵感来源。它定位是面向开发者的微交互素材站，除了现成组件库之外，还自带一个 Beta 版可视化动画编排 Studio。可以像搭积木一样，选择触发事件、动作序列，自由组合点击、按压、悬停等行为，最后直接导出代码。即便编排很方便，产出的代码依然要结合项目规范校验调整，不建议直接上线。</p>

      <h3>核心特色</h3>
      <ul>
        <li>组件彼此独立，无需引入整套依赖，复制即可测试。</li>
        <li>多版本代码可选：原生 CSS、Tailwind、React / TS，支持 shadcn CLI 一键导入。</li>
        <li>自带实时预览，悬停、点击交互都可以直接体验；内置可视化 Studio，拖拽积木编排自定义微动画。</li>
        <li>主打产品向细腻交互，风格克制统一。</li>
      </ul>

      <h3>组件介绍</h3>
      <p>以各类精致微交互元素为主：带特殊动效的按钮、长按删除组件、下划线滑动选项卡、弹性复选框、悬浮发光控件、导航菜单、高级输入控件等。偏向现代简约产品风，没有花哨猎奇样式，适合产品页面打磨交互细节、提升使用体验。同时支持在 Studio 从零搭建属于自己的交互流程。</p>
       
     <h3>使用方法</h3>
      <ol>
      <li>浏览组件库挑选现成组件，或者进入 Studio 自己拖拽编排动画。</li>
      <li>切换到项目对应的代码版本，复制源码，也可以使用 shadcn 命令行直接导入。</li>
      <li>在本地项目运行，验证交互、动效表现。</li>
      <li>按自身项目规范调整样式、主题色、做好兼容性，再投入生产。</li>
      </ol>

      <div class="links">
       <a href="https://microkit.co/" target="_blank" rel="noopener">官网 · microkit.co</a>
       <a href="hhttps://github.com/henriquegpb/microkit" target="_blank" rel="noopener">GitHub</a>
      </div>
    `
  },
  {
    slug: "uiverse",
    img: "assets/uiverse.jpg",
    stack: "HTML · CSS",
    title: "Uiverse",
    tag: "设计资源",
    date: "2026-12-14",
    minutes: 5,
    tone: ["#1b1b20", "#0d0d0f"],
    excerpt: "Uiverse 是一个**社区驱动的开源免费 UI 组件片段库**，它汇集全球设计师、开发者上传的界面小组件，**无需安装包，直接复制代码片段粘贴到项目即可使用**，全部基于 MIT 协议，个人、商业项目都可以免费使用。",
    body: `
      <p>偶尔需要一些精致的小 UI 点缀页面，Uiverse 是一个不错的灵感来源。
它定位是社区 UI 片段仓库，而非稳定的业务组件库。素材取用方便，但社区投稿质量浮动较大，上线前务必自行校验调整。</p>

      <h3>核心特色</h3>
      <ul>
        <li>组件彼此独立，无需引入整套依赖，复制即可测试。</li>
        <li>多版本代码可选：原生 HTML+CSS、Tailwind、React，支持导出 Figma。</li>
        <li>自带实时预览，悬停、点击交互都可以直接体验。</li>
        <li>社区持续投稿，风格样式丰富。</li>
      </ul>

      <h3>使用介绍</h3>
      <p>以页面基础元素为主：动效按钮、输入框、开关、提示浮层、加载动画、信息卡片。毛玻璃、霓虹、拟态、简约等风格都有，适合用来点缀页面、补充视觉细节。</p>
      <h3>使用方法</h3>
      <ol>
      <li>浏览站点，挑选合适的组件。</li>
      <li>切换到项目对应的代码版本，复制源码。</li>
      <li>在本地项目中运行验证效果。</li>
      <li>按自身项目规范调整样式、做好兼容，再投入生产</li>
     </ol>
      

      <blockquote><p>它解决的是「从 0 到 60 分」，剩下那 40 分仍然要自己做。</p></blockquote>


      <div class="links">
        <a href="https://uiverse.io" target="_blank" rel="noopener">官网 · uiverse.io</a>
      </div>
    `
  },
  {
    slug: "artcraft",
    img: "assets/artcraft.jpg",
    stack: "Rust",
    title: "ArtCraft：17 个用 Rust 写的开源创作软件，不要订阅",
    tag: "开发工具",
    date: "2026-12-13",
    minutes: 7,
    tone: ["#242421", "#101010"],
    excerpt: "图像、矢量、视频、PDF、动效、排版、界面设计、CAD、表格——一个团队把 Adobe 那套全家桶用 Rust 重做了一遍，免费开源。",
    body: `
      <p>提到设计软件，默认答案总是那几家订阅制巨头。ArtCraft 给出的方案有点粗粝但很直接：十七个原生应用，全部开源、全部免费，用 Rust 写成，覆盖从修图到排版的大半日常需求。</p>

      <h3>十七个应用，一个启动器</h3>
      <p>清单读起来像一张「创作软件目录」：图像编辑、矢量插画、视频剪辑、摄影处理、PDF、动态图形、2D 动画、页面排版、界面设计、3D 贴图绘制、程序化材质、文字处理、音频、演示文稿、CAD 和电子表格。</p>
      <p>它们通过一个 Launcher 安装和管理，macOS、Windows、Linux 都有，不需要订阅，也不绑定账号。</p>

      <h3>为什么值得关注</h3>
      <ul>
        <li><strong>原生性能。</strong>Rust 写成的桌面程序，不是套壳网页，启动和拖拽素材都更跟手。</li>
        <li><strong>数据在自己机器上。</strong>没有云端强制同步，文件就是文件。</li>
        <li><strong>开源可改。</strong>代码在 GitHub 上，格式与插件都能自己动手。</li>
        <li><strong>还有 Studio。</strong>需要 AI 生图、生视频时，官方的 Studio 是另一条入口。</li>
      </ul>

      <blockquote><p>它的野心不是「做一个更好的 Photoshop」，而是把整套创作工具从订阅制里拿出来。</p></blockquote>

      <h3>适合谁</h3>
      <p>想摆脱订阅、愿意接受稍早期软件的人；Linux 上找不到趁手设计工具的人；以及想研究一个成熟 Rust 桌面应用怎么写的人。</p>

      <div class="links">
        <a href="https://getartcraft.com" target="_blank" rel="noopener">官网 · getartcraft.com</a>
      </div>
    `
  },
  {
    slug: "uidesign-tips",
    img: "assets/uidesign.jpg",
    stack: "Web",
    title: "UI Design Tips：给开发者的界面审美补课",
    tag: "设计资源",
    date: "2026-12-12",
    minutes: 5,
    tone: ["#2a2431", "#120f16"],
    excerpt: "用成对的「之前 / 之后」示例讲界面细节：间距、层级、表单、按钮状态，还有整页落地页拆解。",
    body: `
      <p>很多开发者能写出功能完整的界面，却说不清为什么它「看起来差点意思」。UI Design Tips 做的就是把这层直觉拆成可执行的规则。</p>
      <p>作者 Jim Raptis 同时做了 MagicPattern 和 BrandBird，这个站更像他的设计笔记：每条建议都配一张对比图，左边是常见错误，右边是改法。</p>

      <h3>内容长什么样</h3>
      <ul>
        <li><strong>UI 细节。</strong>表单、输入框、按钮状态、留白、对齐、阴影与层级，都是能立刻套用的具体做法。</li>
        <li><strong>UX 思路。</strong>信息优先级、引导、空状态这些容易被忽略的部分。</li>
        <li><strong>落地页拆解。</strong>拿真实产品页逐段分析，为什么这样排版、这样写文案。</li>
        <li><strong>素材。</strong>站内还提供 300+ 组渐变，可以直接拿去用。</li>
      </ul>

      <blockquote><p>它不教你「有品味」，它教你「这个间距为什么是 24 而不是 16」。</p></blockquote>

      <h3>适合谁</h3>
      <p>没有设计搭档的前端、独立开发者、以及做个人项目时想让页面更体面的人。配合 AI 生成代码一起用效果最好：结构交给模型，细节按这里的规则收。</p>

      <div class="links">
        <a href="https://www.uidesign.tips" target="_blank" rel="noopener">官网 · uidesign.tips</a>
      </div>
    `
  },
  {
    slug: "manga-million",
    img: "assets/manga.jpg",
    stack: "官方漫画",
    title: "MANGA MILLION：集英社的官方免费漫画，还有简中版",
    tag: "内容",
    date: "2026-12-11",
    minutes: 4,
    tone: ["#2c1f22", "#120c0d"],
    excerpt: "集英社作品，官方版。免费阅读，支持多语言。",
    body: `
      <p>MANGA MILLION（百万漫画）是集英社自己的免费漫画平台：作品由版权方直接上架，官方翻译，读者不用付费也不需要账号就能看部分章节。</p>

      <h3>为什么值得收藏</h3>
      <ul>
        <li><strong>正版且免费。</strong>不是试读几页那种，平台会持续放出可读章节。</li>
        <li><strong>多语言。</strong>支持简体中文、繁体中文、英语、日语等。</li>
        <li><strong>作品列表好用。</strong>按类型、连载状态和热度浏览，新作和经典都在同一个入口。</li>
        <li><strong>官方阅读器。</strong>翻页和画质比大多数第三方站稳定。</li>
      </ul>

      <blockquote><p>看正版这件事，终于不需要额外付出「找资源」的成本了。</p></blockquote>

      <h3>适合谁</h3>
      <p>想看正版日漫又不想被广告和弹窗折磨的人；以及想用原版漫画练日语的人——同一部作品切个语言就能对照读。</p>

      <div class="links">
        <a href="https://mangamillion.shueisha.co.jp/zh-CN/manga-list" target="_blank" rel="noopener">漫画列表 · 简体中文</a>
      </div>
    `
  },
  {
    slug: "html2web",
    img: "assets/html2web.jpg",
    stack: "Vue",
    title: "HTML2WEB：把一段 HTML 粘进去，换一个能发出去的链接",
    tag: "开发工具",
    date: "2026-12-10",
    minutes: 4,
    tone: ["#1c2a24", "#0b1210"],
    excerpt: "写完一个组件或一个小页面，不想为它建仓库、配 CI、买域名？粘贴代码，直接生成可访问的分享链接。",
    body: `
      <p>有些东西不值得为它走一遍完整发布流程：一个按钮的动效、一个落地页草稿、一段别人要看的 HTML。HTML2WEB 把这件事压缩成两步——粘贴、拿链接。</p>

      <h3>怎么用</h3>
      <p>打开站点，把 HTML（含 style 与 script）贴进编辑器，生成一个 html2web.com/s/xxxx 的地址，发给任何人都能直接打开。</p>

      <h3>它适合的场景</h3>
      <ul>
        <li><strong>给同事看效果。</strong>不用截图，也不用让对方拉代码跑起来。</li>
        <li><strong>做 A/B 方案。</strong>两个版本各生成一个链接，直接对比。</li>
        <li><strong>临时演示页。</strong>几分钟做出来的东西，不值得为它部署一整套工程。</li>
      </ul>

      <blockquote><p>分享一个页面，不该比写这个页面更麻烦。</p></blockquote>

      <h3>注意</h3>
      <p>这类工具适合一次性、公开的静态内容。涉及接口密钥、内部数据或需要长期维护的项目，还是走正规部署。链接也别当作长期存档，重要东西自己留一份源码。</p>

      <div class="links">
        <a href="https://html2web.com" target="_blank" rel="noopener">官网 · html2web.com</a>
      </div>
    `
  },
  {
    slug: "magpie",
    img: "assets/magpie.jpg",
    stack: "Go",
    title: "magpie：把 Claude Code、Codex、Gemini CLI 收进同一个模型开关",
    tag: "AI 工具",
    date: "2026-12-13",
    minutes: 7,
    tone: ["#26303f", "#111721"],
    excerpt: "一个常驻菜单栏的本地网关，让你在任意编码智能体里换模型、换供应商，而不用手改七八份配置文件。",
    body: `
      <p>同时用 Claude Code、Codex、Gemini CLI 的人都会遇到同一个麻烦：每个工具都有自己的配置文件、自己的模型字段、自己的供应商写法。想换一个模型，就要挨个去翻 <code>~/.claude</code>、<code>~/.codex</code> 这些目录。</p>
      <p>magpie 把这个动作收了回来。它常驻在菜单栏，在本地 <code>127.0.0.1:3425</code> 跑一个网关，由你统一选择模型和供应商，剩下的配置改写交给它。</p>

      <h3>它是怎么工作的</h3>
      <p>magpie 本身不替你调用模型，它做的是两件事：在本地起一个转发网关，以及把「你选中的模型」写进各个智能体自己的配置文件。所以下一次你在终端里启动 Claude Code，用的就是刚刚选的那个模型。</p>
      <p>API Key 只留在你自己的机器上，转发也在本地完成。对天天和 key 打交道的人来说，这一点比功能更重要。</p>

      <h3>几个值得注意的设计</h3>
      <ul>
        <li><strong>一处分发。</strong>Claude Code、Codex、Gemini CLI 这类终端智能体被放在同一个面板里，切换模型不用再记各家字段名。</li>
        <li><strong>纯 Go 实现。</strong>单二进制、启动即用，没有 Node 运行时那套依赖链，菜单栏常驻也不占资源。</li>
        <li><strong>配置可回退。</strong>它改的是本地文件，不接管你的账号体系，出问题时删掉配置就能回到原样。</li>
        <li><strong>MIT 协议。</strong>想接一个新的模型厂商或新的智能体，加一段适配代码就行。</li>
      </ul>

      <blockquote><p>它解决的不是「哪个模型更强」，而是「换模型这件事本身的摩擦」。</p></blockquote>

      <h3>上手</h3>
      <p>从 GitHub Releases 下载对应的安装包，启动后它会读取你现有的智能体配置。选好模型，回到终端重新开一个会话即可生效——注意是「下一次会话」，已经跑着的进程不会中途换模型。</p>

      <h3>适合谁</h3>
      <p>如果你只用一个智能体、一个模型，magpie 的价值不大；但如果你手里有好几家的额度，或者经常在不同任务之间切换「便宜的模型干粗活、贵的模型做难活」，它省下的是每天十几次翻配置文件的时间。</p>

      <div class="links">
        <a href="https://github.com/yetone/magpie" target="_blank" rel="noopener">GitHub · yetone/magpie</a>
        <a href="https://magpieai.cc" target="_blank" rel="noopener">项目介绍站</a>
      </div>
    `
  },
  {
    slug: "pagekin",
    img: "assets/pagekin.jpg",
    stack: "TypeScript",
    title: "Pagekin：把长篇小说的写作流程，拆成一条可执行的流水线",
    tag: "AI 工具",
    date: "2026-12-10",
    minutes: 8,
    tone: ["#3d2f2a", "#1c1411"],
    excerpt: "免费开源的桌面写作软件，用章节蓝图、人物时间线和伏笔追踪，让 AI 参与写作但不替你决定故事。",
    body: `
      <p>大多数「AI 写作工具」的用法是：给一个提示词，让它续写两千字。写短篇够用，写连载很快就会崩——人物记不住、伏笔忘了收、时间线前后矛盾。</p>
      <p>Pagekin（前身是 AI Novel Writer）走的是另一条路：它先把长篇拆成可以管理的结构，再让模型在结构的约束下工作。</p>

      <h3>结构先于文字</h3>
      <p>软件里有三样东西决定了它的气质：<strong>章节蓝图</strong>负责「这一章要发生什么」，<strong>人物时间线</strong>负责「谁在什么时候做了什么」，<strong>伏笔追踪</strong>负责「埋下的东西有没有收」。写之前先把这三层搭好，续写才不至于越写越散。</p>
      <p>它把创作流程明确分成几步：设定与架构 → 章节蓝图 → 起草 → 审稿 → 修稿 → 定稿。每一步都可以停下来确认，而不是一次性生成一大段再回头改。</p>

      <h3>为什么值得装一个</h3>
      <ul>
        <li><strong>数据在本地。</strong>作品存在你自己的电脑上，模型 API 由你自己配置，不经过第三方的写作平台。</li>
        <li><strong>双端可用。</strong>提供 Windows 与 macOS 版本，macOS 还区分了 Apple Silicon 与 Intel 两种磁盘镜像。</li>
        <li><strong>面向中文长篇。</strong>内置的流程与提示更贴合网文、连载的写作习惯，界面中英双语。</li>
        <li><strong>免费开源。</strong>TypeScript 写成，桌面端代码在 GitHub 上可以直接读。</li>
      </ul>

      <blockquote><p>它不替你写小说，它替你把「写到第 80 章还记得第 3 章的伏笔」这件事变得可能。</p></blockquote>

      <h3>一个使用建议</h3>
      <p>别一上来就让模型写正文。先花半小时把人物时间线和前五章的蓝图填完，再让它起草——后面改起来会轻松得多。当前版本仍标注为 preview，重要稿件记得自己留一份备份。</p>

      <h3>适合谁</h3>
      <p>写长篇、写连载、需要长期维护设定的人。如果你只是想生成一篇短故事，用聊天窗口就够了，Pagekin 的流程反而显得重。</p>

      <div class="links">
        <a href="https://github.com/EthanYoQ/Pagekin" target="_blank" rel="noopener">GitHub · EthanYoQ/Pagekin</a>
      </div>
    `
  },
  {
    slug: "homedroid",
    img: "assets/homedroid.jpg",
    stack: "Android · Web",
    title: "Homedroid：让抽屉里那台旧安卓手机，变成家里的服务器",
    tag: "自托管",
    date: "2026-12-06",
    minutes: 6,
    tone: ["#1f3a33", "#0e1c18"],
    excerpt: "一个 APK 加一个网页面板，不用 root、不用 Termux，就能把旧手机变成文件服务器、相册备份盘和小型应用主机。",
    body: `
      <p>家里总有一两台换下来的安卓手机，性能其实不差，只是没人用。Homedroid 的想法很直接：让它去当服务器。</p>
      <p>部署方式是装一个 APK，然后在浏览器里打开 <code>homedroid.local:8800</code> 的网页面板。不需要 root，也不需要先装 Termux 折腾一堆命令行。</p>

      <h3>能拿它做什么</h3>
      <ul>
        <li><strong>局域网文件服务器。</strong>把手机变成家里的 NAS，电脑、平板、电视在同一网络下直接访问文件。</li>
        <li><strong>相册自动备份。</strong>照片从手机回到「另一台手机」，不经过任何云盘。</li>
        <li><strong>媒体中心。</strong>跑 Jellyfin 这类轻量服务，客厅里看电影不用开电脑。</li>
        <li><strong>小型团队工具。</strong>给几个人的内网挂一个仪表盘、内部页面，够用且几乎不花钱。</li>
      </ul>

      <h3>它最舒服的地方是「没有后台」</h3>
      <p>传统的自托管方案默认你要有一台 24 小时开机的 PC 或者一台 NAS，电费和噪音都算成本。手机本身就是低功耗设备，插上电就能长期挂着。</p>
      <p>另一个加分项是隐私姿态：没有账号、没有统计、没有崩溃上报。作者的描述是「没有我们这台服务器」，因为确实没有。</p>

      <blockquote><p>自托管最贵的从来不是软件，是那台必须一直开着的机器。</p></blockquote>

      <h3>动手前要知道的</h3>
      <p>要求 Android 8 及以上。长期插电使用要注意电池鼓包和散热，最好放在通风处，能设置充电上限就更稳妥。它面向的是局域网场景，别急着把端口映射到公网——真要外网访问，记得走内网穿透并加认证。</p>

      <h3>适合谁</h3>
      <p>想体验自托管、又不想先买一台 NAS 的人；或者手上正好有闲置手机、只需要一个能存文件的小服务的人。</p>

      <div class="links">
        <a href="https://homedroid.seltiv.com" target="_blank" rel="noopener">官网 · homedroid.seltiv.com</a>
        <a href="https://github.com/sudiptacmd/homedroid" target="_blank" rel="noopener">GitHub · sudiptacmd/homedroid</a>
      </div>
    `
  },
  {
    slug: "kubai-icons",
    img: "assets/kubai.jpg",
    stack: "React · SVG",
    title: "Kubai Icons：五千多个会动的图标，每个都知道自己该怎么动",
    tag: "设计资源",
    date: "2026-12-02",
    minutes: 5,
    tone: ["#33284a", "#171122"],
    excerpt: "开源图标库里少见的思路：动效是图标本身的一部分，而不是你事后硬加上去的 transition。",
    body: `
      <p>图标库大多长得差不多：一套静态 SVG，几种线宽，配一张搜索页。Kubai Icons 多给了一样东西——每个图标自带一段动效，鼠标悬停或点击时才播放。</p>
      <p>不是那种统一缩放的 hover 效果，而是根据图标本身的语义设计动作：该转的转，该弹的弹。</p>

      <h3>规模与授权</h3>
      <p>目前收录了 5,000 多个图标，MIT 协议，个人和商用都免费。可以用 npm 安装，官方提供了 React、Vue、Svelte、SwiftUI、Solid、原生 JS 和纯 SVG 等多种接法。</p>

      <h3>几个做得比较讲究的细节</h3>
      <ul>
        <li><strong>三种绘制风格。</strong>Layered（分层）、Two-tone（双色）、Line（线性）。线性版基于 24 网格重绘，描边宽度可以在 0.25 到 3 之间调。</li>
        <li><strong>颜色从一个 accent 派生。</strong>给定一个主色，整套图标的明暗层次自动协调，不用逐个调。</li>
        <li><strong>状态徽标。</strong>常见状态（已导入、同步中之类）直接提供带 badge 的变体。</li>
        <li><strong>按需加载。</strong>每个图标是独立的 ES module，单个压缩后约 0.9 KB。</li>
        <li><strong>尊重 reduced motion。</strong>系统开启减弱动效时，动画自动停下。</li>
      </ul>

      <blockquote><p>好的图标动效不是装饰，它让「点了会发生什么」这件事在点之前就说清楚了。</p></blockquote>

      <h3>还有一个 Agent Skill</h3>
      <p>官方提供了一个 skill，可以让你在 AI 编程助手里直接按同一套风格生成新图标。对「差一个图标但找不到合适的」这种场景，比自己去画要快。</p>

      <h3>适合谁</h3>
      <p>正在做产品界面、希望细节有质感但不想引入一整套动画库的人。也适合个人站点——几个会动的图标，比一堆渐变更能留下印象。</p>

      <div class="links">
        <a href="https://icons.kubai.design" target="_blank" rel="noopener">官网 · icons.kubai.design</a>
        <a href="https://github.com/kubai087/kubai-icons" target="_blank" rel="noopener">GitHub · kubai087/kubai-icons</a>
      </div>
    `
  },
  {
    slug: "stylekit",
    img: "assets/stylekit.jpg",
    stack: "Next.js",
    title: "StyleKit：给 AI 生成的网页，先定一个风格再开工",
    tag: "设计资源",
    date: "2026-11-26",
    minutes: 6,
    tone: ["#402a22", "#1d1210"],
    excerpt: "154 种网页设计风格的可视化库：看效果、抄提示词、接进 Agent，让「AI 味」的页面有点自己的样子。",
    body: `
      <p>用 AI 生成页面最挫败的地方不是它不会写代码，而是它默认只有一种审美：紫色渐变、圆角卡片、居中的大标题。十个页面出来像同一个人做的。</p>
      <p>StyleKit 想解决的就是这一步——在动手之前，先给页面定一个明确的风格。</p>

      <h3>它是什么</h3>
      <p>一个开源的网页与 UI 设计风格库。收录了 150 多种风格、80 多种动画和 40 多套模板，每一种都能实时预览，也能直接复制对应的提示词。</p>
      <p>风格不是抽象的名字，而是具体的视觉规则：新野兽派用黑色粗边框和硬阴影，编辑杂志风用衬线标题配大留白，便当盒布局用大小不一的卡片组织信息，还有新拟物、杂志网格、铅笔手绘、蒸汽朋克这些明显的分支。</p>

      <h3>三种用法</h3>
      <ul>
        <li><strong>当灵感板。</strong>按场景浏览——SaaS、Dashboard、作品集、博客、品牌营销、创意表达，先看再选。</li>
        <li><strong>当提示词库。</strong>选中一种风格，把描述直接贴给模型，比说「做得高级一点」有效得多。</li>
        <li><strong>接进 Agent。</strong>把风格接入你的编程助手，在对话里组合布局、动画和交互，让多页保持同一种视觉语言。</li>
      </ul>

      <blockquote><p>「好看」很难被描述，但「新野兽派 + 杂志网格」可以被描述。</p></blockquote>

      <h3>为什么值得收藏</h3>
      <p>它的价值不在风格数量，而在于把「设计决策」提前了。先选风格，再让 AI 写结构，最后微调——顺序反过来，就会陷入无止境地改颜色和圆角。</p>
      <p>项目本身也是开源的，源码在 GitHub 上，可以自己部署一份当内部规范库。</p>

      <h3>适合谁</h3>
      <p>用 AI 写页面但总觉得「差点意思」的人；需要给团队统一视觉调性的前端；以及想快速试不同方向的独立开发者。</p>

      <div class="links">
        <a href="https://www.stylekit.top/zh" target="_blank" rel="noopener">官网 · stylekit.top</a>
        <a href="https://github.com/AnxForever/stylekit" target="_blank" rel="noopener">GitHub · AnxForever/stylekit</a>
      </div>
    `
  },
  {
    slug: "react-bits",
    img: "assets/reactbits.jpg",
    stack: "React · TS",
    title: "React Bits：221 个能直接装进项目的动画组件",
    tag: "前端",
    date: "2026-11-19",
    minutes: 5,
    tone: ["#1e3247", "#0d1723"],
    excerpt: "做 landing page 想要高级动效，又不想从 shader 开始写起？这个库把常见的「惊艳效果」都做成了可调参数的组件。",
    body: `
      <p>一个页面让人记住，往往不是因为文案，而是某个细节：标题后面缓慢流动的渐变波浪，鼠标划过时炸开的像素轨迹，或者随滚动漂浮的光斑。</p>
      <p>这些东西自己写并不难，难的是为了一个 hero 区域去啃 WebGL 和 shader。React Bits 把它们做成了开箱可用的 React 组件。</p>

      <h3>里面有什么</h3>
      <p>221 个动画组件与背景，覆盖文本动画、交互效果、背景、页面切换几类。名字也比较直观：Gradient Waves、Dot Field、Line Waves、Blob Cursor、Soft Aurora、Magnet Lines、Antigravity、Ballpit、Pixel Trail、Magic Rings。</p>

      <h3>怎么用</h3>
      <p>走的是 shadcn 的 registry 路线，一条命令把源码拉进你的项目，而不是新增一个黑盒依赖：</p>
      <pre><code>npx shadcn@latest add @react-bits/GradientWaves-TS-TW</code></pre>
      <p>拉进来之后就是一个普通组件文件，参数直接写在 props 里——颜色、振幅、速度、光照角度都能调，也能让 AI 助手按你的品牌色改一版。</p>

      <h3>几个实用的点</h3>
      <ul>
        <li><strong>源码进项目。</strong>不是 npm 包黑盒，改起来没有心理负担，也不会因为上游升级而被动。</li>
        <li><strong>有可视化调参。</strong>官网提供 Background Studio 之类的工具，边拖边看，满意了再复制参数。</li>
        <li><strong>支持 TS 与 Tailwind。</strong>组件按技术栈分版本，选对应的一条命令即可。</li>
        <li><strong>适合局部使用。</strong>一个页面用一两个就够，用多了会变成炫技。</li>
      </ul>

      <blockquote><p>动效的分寸感比动效本身更难：最好的效果是让人记住页面，而不是记住这个效果。</p></blockquote>

      <h3>适合谁</h3>
      <p>做产品官网、个人作品集、活动页的前端。如果你的页面已经有清晰的信息结构，只差一个让人停下来的瞬间，这里能找到现成的答案。</p>

      <div class="links">
        <a href="https://reactbits.dev" target="_blank" rel="noopener">官网 · reactbits.dev</a>
        <a href="https://github.com/DavidHDev/react-bits" target="_blank" rel="noopener">GitHub · DavidHDev/react-bits</a>
      </div>
    `
  }
];
