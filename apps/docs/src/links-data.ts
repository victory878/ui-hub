// 友链数据（`#/links` 页面唯一来源；scripts/check-links.mjs 直接 import 本文件查活链）。
// 每组条目：名称 + 链接 + 一句话 + 分组；license 仅在开源/有许可标注的条目上写。
// 底稿：docs/design/10-style-references.md §5（主题与系统参照）+ REQ-20261229-06 抖音关注分组（编程组 21 人摘 8 位）。

export type LinkItem = {
  name: string;
  url: string;
  note: string;
  license?: string;
};

export type LinkGroup = {
  id: string;
  zh: string;
  en: string;
  desc: string;
  items: LinkItem[];
};

const douyinSearch = (name: string) => `https://www.douyin.com/search/${encodeURIComponent(name.replace(/\s+/g, ""))}?type=user`;

export const LINK_GROUPS: LinkGroup[] = [
  {
    id: "douyin",
    zh: "抖音 UI/UX 关注",
    en: "douyin",
    desc:
      "REQ-20261229-06 关注分组名单（编程组 21 人）里 UI/UX 相关的 8 位。账号主页要登录才能看，统一挂站内搜索直达；" +
      "该站不支持 HEAD（返回 404），查活链时用 GET 兜底并记录。",
    items: [
      { name: "设计师 PPM", url: douyinSearch("设计师 PPM"), note: "简介自述「资深 UI/UX 设计师」；看界面细节与动效拆解。" },
      { name: "AI 前端架构师夏添", url: douyinSearch("AI 前端架构师夏添"), note: "简介自述「完整课件（无偿）」；看工程化与 AI 前端实践。" },
      { name: "Captain 无限进步", url: douyinSearch("Captain 无限进步"), note: "AI 编程与工具实践；看从想法到成品的流程。" },
      { name: "BeiYu 北煜", url: douyinSearch("BeiYu 北煜"), note: "简介自述「独立产品与 AI 全栈」；看小产品打磨。" },
      { name: "夏夏的 AI 灵感", url: douyinSearch("夏夏的 AI 灵感"), note: "产品灵感与创意演示，适合找视觉方向。" },
      { name: "小刷 AI全栈", url: douyinSearch("小刷 AI全栈"), note: "简介自述「大厂架构师，技术团队 leader」；看全栈落地。" },
      { name: "程序员豆腐", url: douyinSearch("程序员豆腐"), note: "简介自述「热衷于探索技术」；看前端技巧与小实验。" },
      { name: "在沉淀的王业同学", url: douyinSearch("在沉淀的王业同学"), note: "简介有「剪辑、AI、口播、转场」；看视觉转场与节奏。" },
    ],
  },
  {
    id: "motion",
    zh: "开源动效库",
    en: "motion",
    desc: "`#/motion` 动效库的灵感来源。闭源的只照效果自己重写（不复制源码/图片/视频），开源的在条目里标 license。",
    items: [
      { name: "Motion", url: "https://motion.dev/", note: "JS 动效引擎；ease 曲线与 layout 动画的参考。", license: "MIT" },
      { name: "anime.js", url: "https://animejs.com/", note: "轻量时间轴与 stagger 编排参考。", license: "MIT" },
      { name: "GSAP", url: "https://gsap.com/", note: "时间轴与 ScrollTrigger 的事实标准；商用前先读其许可。", license: "标准版免费 / 商用看官网条款" },
      { name: "React Spring", url: "https://www.react-spring.dev/", note: "弹簧物理参数（stiffness / damping）参考。", license: "MIT" },
      { name: "Animista", url: "https://animista.net/", note: "在线调 CSS 关键帧并导出片段，拆解即用。" },
      { name: "Animate.css", url: "https://animate.style/", note: "现成 keyframes 集合，做入场兜底最省事。", license: "MIT" },
      { name: "Transitions.dev", url: "https://transitions.dev/", note: "交互态过渡（按压、展开、形变）示例。" },
      { name: "View Transitions", url: "https://developer.chrome.com/docs/web-platform/view-transitions/", note: "原生整页/共享元素过渡 API，`sweep-page` 的参照。" },
      { name: "Scroll-driven Animations", url: "https://scroll-driven-animations.style/", note: "CSS 滚动驱动时间线示例集。" },
      { name: "Magic UI", url: "https://magicui.design/", note: "光束边框、数字滚动等动效组件的效果参照。", license: "MIT" },
      { name: "Aceternity UI", url: "https://ui.aceternity.com/", note: "磁吸/光束/文字类 hero 动效的效果参照。" },
      { name: "Hover.dev", url: "https://www.hover.dev/", note: "悬停与微交互组件集。" },
      { name: "Animata", url: "https://animata.design/", note: "可拷贝的动效片段集合。", license: "MIT" },
      { name: "Number Flow", url: "https://number-flow.barvian.me/", note: "数字滚动的标杆实现（`number-roll` 参照）。", license: "MIT" },
      { name: "Rive", url: "https://rive.app/", note: "交互式矢量动画；运行时商用需订阅，这里只看态。" },
      { name: "Barba.js", url: "https://barba.js.org/", note: "页面切换过渡库，翻页波带的思路来源之一。" },
    ],
  },
  {
    id: "inspiration",
    zh: "设计灵感站",
    en: "inspiration",
    desc: "找参考时先翻这里：看结构、节奏和层次，抽特征，不照抄整页。",
    items: [
      { name: "Dribbble", url: "https://dribbble.com/", note: "界面成品缩略图；搜 `admin dashboard` / `motion` 找面貌。" },
      { name: "Behance", url: "https://www.behance.net/", note: "完整项目案例；看设计到落地的推导过程。" },
      { name: "Mobbin", url: "https://mobbin.com/", note: "移动端与网页真实产品截图库，看真实交互流。" },
      { name: "One Page Love", url: "https://onepagelove.com/", note: "单页站点精选，看首屏与滚动手感。" },
      { name: "Collect UI", url: "https://collectui.com/", note: "按部件（按钮/表单/空态）分类的 UI 灵感。" },
      { name: "Refero Design", url: "https://refero.design/", note: "真实产品的界面与流程截图，适合查同类产品怎么做。" },
    ],
  },
  {
    id: "systems",
    zh: "主题与设计系统参照",
    en: "systems",
    desc: "`docs/design/10-style-references.md` §5 的参照源：做新主题前先翻，看 token 层怎么分。",
    items: [
      { name: "shadcn/ui Themes", url: "https://ui.shadcn.com/themes", note: "同一套组件的多主题变体，看色相/圆角/字体的变量化。" },
      { name: "Element Plus", url: "https://element-plus.org/", note: "中后台控件尺寸与密度；中性蓝、圆角 4。" },
      { name: "Ant Design", url: "https://ant.design/", note: "数据密集后台的表单/表格密度；圆角 6–8。" },
      { name: "Linear", url: "https://linear.app/", note: "锐利、暗色、高对比的典范。" },
      { name: "Vercel Geist", url: "https://vercel.com/geist/introduction", note: "Geist 设计系统：中性黑白 + 高对比排版。" },
      { name: "Raycast", url: "https://www.raycast.com/", note: "暗色+玻璃质感的工具栏与命令面板参照。" },
      { name: "Radix Themes", url: "https://www.radix-ui.com/themes", note: "可访问性与 token 分层做得好。" },
      { name: "Carbon Design System", url: "https://carbondesignsystem.com/", note: "IBM 的企业级 token 分层与组件规范。" },
      { name: "GitHub Primer", url: "https://primer.style/", note: "企业表单与权限台的中性灰蓝参照。" },
      { name: "Shopify Polaris", url: "https://polaris.shopify.com/", note: "电商后台的文案与控件规范。" },
      { name: "Grafana", url: "https://grafana.com/", note: "指标墙、监控面板；深灰高对比小字号。" },
      { name: "Datadog", url: "https://www.datadoghq.com/", note: "数据密集仪表盘的信息密度参照。" },
      { name: "Stripe Docs", url: "https://stripe.com/docs", note: "文档长文阅读的克制排版。" },
      { name: "Notion", url: "https://www.notion.so/product", note: "暖纸质感、克制排版的长文界面。" },
    ],
  },
  {
    id: "tools",
    zh: "速查工具",
    en: "tools",
    desc: "调曲线、查兼容、配颜色、算字阶：做设计决策前先查一眼。",
    items: [
      { name: "Easings.net", url: "https://easings.net/", note: "常用缓动曲线对照表，带公式与可视化。" },
      { name: "Cubic-Bezier", url: "https://cubic-bezier.com/", note: "拖两个控制点手调 cubic-bezier 并对比。" },
      { name: "Motion · Easing functions", url: "https://motion.dev/docs/easing-functions", note: "各缓动函数的代码与效果一览。" },
      { name: "Can I use", url: "https://caniuse.com/", note: "CSS/JS 特性兼容性速查（backdrop-filter、@property、view-transition）。" },
      { name: "MDN · backdrop-filter", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter", note: "毛玻璃核心属性的规范与坑（层叠上下文、含 `-webkit-` 前缀）。" },
      { name: "CSS Gradient", url: "https://cssgradient.io/", note: "渐变可视化编辑并导出 CSS。" },
      { name: "OKLCH", url: "https://oklch.com/", note: "OKLCH 取色与明度一致性检查（主题色相换色用）。" },
      { name: "Type Scale", url: "https://typescale.com/", note: "字阶计算器，配 `--uh-text-*` 的层级。" },
      { name: "Open Props", url: "https://open-props.style/", note: "大量现成 CSS 变量的取值参考（不引包，只看数值）。" },
      { name: "Iconify", url: "https://iconify.design/", note: "多图标集统一检索与 SVG 导出。" },
      { name: "SVGOMG", url: "https://jakearchibald.github.io/svgomg/", note: "SVG 压缩与清理，图标入库前先过一遍。" },
      { name: "Who Can Use", url: "https://www.whocanuse.com/", note: "色觉类型 + 对比度模拟，验无障碍。" },
      { name: "Google Fonts", url: "https://fonts.google.com/", note: "字体与字重速查，含可变字体。" },
    ],
  },
];

export const LINK_COUNT = LINK_GROUPS.reduce((n, g) => n + g.items.length, 0);
