/* 收藏栏目数据：值得看的工具与开源项目，供 js/collector.js 渲染 */
window.COLLECTOR = [
  {
    slug: "idroid",
    img: "assets/collector/idroid.jpg",
    stack: "C++ · Android · iOS",
    title: "iDroid",
    tag: "系统工具",
    date: "2026-12-26",
    minutes: 6,
    excerpt: "不刷机、不 root，也不靠模拟器，iDroid 直接把未修改的 iOS 跑在 Android 手机的普通 App 里，开机不到一分钟，最高 120 FPS。",
    body: `<p>想在 Android 手机上体验 iOS，过去要么买一台 iPhone，要么靠模拟器和一堆折腾。iDroid 是 weishu（KernelSU、两仪 Twoyi 作者）开源的实验性项目，把未修改的 iOS 系统直接跑在 Android 手机的普通 App 里：不用解锁、不用刷机、不用 root，点开图标就像打开一个普通应用，不到一分钟进入 iOS 主屏幕，Android 这边原封不动。</p>

  <p>它的核心思路不是模拟 CPU，而是替换内核。Android 手机和 iPhone 用的是同一类 arm64 处理器，所以 iDroid 让 iOS 的代码在自己的处理器上原生运行，只用一个叫 <code>ikernel</code> 的小程序接管 Apple 的 XNU 内核职责。基于同一个内核，它还能运行 iPadOS、macOS、watchOS、tvOS 和 HomeView。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>普通 App 安装，无需刷机 root。</strong>不覆盖系统、不清数据，iOS 运行在应用自己的沙盒里；切到别的应用时 iOS 会在后台继续运行，强行停止或卸载 App 即可关机。</li>
    <li><strong>原生速度，最高 120 FPS。</strong>没有指令翻译，iOS 代码直接跑在手机 CPU 上；Metal 转成 Vulkan 交给手机 GPU 渲染，帧直接送进 Android 合成器。实测 120Hz 屏幕滑动“设置”可达 115–120 帧。</li>
    <li><strong>一个 App，六个系统。</strong>包括 iOS 27.2.1（默认，最完整）、iPadOS 27.2.1、macOS 27.2.1、watchOS 27.2、tvOS 27.3 和 HomeView 27.3。各系统独立安装、各有应用与数据，一次运行一个；除 iOS 外目前均为实验性。</li>
    <li><strong>真实硬件与交互。</strong>屏幕、触控、边缘手势、音量键、扬声器、摄像头、定位和运动传感器都能用，还能接 Android 的键盘、鼠标和游戏手柄。</li>
    <li><strong>可安装未加密 IPA。</strong>通过分享文件或“安装到 iOS”把未加密的 <code>.ipa</code> 装到主屏幕；App Store 下载的加密应用无法运行。</li>
    <li><strong>GPL-3.0 开源，不含 Apple 软件。</strong>源码公开，应用本身不携带 Apple 软件，设置时直接从 Apple 服务器下载所需固件并校验。</li>
  </ul>

  <h3>原理简介</h3>

  <p>在 iPhone 上，应用和 SpringBoard 之下是 iOS 框架与守护进程，再往下是 Apple 的 XNU 内核。iDroid 保留了上层未修改的 iOS，只把 XNU 换成运行在 Android 应用沙盒里的 <code>ikernel</code>。iOS 发出的系统调用被 seccomp 截住，交给 ikernel 应答 BSD 调用、Mach 消息与端口、kqueue、线程工作队列、IOKit 等请求；每个 iOS 进程都是一个独立的 Linux 进程，共享的内核状态放在同一块共享内存里。</p>

  <p>图形层则由 <code>reims-vgpu</code> 和 <code>metal2vulkan</code> 把 Metal 翻译成 Vulkan，交给手机 GPU 绘制。硬件也不是模拟出来的，而是“描述”给 iOS 看的：屏幕、触控、按键、扬声器和传感器在 iOS 看来就是它自己的设备。</p>

  <blockquote><p>它不是模拟器，也不是虚拟机，只是把 iOS 脚下的内核换掉了。</p></blockquote>

  <h3>设备要求</h3>

  <ul>
    <li><strong>处理器：</strong>arm64 并支持 LSE 原子指令，Pixel 6 这一代就能跑，不要求 PAuth、RCpc、JSCVT。</li>
    <li><strong>内存：</strong>6 GB 起步，推荐 8 GB；4 GB 仅提供实验性支持，建议在设备支持时开启内存扩展。</li>
    <li><strong>可用存储：</strong>iOS 需要 50 GB（使用自己的 IPSW 文件约 39 GB）；其他系统为 24 到 65 GB。</li>
    <li><strong>系统与 GPU：</strong>Android 11 及以上，GPU 需受支持（大多数 Adreno，以及测试过的 Mali、PowerVR 型号）；不支持的设备可自行选择 CPU 渲染，但会很慢。</li>
    <li><strong>固件：</strong>默认 iPhone 14 的 iOS 27.2.1（约 11 GB），设置时从 Apple 下载，也可以使用手机上的 IPSW 文件（tvOS 用完整 OTA 更新包）。</li>
  </ul>

  <h3>使用方法</h3>

  <ol>
    <li>从官网或 GitHub Releases 下载适配的 APK，像普通应用一样安装到 Android 手机。</li>
    <li>打开 iDroid，按引导检查处理器、内核、内存、存储和 GPU，放开子进程数量与后台运行限制。</li>
    <li>选择要安装的系统，等待手机从 Apple 服务器下载并校验固件，解包准备大约两分钟。</li>
    <li>首次启动会久一些，之后每次进入主屏幕不到一分钟；在“设置 → Device”里可以切换系统或追加安装其他系统。</li>
  </ol>

  <p>需要留意的是，项目目前仍在开发中（页面标注 0.12.0 版），会有粗糙的地方和暂时不能用的功能，版本迭代也很快。iOS 之外的系统目前还是实验性质，部分系统服务和 App 尚不能运行；上手前建议先看设备兼容列表和 Known Issues，重要数据做好备份。</p>

  <div class="links">
    <a href="https://idroid.run/zh/" target="_blank" rel="noopener">官网 · idroid.run</a>
    <a href="https://github.com/tiann/iDroid" target="_blank" rel="noopener">GitHub · tiann/iDroid</a>
  </div>`
  },
  {
    slug: "animateicons",
    img: "assets/collector/animateicons.png",
    stack: "TypeScript · Motion",
    title: "animateicons",
    tag: "图标资源",
    date: "2026-12-24",
    minutes: 6,
    excerpt: "大多数图标库只提供静态SVG，AnimateIcons 在 Lucide、Huge 图标基础上，为每一枚图标内置手工调校的悬停动效，多框架兼容，同时完整支持 shadcn CLI 与 MCP AI Agent 调用。",
    body: `<p>AnimateIcons 是一套 MIT 开源的动画图标集合，合计 1500+ 枚图标，分为两套风格：简约干净的 Lucide 系列，适合普通产品界面；粗重醒目的 Huge 系列，偏向仪表盘、富交互后台。全部图标默认鼠标悬浮就播放微动画，尺寸、颜色、动画时长都支持参数自定义，并且会自动尊重系统减弱动效设置。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>双图标体系。</strong>包含 999 个 Lucide 简约线条图标，501 个 Huge 粗体图标，共享同一套动效系统，覆盖导航、按钮、播放器、购物卡片等业务场景。</li>
    <li><strong>全框架支持。</strong>提供 React、Vue3/Nuxt、Angular、Vanilla JS / Web Component 多版本，同一套图标动画行为在各个框架表现保持一致。</li>
    <li><strong>shadcn 工作流。</strong>兼容 shadcn CLI，可单文件复制组件到本地项目，不强制引入完整 npm 大包，也支持整体 npm 包方式安装使用。</li>
    <li><strong>高度可配置。</strong>通过 props 调整 size、color、duration，可关闭动画；支持受控式、代码手动触发动画，不局限于hover交互。</li>
    <li><strong>面向AI编码Agent。</strong>提供 MCP Server，Cursor、Claude Code 等 Agent 可以直接检索图标，自动将动画图标组件写入项目代码。</li>
    <li><strong>MIT开源协议。</strong>个人、商业项目均可免费使用；图标字形来源为 Lucide 与 Huge Icons，需要留意第三方声明文件。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>官网提供完整的预览检索面板，可以搜索图标名称，鼠标悬浮直接预览动画效果，在线调整尺寸、颜色、动画时长，复制对应框架的组件代码或 shadcn 安装命令。</p>

  <p>动效偏向实用的UI微反馈，并非过度花哨装饰，适合工具栏、按钮、点赞收藏、播放器、商品卡片等日常业务组件。既可以整体安装npm包批量导入，也可以只挑选个别图标，单组件拷贝进项目，按需引入减少打包体积。</p>

  <p>STACK：React · Vue · Angular · Web Component · shadcn · MCP · Motion</p>

  <div class="links">
    <a href="https://animateicons.in" target="_blank" rel="noopener">官网 · animateicons.in</a>
    <a href="https://github.com/Avijit07x/animateicons" target="_blank" rel="noopener">GitHub · Avijit07x/animateicons</a>
  </div>`
  },
  {
    slug: "web-effects-collector",
    img: "assets/collector/WebEffectsCollector.jpg",
    stack: "HTML · JS",
    title: "Web Effects Collector",
    tag: "前端资源",
    date: "2026-12-18",
    minutes: 8,
    excerpt: "想给网站加个流体光标、粒子背景或滚动叙事，却不知道从哪里找靠谱的参考？这个站点收集了很多网页特效整理成目录，每个都带 Demo、源码和嵌入说明。",
    body: `<p><code>Web Effects Collector</code> 是一个开源的网页特效与创意作品集目录。它不是单纯收藏链接，而是由 12 路 AI Agent 并行扫描全网和 GitHub，再逐条验证链接是否真实有效，最后按类别整理。每个特效都配有在线 Demo、原始仓库，以及“怎么放进你的网站”的说明。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>129 个特效，13 个分类。</strong>涵盖个人作品集、流体模拟、Shader、Three.js 与 R3F 沉浸式 3D、滚动动画、粒子系统、Codrops 创意 UI、生成艺术、纯 CSS/Houdini、WebGL 背景、地球与数据可视化、文字动画、光标交互等方向。</li>
    <li><strong>每条都经过链接验证。</strong>相比普通收藏夹，它会检查 Demo 和 GitHub 地址是否还能打开，减少点进去 404 的情况。</li>
    <li><strong>附技术栈与震撼度评分。</strong>每个条目会标注 WebGL、GLSL、Three.js、GSAP、React、Tailwind 等技术标签，并用 1—10 分的震撼度帮助筛选。</li>
    <li><strong>可直接体验的 Playground。</strong>首页内置星座粒子、Vanta 系列背景等效果，可以实时切换，不用先下载项目就能感受效果。</li>
    <li><strong>区分可内嵌与外部打开。</strong>适合嵌入的特效会提供预览和接入说明；一些完整的沉浸式作品则直接跳转到原站，避免把整个网站误当成一个组件。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>目录里既有经典的基础效果，也有近年的新玩法。比如 Pavel Dobryakov 的 WebGL Fluid Simulation，是很多流体光标和烟雾效果的源头；GSAP ScrollTrigger 适合做滚动钉住、进度联动和视差；css-doodle 用一个 Web Component 和简单的网格规则生成纯 CSS 图案。</p>

  <p>作品集分类尤其丰富，包含 3D 房间、复古电脑、终端系统、游戏化简历、Windows/macOS 桌面模拟等案例。它们不只是“好看”，还能看到作者如何用 Three.js、React Three Fiber、GSAP、Lenis、Cannon.js 等技术组织交互。对于想做个人主页、落地页或创意 Demo 的人，这里更像一个可以拆解的灵感库，而不是现成的组件市场。</p>

  <p>需要注意的是，不同项目的授权并不统一。目录中不少作品采用 MIT 协议，但也有仅公开演示、没有源码，或使用其他许可证的案例。正式商用前，仍要单独查看原仓库的 License 和素材授权。</p>

  <h3>关于作者的个人站</h3>

  <p>这个目录来自林亞澤的个人网站 <a href="https://yazelin.github.io/" target="_blank" rel="noopener">yazelin.github.io</a>。他有十几年工业自动化和视觉检测经验，后来转向用 AI 做产品、游戏和内容。个人站里收录了 AI 视觉小说、游戏、生成工具、角色设定、直播回放和项目复盘，每个作品还会记录实际投入天数、使用的模型和技术方案。</p>

  <p>相比单纯的资源收藏，他的站点更像一个持续更新的作品墙：既有可以直接体验的小项目，也有仍在使用的商业系统。Web Effects Collector 则是其中一个独立的开源子项目，适合用来找网页动效灵感，也能顺着作者主页看到更多 AI 创作实践。</p>

  <div class="links">
    <a href="https://yazelin.github.io/web-effects-collector/#catalog" target="_blank" rel="noopener">官网 · yazelin.github.io/web-effects-collector</a>
    <a href="https://github.com/yazelin/web-effects-collector" target="_blank" rel="noopener">GitHub · yazelin/web-effects-collector</a>
  </div>`
  },
  {
    slug: "hindsight",
    img: "assets/collector/Hindsight.jpg",
    stack: "Python · Next.js",
    title: "Hindsight",
    tag: "AI 工具",
    date: "2026-12-17",
    minutes: 5,
    excerpt: "AI 每次关掉对话就像失忆，同样的错反复犯。Hindsight 给 Agent 装上一层会自己整理、更新的长期记忆。",
    body: `      <code>让 AI Agent 学会记住经验</code>

  <p>平时用 AI，聊完一轮，下次又从头开始。传统 RAG 大多是把文档切成小块，做向量相似度检索，再塞回提示词里。它很擅长查手册、知识库这类相对固定的资料，但放到跨会话的长期记忆场景里，就有点吃力。</p>

  <p>Hindsight 是原来的 Vectorize 在 2026 年 12 月整理推出的开源 Agent 记忆项目，核心不是简单存档对话，而是让 Agent 在一次次交互里积累经验、形成判断。</p>

  <h3>和 RAG 的区别</h3>

  <p>RAG 本质是只读检索：提前把 PDF、文档、代码库处理好，查询时捞出最相关的几段。好处是简单、稳定、成本低，答案能对应到原文，适合产品文档、法规、静态知识库。缺点也明显：对话是持续产生的，旧片段越堆越多，过时内容和新说法互相抢位置；普通向量检索对时间、人物关系、“后来改主意了”这类变化并不敏感。</p>

  <p>Hindsight 更像一层可读写的记忆系统。写入时会抽取事实、识别实体、理清关系，而不是原样存文本块；召回时除了语义相似度，还会结合关键词、图关系和时间范围，最后再做重排。它还会把零散经历归纳成观察和心智模型，区分客观事实、亲身经历和主观判断，新证据来了再更新，而不是直接覆盖历史。</p>

  <p>所以两者不是替代关系。查固定资料，RAG 更划算；要记住用户偏好、项目约定、之前踩过的坑，Hindsight 更对路。实际项目里，通常是 RAG 负责引用权威文档，Hindsight 负责跨会话记忆。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>三个核心动作。</strong>Retain 从对话里抽取事实、实体和关系；Recall 做多路检索；Reflect 基于记忆做多步推理，直接给出带依据的回答。</li>
    <li><strong>不是普通向量检索。</strong>存的是结构化事实，结合事件中心的图关系和时间维度检索，能处理“之前是这样，后来变了”这类问题。</li>
    <li><strong>会沉淀心智模型。</strong>把零散记忆归纳成更高层的认知，比如用户长期偏好、客户的行为模式，证据变了，模型也会跟着刷新。</li>
    <li><strong>记忆库互相隔离。</strong>Memory Bank 可以按用户、按 Agent 分开，数据互不串，也支持标签过滤。</li>
    <li><strong>部署灵活。</strong>可以自己用 Docker 跑，也有托管的 Hindsight Cloud；提供 Python、TypeScript、Go 等 SDK、REST API，也支持 MCP 接入各类 Agent。</li>
    <li><strong>MIT 开源。</strong>在 LongMemEval 等长记忆基准上表现突出，但更重的写入和推理流程，也意味着更高的 token 与计算开销。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>它把记忆分成几类：客观世界事实、Agent 自己的经历、归纳出来的观察，以及更高层的主观判断。Recall 偏向快速取原始素材；Reflect 更慢，但会自己搜索、权衡，还能带上人格倾向，比如更谨慎、更共情。</p>

  <p>也区分记忆库和知识库：记忆库会用 LLM 消化内容、提炼学到的东西；知识库则原样保存手册、合同这类不能改动的资料，两者可以配合使用。</p>

  <p>比较适合长期陪伴型助手、AI 员工、需要根据反馈持续改进的 Agent。如果只是一次性问答，或者资料基本不变，普通 RAG 就够了，没必要上这么重的一层。</p>

  <div class="links">
    <a href="https://hindsight.vectorize.io" target="_blank" rel="noopener">官网 · hindsight.vectorize.io</a>
    <a href="https://github.com/vectorize-io/hindsight" target="_blank" rel="noopener">GitHub · vectorize-io/hindsight</a>
  </div>`
  },
  {
    slug: "MicroKitUI",
    img: "assets/collector/microkitui.jpg",
    stack: "TypeScript·CSS",
    title: "MicroKit UI",
    tag: "设计资源",
    date: "2026-12-15",
    minutes: 5,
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
       <a href="https://github.com/henriquegpb/microkit" target="_blank" rel="noopener">GitHub · henriquegpb/microkit</a>
      </div>
    `
  },
  {
    slug: "uiverse",
    img: "assets/collector/uiverse.jpg",
    stack: "HTML · CSS",
    title: "Uiverse",
    tag: "设计资源",
    date: "2026-12-14",
    minutes: 3,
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
    img: "assets/collector/artcraft.jpg",
    stack: "Rust",
    title: "ArtCraft",
    tag: "开发工具",
    date: "2026-12-13",
    minutes: 5,
    excerpt: "ArtCraft 一整套创作办公工具全部开源免费，图像、矢量、视频、PDF、动效、排版、界面设计、CAD、表格等等，不收取任何订阅费用，免费开源。",
    body: `<p>市面上专业创作软件大多采用订阅模式，长期使用成本不低。ArtCraft 是一套完全使用 Rust 原生编写的工具集，一口气做了十七款应用，覆盖图像、视频、音频、CAD、办公文档等场景。没有 Electron、不套网页壳，编译为真正的本地桌面程序，同时多数应用还支持 WebAssembly，可以直接在浏览器内运行。</p>
  <p>整套项目目前还处在早期开发阶段，部分功能尚不完善，适合体验尝鲜，重要生产场景建议谨慎评估。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>纯 Rust 原生开发。</strong>全部从零实现，不基于现有开源软件二次封装，无 Electron，占用资源更低，跨平台支持 macOS、Windows、Linux。</li>
    <li><strong>全品类工具覆盖。</strong>包含修图、矢量绘图、视频剪辑、照片处理、PDF工具、动效合成、2D动画、排版、UI设计、3D纹理绘制、材质节点、音频工作站、文字处理、幻灯片、CAD制图、电子表格等十七款应用。</li>
    <li><strong>统一启动器管理。</strong>提供 ArtCraft Launcher，可以一键批量安装、更新全部工具，每个应用也可以单独下载安装包。</li>
    <li><strong>本地优先。</strong>文件全部在本机处理，不强制云端上传；同时支持 CLI、MCP 协议，方便对接自动化与AI Agent调用。</li>
    <li><strong>开源免费。</strong>源码全部公开，无订阅，允许自由编译、学习使用，部分工具可直接在浏览器打开网页版体验。</li>
  </ul>

  <h3>套件介绍</h3>

  <p>这套工具对标很多商业付费软件：PhotoCraft 图像编辑器、VectorCraft矢量绘图、FilmCraft视频剪辑、LightCraft照片RAW处理、PdfCraft PDF工作台、EffectCraft动态特效合成、AniCraft二维动画、DesignCraft排版出版、FigCraft界面原型、TextureCraft三维纹理绘制、MaterialCraft节点材质、SoundCraft音频编辑、WordCraft文字处理、DeckCraft演示文稿、CADCraft计算机绘图、GridCraft电子表格，外加 Craft Anything 软件构建工具。</p>
  <p>工具的交互逻辑尽量贴近主流商业软件的操作习惯，老用户不需要重新学习大量操作逻辑。部分应用还处于 Alpha 早期版本，功能完整度各不相同。</p>

  <h3>使用方法</h3>

  <ol>
    <li>前往官网或者GitHub下载，可选择完整 Launcher，也可以单独下载某一款应用的安装包。</li>
    <li>支持桌面端安装运行，部分工具可以直接打开网页版体验，无需下载客户端。</li>
    <li>安装后即可直接打开对应工具进行创作；Launcher 可以统一管理版本更新。</li>
    <li>因为项目尚在快速迭代，正式重要工作前，做好文件备份。</li>
  </ol>

  

  <div class="links">
    <a href="https://getartcraft.com" target="_blank" rel="noopener">官网 · getartcraft.com</a>
    <a href="https://github.com/storytold/artcraft" target="_blank" rel="noopener">GitHub · storytold/artcraft</a>
  </div>`
  },
  {
    slug: "uidesign-tips",
    img: "assets/collector/uidesign.jpg",
    stack: "Web",
    title: "UI Design Tips",
    tag: "设计资源",
    date: "2026-12-12",
    minutes: 5,
    excerpt: "想快速修正界面里的常见问题？这个站点用对错对比示意图，把UI/UX实操技巧讲得通俗易懂。",
    body: `<p>很多设计理论文档文字冗长，看完还是不知道实际界面该怎么改。uidesign.tips 由设计师 Jim Raptis 维护，把大量实战验证过的UI、UX经验整理出来。每一条技巧都配正误对照示意图，直观展示错误做法与优化后的效果，适合设计师和前端开发者快速查漏补缺。站点同时包含案例拆解博客，会对真实产品落地页做完整的UX复盘分析。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>正误对比示例。</strong>每条技巧都配有「错误❌—优化✅」示意图，不用读大段文字，一眼看懂问题和修改方向。</li>
    <li><strong>内容偏向实战落地。</strong>全部来自真实产品项目，覆盖组件细节、视觉层级、表单、弹窗、着陆页等高频场景，不是空泛设计理论。</li>
    <li><strong>两大内容板块。</strong>分为UI细节技巧和UX体验技巧；同时附带博客，包含产品页面拆解、样式素材合集。</li>
    <li><strong>零门槛查阅。</strong>网页直接浏览，无需注册登录，适合做设计评审、界面自查的时候快速翻阅参考。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>UI部分主要讲对齐、排版层级、按钮操作区分、删除弹窗、空状态、菜单导航、表单细节等组件层面的实操要点。UX部分偏向转化与用户心理，包含社会证明、引导话术、定价展示、权限提示、引导流程等产品体验思路。博客栏目还会做大量知名产品着陆页拆解，附带Figma、CSS样式素材下载，拿来就能直接参考复用。</p>
  <p>站点适合当作自查清单，发现界面有不对劲的地方，可以过来对照查找对应的优化思路。</p>

  <h3>使用方法</h3>

  <ol>
    <li>打开网站浏览技巧合集，按标签筛选布局、表单、弹窗、导航等对应主题。</li>
    <li>查看正误对比示意图，理解问题根源与优化方案。</li>
    <li>博客栏目可以阅读产品案例拆解，获取可复用的样式素材。</li>
    <li>做评审、改原型、写页面时，当作参考清单对照自己的界面。</li>
  </ol>

 
 
  <div class="links">
    <a href="https://www.uidesign.tips" target="_blank" rel="noopener">官网 · uidesign.tips</a>
  </div>`
  },
  {
    slug: "html2web",
    img: "assets/collector/html2web.jpg",
    stack: "Vue",
    title: "HTML2WEB",
    tag: "开发工具",
    date: "2026-12-10",
    minutes: 3,
    excerpt: "写好的HTML页面不想折腾服务器与部署流程，HTML2WEB可以直接粘贴代码，快速生成公开访问链接。",
    body: `<p>很多时候做Demo、小页面、AI生成的网页，只是需要临时对外分享，并不想配置服务器、域名与打包部署。HTML2WEB主打极简的静态网页托管，直接粘贴代码或者拖拽项目文件夹，就能完成发布，很适合做创意验证、教学演示、原型分享。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>多方式上传。</strong>支持直接粘贴完整HTML代码，也可以拖拽上传文件/文件夹，Vite、Vue、React构建后的前端产物也能上传，单包上限10MB。</li>
    <li><strong>即时预览。</strong>代码输入之后页面实时渲染，可以边修改边看效果，支持全屏预览。</li>
    <li><strong>快速分享。</strong>发布后直接生成访问链接与二维码，电脑手机都可以正常打开，还支持下载源码、定向修改项目。</li>
    <li><strong>多种上传途径。</strong>除网页端操作外，会员还支持CLI命令行上传，也可对接WorkBuddy实现AI自动生成并上传页面。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>平台不只是单纯的代码托管，还提供应用专题、精选小工具、案例发现板块，沉淀各类可复用的HTML方案。不管是个人写的小Demo、AI生成的网页、教学演示案例，还是简单活动落地页，都可以放到这里。平台面向静态前端资源，不支持后端服务运行，适合轻量作品的展示与分发。</p>

  <div class="links">
    <a href="https://html2web.com" target="_blank" rel="noopener">官网 · html2web.com</a>
  </div>`
  },
  {
    slug: "magpie",
    img: "assets/collector/magpie.jpg",
    stack: "Go",
    title: "magpie",
    tag: "AI 工具",
    date: "2026-12-13",
    minutes: 6,
    excerpt: "Claude Code、Codex、Gemini CLI、OpenCode、Cursor CLI、Copilot CLI。每个都自带登录方式，也各绑一份额度。你在 Claude Code 里开了 Claude Max，在 Codex 里开了 ChatGPT Pro，又贴了个 GLM 的 Coding Plan——结果就是四个工具、四份额度，互相看不见，谁先撞限额全看运气。magpie 只做一件事：把这层墙拆掉。",
    body: `<p>本质是一个跑在 <code>127.0.0.1:3425</code> 的本地网关。Codex 只会说 OpenAI 的协议，Claude Code 只会说 Anthropic 的，Gemini CLI 又有自己的一套——magpie 三种都会说，并且双向互转，流式输出、工具调用、推理过程都不丢。于是任何 Agent 都能用任何厂商的模型。</p>

  <p>你在某个 CLI 里登录过的账号，它直接当供应商收下，不用复制粘贴；按密钥卖的 Coding Plan 也只要粘一次。之后每个套餐里的每个模型，都会出现在每个 Agent 的选择器里。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>套餐互通。</strong>给 Claude Code 买的订阅，Codex 也能拿来用；给 Codex 买的 ChatGPT 订阅，Claude Code 一样能调；Copilot 席位也不再只属于 VS Code。</li>
    <li><strong>路由组。</strong>所有套餐挂到同一个名字下，Agent 只认这一个名字，由 magpie 挑谁来接。一个额度快用完或者被限流，下一个自动顶上，你的 Agent 看不到报错。</li>
    <li><strong>分 Agent 配模型。</strong>菜单栏里谁在用哪个模型一眼看清，点一下就换。它只改配置文件里你动的那一项，注释缩进都留着，想换回原生模型也能原样恢复。</li>
    <li><strong>智能路由。</strong>按意图分：每轮先问一次小而快的模型，“简单提问”给 DeepSeek Flash，“改测试”给 GLM；按顺序分：最先重置的账号先用，余额耗尽的歇半小时，被限流的按厂商给的时长跳过，出错的逐次退避，并在报错到达 Agent 之前换号重试。</li>
    <li><strong>本地脱敏。</strong>请求离开电脑前，把密钥、token、邮箱换成占位符，回来再换回真值；Agent 执行的命令里仍是真钥匙，厂商一个也看不到。原始值只在内存里。</li>
    <li><strong>近七十个供应商预设。</strong>主流厂商、中转服务、本地 Ollama 都覆盖。它会主动问厂商有哪些模型，所以今早刚发布的那个，下次刷新就出现在选择器里。</li>
    <li><strong>按 Agent 记用量。</strong>每个 Agent、每个模型的 token、缓存命中、费用分开算。</li>
  </ul>

  <h3>使用方法</h3>

  <ol>
    <li>下载客户端（macOS 12+、Windows 10+、Linux 都有），或者跑一行安装脚本：<code>curl -fsSL https://usemagpie.ai/install.sh | sh</code>。</li>
    <li>添加供应商。预设基本只要有密钥：<code>magpie provider add deepseek sk-…</code>。</li>
    <li>给 Agent 换模型：<code>magpie claude moonshot/kimi-k3</code>，或者在菜单栏里点选。</li>
    <li>想共用额度就建一个路由组，让 Agent 指向 <code>group/你的名字</code>，剩下的交给它调度。</li>
  </ol>

  <pre><code>magpie group add opus models=claude/claude-opus-5-5,copilot/claude-opus-5.5 routing=order
magpie claude group/opus</code></pre>

  <p>免费开源，MIT 协议，Mac 版约 50 MB，用系统 WebView，没有 Electron。凡是能设 base URL 的客户端都能接——<code>OPENAI_BASE_URL</code>、<code>ANTHROPIC_BASE_URL</code>、<code>GOOGLE_GEMINI_BASE_URL</code>，改一下就行。</p>

  <p>顺带一句：magpie 只管调度，不管某家的订阅怎么用才算合规矩，跨工具调用的边界还是得看各家服务条款。</p>


  <div class="links">
    <a href="https://usemagpie.ai/zh/" target="_blank" rel="noopener">官网 · usemagpie.ai</a>
    <a href="https://github.com/yetone/magpie" target="_blank" rel="noopener">GitHub · yetone/magpie</a>
  </div>`
  },
  {
    slug: "pagekin",
    img: "assets/collector/pagekin.jpg",
    stack: "TypeScript",
    title: "Pagekin",
    tag: "AI 工具",
    date: "2026-12-10",
    minutes: 4,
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
    img: "assets/collector/homedroid.jpg",
    stack: "Android · Web",
    title: "Homedroid",
    tag: "自托管",
    date: "2026-12-06",
    minutes: 6,
    excerpt: "一个 APK 加一个网页面板，不用 root、不用 Termux，就能把旧手机变成文件服务器、相册备份盘和小型应用主机。",
    body: `<p>很多人手里都有淘汰下来的旧安卓手机，硬件尚可却没有合适用途。Homedroid是一款开源安卓应用，不需要Root权限、也不用安装Termux，直接通过APK安装，就可以在手机内部运行Alpine Linux环境。配合网页管理面板，就可以跑各类自托管服务，充当NAS、媒体服务器、轻量Web主机。项目要求安卓8.0及以上，部分高级功能需要64位设备支持。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>免Root免Termux。</strong>普通APK安装，依靠内置proot运行Linux环境，不用修改手机系统，普通用户即可上手。</li>
    <li><strong>完整Web管理面板。</strong>浏览器访问即可完成全部管理工作，监控硬件状态、安装服务、文件管理、网络配置全部在网页内完成。</li>
    <li><strong>丰富预制服务模块。</strong>内置大量常用自托管服务，一键安装，不用手动处理复杂部署流程。</li>
    <li><strong>隐私优先无数据收集。</strong>无遥测、无账号系统，不会上传你的设备与文件数据，仅在开启对应功能时才对外联网。</li>
    <li><strong>多手机集群管理。</strong>支持多台安卓设备组成集群，在同一个控制面板统一管理多台手机上运行的服务。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>可以部署的服务覆盖很多家用场景：Jellyfin影音媒体库、Immich照片备份、qBittorrent下载工具、HomeAssistant智能家居网关、AdGuardHome广告过滤；同时支持SSH/SFTP文件共享、静态网站部署、GitHub项目自动部署、本地大模型llama‑cpp；还具备网络唤醒、IPC网络摄像头、Wi‑Fi代理中继等附加工具。</p>
  <p>同时附带一些实用桌面辅助功能，可将手机充当无线摄像头、自定义宏按键面板。需要注意安卓系统电池与后台限制，长期作为服务器使用，需要关闭对应APP的电池优化，避免系统杀掉后台进程。</p>

  <h3>使用方法</h3>
  <ol>
    <li>从 GitHub Releases 下载适配手机架构的 APK，正常安装到安卓设备。</li>
    <li>打开 Homedroid，点击启动服务器，记下面板访问地址与登录密码，按提示放开后台运行、关闭电池限制。</li>
    <li>在同一局域网内的电脑浏览器打开 Web 控制面板，按需安装各类服务。</li>
  </ol>

  <h4>搭建媒体服务器（Jellyfin）</h4>
  <ol>
    <li>在网页面板找到 Jellyfin 模块，一键安装并启动，默认端口 8096。</li>
    <li>准备媒体文件：可以使用手机内置存储、SD 卡、外接 U 盘，或者通过 SFTP 上传影片。</li>
    <li>访问 Jellyfin 页面，初始化账号，新建影片、剧集媒体库，指向存放视频的目录，等待自动刮削元数据。</li>
    <li>局域网内其他设备打开 Jellyfin 客户端或者网页，即可播放；也可以搭配 Tailscale / Cloudflare Tunnel 实现外网访问。</li>
    <li>长期运行建议手机持续供电，留意温度，部分机型支持硬件转码。</li>
  </ol>

  <div class="links">
    <a href="https://homedroid.seltiv.com" target="_blank" rel="noopener">官网 · homedroid.seltiv.com</a>
    <a href="https://github.com/sudiptacmd/homedroid" target="_blank" rel="noopener">GitHub · sudiptacmd/homedroid</a>
  </div>`
  },
  {
    slug: "kubai-icons",
    img: "assets/collector/kubai.jpg",
    stack: "React · SVG",
    title: "Kubai Icons",
    tag: "设计资源",
    date: "2026-12-02",
    minutes: 5,
    excerpt: "一套支持多框架的开源动态图标，鼠标悬浮就会播放动画，MIT协议，个人与商业项目均可免费使用。",
    body: `<p>普通图标库大多只有静态图形，Kubai Icons主打交互动效，每一枚图标都内置悬停动画。除了分层、双色样式，还新增24网格的线条版本，适配前端主流框架，同时可以直接导出SVG资源，网站还附带AI绘图技能，可生成同风格的新图标。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>内置交互动画。</strong>图标在hover、点击时自动播放动画，同时尊重系统的减弱动效设置。</li>
    <li><strong>多框架完整支持。</strong>适配 React、Vue、Svelte、Solid、SwiftUI，也提供原生SVG、Web Component无框架版本，支持Tree‑Shaking按需引入。</li>
    <li><strong>多风格变体。</strong>提供分层、双色、线条、实色等多种样式，线条粗细可自由调节，支持徽章状态变体。</li>
    <li><strong>色彩派生机制。</strong>全部色调基于单一主色生成，可以跟随项目主题色、currentColor自动适配。</li>
    <li><strong>AI辅助扩展。</strong>内置Agent技能，可让AI直接生成同设计语言的全新图标，补齐项目需要的缺失图标。</li>
    <li><strong>MIT开源协议。</strong>可用于个人、商业产品，提供npm包、CDN、单文件SVG多种获取途径。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>库内拥有数千枚图标，覆盖通用UI、文件、社交、状态、设备等常见场景。官网可以在线预览动效、调整颜色、复制对应框架的代码片段，也支持下载SVG/PNG文件。每个图标都是独立ES模块，只导入用到的图标，不会把全部资源打包进项目。</p>
  <p>既有适合前端开发的组件包，也可以导出静态图标给设计工具使用；如果现有图标无法满足需求，可以调用配套Agent技能，生成风格统一的新增图标。</p>

  <h3>使用方法</h3>
  <ol>
    <li>打开官网浏览图标库，预览悬停动画效果，筛选需要的图标，调整颜色、线条样式。</li>
    <li>复制对应技术栈的代码片段，或者下载SVG/PNG静态文件。</li>
    <li>项目中安装对应npm包，按需导入图标组件；无构建环境可直接使用CDN引入Web Component。</li>
    <li>如缺少所需图标，可使用配套Agent技能，生成同风格的自定义图标。</li>
  </ol>

  <div class="links">
    <a href="https://icons.kubai.design" target="_blank" rel="noopener">官网 · icons.kubai.design</a>
    <a href="https://github.com/kubai087/kubai-icons" target="_blank" rel="noopener">GitHub · kubai087/kubai‑icons</a>
  </div>`
  },
  {
    slug: "stylekit",
    img: "assets/collector/stylekit.jpg",
    stack: "Next.js",
    title: "StyleKit",
    tag: "设计资源",
    date: "2026-11-26",
    minutes: 3,
    excerpt: "154 种网页设计风格的可视化库：看效果、抄提示词、接入 Agent，StyleKit让视觉风格转化成可执行的设计规则，让AI输出的界面保持统一的设计语言。",
    body: `<p>很多AI编码工具直接生成的页面总是偏向通用模板，很难做出差异化的视觉效果。StyleKit是开源的网页UI风格库，专门面向Cursor、Claude Code、v0这类AI编码助手。它不只是风格灵感图库，而是把配色、排版、组件约束整理成设计Token、AI规则与组件配方，可以直接复制导出给AI，用来约束生成页面的外观。支持中英文，MIT开源协议。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>面向AI工作流。</strong>输出可直接粘贴给AI编码工具的规则文件，支持 .cursorrules、.clinerules，避免AI生成时风格跑偏。</li>
    <li><strong>完整设计约束。</strong>每一套风格附带设计Token，包含颜色、字体、间距、圆角、阴影，明确允许与禁止使用的CSS类。</li>
    <li><strong>丰富风格素材。</strong>内置一百多种视觉风格、动画方案、页面模板，覆盖新野兽派、便当盒网格、杂志排版、新拟物、韩式极简等。</li>
    <li><strong>组件配方。</strong>提供对应风格下按钮、卡片、表单等Tailwind/React组件示例，可以直接复用。</li>
    <li><strong>按业务场景分类。</strong>区分SaaS后台、作品集、博客、营销页面、创意展示等场景，快速筛选适配项目的风格。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>平台内容分为视觉风格、布局模式、动画效果三大类。每种风格都带有预览样例、设计理念、适用业务场景。除了直接复制提示词，也可以导出shadcn主题配置。适合做落地页、管理后台、作品集页面。注意它是设计约束参考，AI最终输出仍然需要人工校验、调整后再投入生产。</p>

  <h3>使用方法</h3>
  <ol>
    <li>浏览风格目录，根据项目场景挑选合适的UI风格，在线预览效果。</li>
    <li>导出对应的AI规则、设计Token或者提示词片段。</li>
    <li>将规则粘贴到AI编码助手的规则文件或者对话上下文。</li>
    <li>让AI基于这套约束生成页面与组件，生成后人工复核代码与视觉表现。</li>
  </ol>

  <div class="links">
    <a href="https://www.stylekit.top/zh" target="_blank" rel="noopener">官网 · stylekit.top</a>
    <a href="https://github.com/StyleKitUI/stylekit" target="_blank" rel="noopener">GitHub · StyleKitUI/stylekit</a>
  </div>`
  },
  {
    slug: "react-bits",
    img: "assets/collector/reactbits.jpg",
    stack: "React · TS",
    title: "React Bits",
    tag: "前端",
    date: "2026-11-19",
    minutes: 6,
    excerpt: "一套主打创意动效的 React 组件库，类似 shadcn 的分发模式，直接把源码拷贝进项目，无第三方运行依赖。",
    body: `<p>想要给落地页、产品页面增加出彩的视觉动画，但不想自己编写复杂的 shader、交互动画，React Bits 是很不错的选择。它提供大量开箱即用的动画背景、文字动效、光标特效、交互组件，采用源码分发模式，通过 shadcn 风格的 CLI 将组件源码下载到本地项目，不会引入整体 npm 包。同时配套多个浏览器可视化创作工具，还针对 Cursor、Claude Code 等AI编码工具做了适配。项目分为免费版与付费 Pro 增强版本。</p>

  <h3>核心特色</h3>

  <ul>
    <li><strong>源码分发无依赖。</strong>使用 CLI 命令把组件源码复制到项目，不引入运行时依赖，支持 Next.js、Vite、Astro、Remix。</li>
    <li><strong>多技术栈变体。</strong>每个组件同时提供四种版本：JS‑CSS、JS‑Tailwind、TS‑CSS、TS‑Tailwind，按需选用。</li>
    <li><strong>丰富创意动效。</strong>涵盖粒子、波纹、极光、流体光标、渐变背景、文字动画、3D 相关特效，很多组件使用 shader 实现视觉效果。</li>
    <li><strong>AI友好。</strong>提供可直接喂给AI的提示词、llms.txt、MCP支持，AI编码助手可以直接安装调用组件。</li>
    <li><strong>内置网页创作工具。</strong>包含背景编辑器、产品截图生成、材质Logo设计、纹理处理、音效工具，直接浏览器内调试导出资源。</li>
    <li><strong>有官方跨框架移植版本。</strong>除React外，还有 Vue Bits、Svelte Bits、Solid Bits。</li>
  </ul>

  <h3>内容介绍</h3>

  <p>免费部分包含两百多个组件，分为背景、文字动画、交互组件、微小组件等类目，适合做官网落地页、作品集、演示页面。Pro版本提供更多动画组件、页面区块、后台UI模块、完整Next.js模板以及AI Agent技能。免费协议为 MIT + Commons Clause，可以用于个人、商业项目，但不允许二次倒卖组件本身。组件参数丰富，颜色、振幅、速度等都可以通过 props 自定义调整。</p>

  <h3>使用方法</h3>
  <ol>
    <li>官网浏览组件，在线预览动画效果，调整参数，选择自己项目对应的代码变体。</li>
    <li>使用 shadcn/jsrepo CLI 执行命令，直接将组件源码拉取到本地项目；也可以手动复制源码文件。</li>
    <li>在业务页面导入组件，通过 Props 修改颜色、速度、大小等配置。</li>
    <li>需要时可使用配套网页工具，调参导出背景、图片、音频等资源。</li>
  </ol>

  <div class="links">
    <a href="https://reactbits.dev" target="_blank" rel="noopener">官网 · reactbits.dev</a>
    <a href="https://github.com/DavidHDev/react‑bits" target="_blank" rel="noopener">GitHub · DavidHDev/react‑bits</a>
  </div>`
  }
];
