# 12 · 液态玻璃（Liquid Glass）研究

> 来源：抖音 LSF_Design《LeiBox 更新：22 个液态玻璃组件》（2026-12-13，https://v.douyin.com/194rWrGqoPs/ ，aweme_id 7717971921278602511）。
> 视频原片未下载成功（抖音需登录 cookie）；结论来自分享页文案 + 上游开源库源码/README + 两份免费网页版模型（Kimi / Gemini）的交叉整理。
> 结论只写「可落地到 ui-hub」的部分，不引入任何整套框架，所有数值走 `--uh-*` token。

## 1. 事实边界（先说清楚）

- LeiBox 是第三方组件收录/试玩站（多框架版本），它对上游 **bilalgursen/liquid-glass**（MIT，★8.5k，React 19 + Tailwind v4，站点 `liquidglass.onemorethink.dev`）做的是**收录 + 适配**，不是上游。
- 上游 22 个组件的动词清单：Press Button / Merge ActionButton / Travel Tabs / Navigate TabBar / Flow Badge / Drag SlideToConfirm / Hold Card / Share ButtonGroup / Open DropdownMenu / Unfold Popover / Grow Menu / Rise Dialog / Part Accordion / Arrive Toaster / Spin DateReel / Turn sweepPage / Slide RangeSlider / Flip Switch / Tick Checkbox / Find Search / Type Input / Stretch Select。
- 上游是 **WebGL2 折射 shader + 自写弹簧**，DOM 与 canvas 分离；官方 skill 明确「install, never re-implement」，引擎外观依赖精确常量。
- **未核实**：视频里“22 个”的逐一名单、LSF_Design 本人身份。不做二次推断。

## 2. 技术要点（决定我们怎么做）

| 维度 | CSS `backdrop-filter` | WebGL2 折射 |
|---|---|---|
| 本质 | 对背后已栅格内容做模糊 + 混合 | 逐像素 UV 偏移重采样（位移场/法线） |
| 光学 | 只有模糊，无方向性 | 真透镜扭曲 + 边缘放大 + RGB 色散 |
| 成本 | 低，浏览器自动重采样 | 每帧需重抓背景纹理、3 次采样、合成层按 DPR² 膨胀 |

- 「滑块拖动折射轨道」贵的不是模糊，是**背景每帧变化 → 重新栅格化 + texSubImage2D 上传**；色散 = 3 次采样，overdraw 区域 fragment 成本约普通合成的 5–10 倍。
- 弹簧三条路：**自写 rAF 闭式解（推荐，~60 行，与 canvas 同步）** > Framer/Motion（多一次 React 调度） > WAAPI（只有 easing，无真弹簧超调，不同步 canvas）。
- 纯 CSS 降级（backdrop-filter + 渐变高光 + 内阴影）只能还原 60–70% 观感，定位为兜底，不是等价替代。

## 3. 新增 token（最小集，semantic 层，前缀 `--uh-`）

不进 primitive 新色值，全部是**系数/档位**，主题覆盖只改这些；组件与 shader 一律 `getComputedStyle` 读值，零硬编码。

| semantic 键 | CSS 变量 | default 值 | 语义 |
|---|---|---|---|
| `glass.tint` | `--uh-glass-tint` | `rgba(255,255,255,.12)` | 玻璃体着色 |
| `glass.frost` | `--uh-glass-frost` | `12px` | CSS 降级模糊半径 |
| `glass.edge` | `--uh-glass-edge` | `0.35` | 边缘描边/内高光不透明度 |
| `glass.refraction` | `--uh-glass-refraction` | `0.08` | UV 位移强度（0–0.3） |
| `glass.dispersion` | `--uh-glass-dispersion` | `0.40` | 色散强度（0–1，0 = 无彩边） |
| `glass.highlight` | `--uh-glass-highlight` | `0.50` | 顶部镜面高光不透明度 |
| `glass.spring.stiffness` | `--uh-glass-spring-stiffness` | `420` | 弹簧刚度（JS 常量） |
| `glass.spring.damping` | `--uh-glass-spring-damping` | `26` | 阻尼系数（取 <2√(k·m) 出果冻感） |

弹簧不用单个“阻尼比”：按交互重量三档（mass / stiffness / damping），CSS 侧用既有 motion token 近似同步：

| 档 | 适用 | mass | k | c | CSS 近似 |
|---|---|---|---|---|---|
| snappy | 按钮按压、Switch、Checkbox、清除钮 | 0.8 | 420 | 26 | `--uh-motion-ease-spring` |
| fluid | Slider 透镜张开、Select 拉伸、Tabs 指示块 | 1.0 | 280 | 22 | `cubic-bezier(0.22,1.25,0.36,1)` |
| heavy | Dialog 升起、SlideToConfirm 回弹、DateReel 吸附 | 1.2 | 210 | 24 | `--uh-motion-ease`（standard） |

时长一律贴 `11-motion.md` 的 0/120/180/280/420ms 梯度：微交互 120–180、浮层 180–280、模态/落位 280–420；**动画改名不新增时长档**。

## 4. 六套主题覆盖（只覆盖 §3 的值）

| 主题 | 调整 | 理由 |
|---|---|---|
| default | 基线 | 参照系 |
| lumen | tint .22 · edge .50 · refraction .10 | 亮环境玻璃更透更亮 |
| caliber | dispersion .65 · tint .10 | 彩带是主场，色散拉满 |
| console | tint .07 · frost 16px · highlight .25 · refraction 0 | 暗底靠模糊不靠着色，保住终端文字可读 |
| editorial | frost 8px · refraction .04 · dispersion .15 · edge .50 | 纸面无从折射，光学费全压低，只留磨砂 |
| nocturne | tint .09 · dispersion .55 · highlight .30 | 深色下色散对比最强（夜空光带） |

## 5. 22 个组件怎么落（不新增框架，不复制 Tailwind）

- **第一梯队（先做，8 个）**：Button（按压鼓胀）· Slider（拖动时透镜张开折射轨道）· Tabs（透镜游标旅行）· Switch（跨轨膨成 clear glass）· Menu/Popover（从触发器方向流出，限高）· Card（静态玻璃壳，零每帧成本）· Dialog（模态升起）· Input（清除钮 pinch 成滴 + 校验抖动）。
- **第二梯队（复用现有 57 组件加 `material="glass"` 变体）**：Checkbox、Select、Search、Badge、Accordion、Toast、DropdownMenu、ButtonGroup（共享底壳）。
- **新增（现有 57 里没有对应形态，最多 3 个）**：GlassTabBar（悬浮底部导航）、GlassSlideToConfirm（拖到阈值才确认）、GlassActionButton（箭头液滴融进按钮的双态）——按业务需要取舍。
- **不做 / 暂缓**：DateReel 滚轮（移动端原生控件更好、维护贵）、整页彩色波带 `sweepPage`（大面积遮挡 + 光敏风险，若保留仅作默认关闭的主题切换 overlay）、Badge 级别的小面积折射（看不见，浪费 GPU）、Accordion 深嵌套折射（命中性能红线）。

实现分两层，不整包搬上游：

- **机制层（照上游思路，MIT 允许）**：WebGL2 单 renderer 渲染所有玻璃面；每个控件把「圆角矩形 SDF + 弹簧状态」作 uniform 传入；共享一个 WebGL context，禁止每组件独立 context；不引入 `@ui-sdk/*` beta 依赖。
- **行为层（自己重写）**：React 封装 / DOM 结构 / 样式，全部改写成 `material="glass"` 变体 + token；不带上游 Tailwind 类名。

## 6. 性能红线（写进 lint / 运行时守卫）

- 同屏活跃折射层 **≤ 2**（菜单展开计入），第 3 个起自动降级 CSS frosted。
- 单层玻璃面积 ≤ 480×480px 且 ≤ 视口 25%；全屏 Dialog 只允许 frosted（refraction 自动归 0）。
- 玻璃 canvas DPR 上限 `min(devicePixelRatio, 1.5)`。
- 满足任一即直接走 CSS：无 `webgl2` 上下文、`prefers-reduced-motion: reduce`、`navigator.deviceMemory < 4`、`hardwareConcurrency < 4`、`connection.saveData`、`webglcontextlost`。
- 静止且背景不变时停止 rAF；只在交互中 / 弹簧未收敛时逐帧渲染——禁止空转循环。

## 7. 无障碍

- 玻璃上文字对比度 ≥ 4.5:1（大字 ≥ 3:1）；背景可滚动/换主题时必须有 tint 遮罩或文字底衬。
- `:focus-visible` 焦点环独立于玻璃高光，不能被折射吃掉。
- 状态不唯靠动效：`aria-checked / aria-invalid / aria-disabled / role` + 静态视觉差（色/形/字）同时存在。
- `prefers-reduced-motion: reduce`：弹簧退化为瞬时（0ms），只保留 ≤120ms 的 opacity，位移缩放弹跳全关。
- `prefers-reduced-transparency: reduce`：关 backdrop-filter 与折射，换不透明实心 surface token。
- `forced-colors: active`：用系统色关键字（Canvas / CanvasText / Highlight / ButtonFace…），保留 1px 边框。

## 8. MIT 署名落点（三处）

1. 仓库根 `NOTICE`：`This product includes software developed by Bilal Abdullah Gürşen (liquid-glass, MIT).` + 版权行 + LICENSE 链接。
2. `third_party/liquid-glass/LICENSE`：上游 LICENSE 全文；复制过的源文件头保留原 copyright，加一行 `// Adapted for ui-hub themes; original MIT license applies`。
3. 文档站玻璃组件页脚：署名 + 回链 `github.com/bilalgursen/liquid-glass`、`liquidglass.onemorethink.dev`。

## 9. 分阶段落地

- **Phase A（底座）**：`tokens.json` 加 §3 八键 + 六主题覆盖 + `pnpm tokens`；`core` 加弹簧闭式解、WebGL2 渲染器/上下文单例、能力检测与媒体查询订阅、纯 CSS 回退类；`apps/docs` 加主题切换与性能/无障碍调试开关。验收：零硬编码检查过 + 依赖方向不变 + 三种降级模式无报错。
- **Phase B（第一梯队）**：§5 第一梯队 8 个加 `material="glass"` 变体；新增最多 3 个独立组件进 `registry/components.json`（先注册再实现再 demo）。验收：键盘/读屏可用，典型页同屏 ≤2 折射层不掉帧。
- **Phase C（铺开 + 压测 + 文档）**：第二梯队补齐；低端机节流压测；`docs/design/12-liquid-glass.md` 与组件页补 token 映射、禁区清单。

**最容易翻车的三处**：①把列表/卡片墙全做成独立 canvas（上下文耗尽）；②通透度拉太低，文字落进背景跌破 4.5:1；③为了某主题好看在组件里写条件分支或硬编码值——所有差异只能回到 token 覆盖。

## 10. 原始材料

- 分享页文案：`personal-materials-raw\douyin-uihub-20270101\share.html`
- 上游 README：`personal-materials-raw\douyin-uihub-20270101\liquid-glass-README.md`
- 两份免费模型原始回答：`personal-materials-raw\douyin-uihub-20270101\kimi-answer.md`、`gemini-answer.md`

## 11. 附录 A：Phase D 压测报告

> 口径：**CDP 模拟**（无头 Chrome + SwiftShader 软件 WebGL），不是真机实测，数字用于回归对比与红线校验，不代表真实设备帧率。

- 脚本：`node scripts/perf-glass.mjs`（`pnpm perf:glass`），自动生成临时 bench 页、构建、起静态服务、CDP 驱动、跑完自动清理；`--keep` 保留临时文件，`--out <file>` 写 JSON。
- 场景：
  - `long`：200 个 `<Card material="glass">` 行 + 每行一个玻璃按钮 = **400 个玻璃面**，滚动容器每 rAF 滚动一次。
  - `multi`：同屏 19 个玻璃面（6 玻璃卡 + 6 玻璃按钮 + Input/Switch/Checkbox + Tabs + Slider）。
- 设备档位：baseline = DPR 1、CPU 1×、`deviceMemory 8`、`hardwareConcurrency 12`；lowend = DPR 3、CPU 4× 节流、`deviceMemory 4`、`hardwareConcurrency 2`（CDP 覆盖 `navigator` 属性）。
- 帧时间统计窗口：long 4 秒滚动，multi 2.5 秒静止；`p50/p95/max` 为相邻 rAF 间隔（ms）。

| 档位 | 场景 | 玻璃面 | 视口内 | canvas | 模式 | 帧数 / 时长 | fps | p50 | p95 | max |
|---|---|---:|---:|---:|---|---|---:|---:|---:|---:|
| baseline | long | 400 | 48 | **2** | webgl 2 / css 398 | 469 / 4003ms | 117.2 | 7.0 | 13.9 | 20.9 |
| baseline | multi | 19 | 19 | **2** | webgl 2 / css 17 | 361 / 2503ms | 144.2 | 6.9 | 7.0 | 7.3 |
| lowend | long | 400 | 48 | **0** | css 400 | 566 / 4002ms | 141.4 | 6.9 | 7.0 | 20.9 |
| lowend | multi | 19 | 19 | **0** | css 19 | 361 / 2503ms | 144.2 | 6.9 | 7.0 | 7.2 |

- 低端档全 css 的原因：`decideGlass` 在 `hardwareConcurrency < 4`（`GLASS_LIMITS.minHardwareConcurrency`）时直接降级 CSS，不创建渲染器。
- `webglcontextlost`（baseline multi）：对页面全部 61 个 WebGL2 上下文调用 `WEBGL_lose_context.loseContext()` 后 → canvas **0**、模式 **css 19**、无异常；`restoreContext()` 等 3 秒后仍为 css 19、`isGlassContextLost() === true`（渲染器画布为 detached 元素，SwiftShader 下未恢复）。当时记为「已知限制」——**Phase E 更正：这是探针缺陷，非 core 缺陷，见附录 C §13.3**。
- 红线对照：同屏 canvas ≤ 2 ✅（baseline 400 面只有 2 个 canvas）；单层尺寸/视口比 / DPR ≤ 1.5 由 `GLASS_LIMITS` 约束（本轮未改）；低端档降级路径无报错 ✅。
- 口径限制（**Phase E 更正**）：本附录的 bench 页当时漏引 `tokens.css` / `themes.css`，`--uh-glass-frost` 未定义 → `backdrop-filter: blur(var(--uh-glass-frost))` 整条失效（computed `none`），所以上面的 CSS 回退数字是「无模糊 CSS」口径（偏乐观）；修正后的数字与真 GPU 结果见附录 C。
- 结论：无超红线项 → 不做代码/阈值修改 → 仅文档提交，不触发部署。

## 12. 附录 B：玻璃清单（61 / 61 清点）

汇总：61 个组件中 **15 个带 `material="glass"`**（12 个 `solid+glass` 双材质 + 3 个仅 glass 的独立新组件），46 个不纳入（无 glass 变体）；demo 缺 **0**；registry ↔ `ia.json` 不对齐 **0**。
降级模式：`webgl→css（≤2 层）` = 可承载 canvas 的玻璃面，受 `maxConcurrent 2` 预算约束自动切 CSS；`css-only` = Input / Select 走 `surface:false`（原生控件不承载 canvas）。

| # | 组件 | 中文名 | 层 | 梯队 | material="glass" | 降级模式 | demo | registry↔ia |
|---:|---|---|---|---|---|---|---|---|
| 1 | `button` | 按钮 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 2 | `icon-button` | 图标按钮 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 3 | `input` | 输入框 | ui | tier1 | 是 | css-only（无 canvas） | 有 | 对齐 |
| 4 | `textarea` | 多行输入 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 5 | `select` | 下拉选择 | ui | tier2 | 是 | css-only（无 canvas） | 有 | 对齐 |
| 6 | `checkbox` | 复选框 | ui | tier2 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 7 | `switch` | 开关 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 8 | `radio` | 单选 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 9 | `segmented` | 分段控制 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 10 | `badge` | 徽章 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 11 | `tag` | 标签 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 12 | `avatar` | 头像 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 13 | `field` | 表单项 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 14 | `slider` | 滑块 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 15 | `progress` | 进度条 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 16 | `skeleton` | 骨架屏 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 17 | `spinner` | 加载图标 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 18 | `divider` | 分割线 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 19 | `command` | 命令面板 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 20 | `stack` | 竖排 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 21 | `row` | 横排 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 22 | `grid` | 网格 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 23 | `surface` | 面板 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 24 | `card` | 卡片 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 25 | `data-table` | 数据表 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 26 | `pagination` | 分页 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 27 | `kpi` | 指标卡 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 28 | `stat-card` | 统计卡 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 29 | `status-badge` | 状态徽章 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 30 | `readout-strip` | 读数列 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 31 | `tree` | 树 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 32 | `timeline` | 时间线 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 33 | `source-badge` | 来源徽章 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 34 | `dialog` | 对话框 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 35 | `confirm-dialog` | 确认框 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 36 | `drawer` | 抽屉 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 37 | `toast` | 轻提示 | ui | tier2 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 38 | `tooltip` | 提示气泡 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 39 | `popover` | 气泡卡 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 40 | `alert` | 提示条 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 41 | `empty-state` | 空状态 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 42 | `page-state` | 页状态 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 43 | `tabs` | 标签页 | ui | tier1 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 44 | `sidebar` | 侧栏 | layout | 不纳入 | 否 | — | 有 | 对齐 |
| 45 | `topbar` | 顶栏 | layout | 不纳入 | 否 | — | 有 | 对齐 |
| 46 | `breadcrumb` | 面包屑 | ui | 不纳入 | 否 | — | 有 | 对齐 |
| 47 | `toc` | 页内目录 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 48 | `app-shell` | 应用外壳 | layout | 不纳入 | 否 | — | 有 | 对齐 |
| 49 | `page-header` | 页头 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 50 | `filter-bar` | 筛选条 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 51 | `toolbar` | 工具栏 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 52 | `bulk-bar` | 批量操作条 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 53 | `detail` | 详情栏 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 54 | `form-shell` | 表单壳 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 55 | `queue` | 队列页 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 56 | `workbench-panel` | 工作台面板 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 57 | `section` | 分节 | pattern | 不纳入 | 否 | — | 有 | 对齐 |
| 58 | `glass-tab-bar` | 玻璃标签栏 | ui | 独立新组件 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 59 | `glass-slide-to-confirm` | 滑动确认 | ui | 独立新组件 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 60 | `glass-action-button` | 玻璃动作按钮 | ui | 独立新组件 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
| 61 | `dropdown-menu` | 下拉菜单 | ui | tier2 | 是 | webgl→css（≤2 层） | 有 | 对齐 |
## 13. 附录 C：Phase E —— 真 GPU CSS 降级压测 + restoreContext 复验（2027-01-02）

> 确认卡：REQ-20270102-02 v1 CONFIRMED（`.agents/memory/reports/REQ-20270102-02-phase-e-glass.md`），nb master 对「停还是开 Phase E」回「整」。口径：**真 GPU、非 headless Chrome**（本机桌面端参考），**不是真手机 / 独立低端机**。

### 13.1 口径与环境

- 浏览器：Chrome 121 headful，经 CDP（`--remote-debugging-port` + 独立 `--user-data-dir=<temp>`）驱动；**不带 `--headless`、不带 `--disable-gpu`**；窗口 1280×800（`--force-device-scale-factor=1`），禁止后台/遮挡节流。
- GPU：`ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11 vs_5_0 ps_5_0, D3D11)`——本机是混合显卡（另有 GTX 1660 Ti），但 Chrome 默认选 Intel UHD；未验证 `--force_high_performance_gpu` 的差异。
- 屏幕：1920×1080，DPR 1，rAF 估算刷新 **144.9Hz**（p50 ≈ 6.9ms）；`navigator.hardwareConcurrency = 12`、`deviceMemory = 8`（非低端档）。真手机 / 独立低端机不可得，属限制。
- 场景与 Phase D 相同：`long` = 200 行玻璃 Card + 200 玻璃 Button = **400 玻璃面**（每 rAF 滚动 48px，4s）；`multi` = 同屏 **19 玻璃面**（2.5s 静止）。
- 档位：`gpu-css` = `Emulation.setEmulatedMedia` 强制 `prefers-reduced-motion: reduce`（全部走 CSS 回退，`backdrop-filter` 计算值为 `blur(12px) saturate(1.4)`）；`gpu-webgl` = 默认决策（≤2 个 webgl 面，其余 CSS 仍带 blur）。
- 掉帧定义：帧间隔 **> 33.4ms**（60Hz 下丢 2 帧以上）；光栅卡顿尖刺：**> 50ms**（另记 > 100ms）。每档跑两轮（run2 / run3）。
- 复现：`node scripts/perf-glass.mjs --gpu --out scripts/.perf-gpu.json`（真 GPU）；`node scripts/perf-glass.mjs --out scripts/.perf-headless.json`（修正后 headless）。

### 13.2 真 GPU 实测（两轮）

| 档位 | 场景 | 玻璃面 | canvas | 模式 | fps | p50 | p95 | max | 掉帧率 | 尖刺 |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|---|
| gpu-css | long | 400 | 0 | css 400 | 96.7 / 90.9 | 7.1 / 13.8 | 14.0 / 14.0 | 14.1 / 20.9 | 0% / 0% | 无 |
| gpu-css | multi | 19 | 0 | css 19 | 125.3 / 144.3 | 6.9 / 6.9 | 7.0 / 7.0 | 333.4 / 7.3 | 0.32% / 0% | 1 次 >50ms（含 >100ms） |
| gpu-webgl | long | 400 | 2 | webgl 2 / css 398 | 97.4 / 99.2 | 7.0 / 7.0 | 14.0 / 14.0 | 14.1 / 14.0 | 0% / 0% | 无 |
| gpu-webgl | multi | 19 | 2 | webgl 2 / css 17 | 144.2 / 143.6 | 6.9 / 6.9 | 7.0 / 7.0 | 7.3 / 13.8 | 0% / 0% | 无 |

- 稳态结论（Intel UHD）：长列表 400 面（CSS 模糊）约 **91–97 fps**、p95 14ms（每 2 帧 1 次 14ms 的节奏）、无 >33.4ms 掉帧；同屏 19 面约 **144 fps**（与 144Hz 刷新对齐）。`gpu-webgl` 与 `gpu-css` 帧率接近——瓶颈在 400 层 CSS `backdrop-filter` 的光栅化，而不是 2 个 WebGL 折射面。
- 噪声：两轮里出现过一次性 333ms（multi 一轮）与 729ms（run1 无 blur 时 gpu-css long）级尖刺，疑冷启动/驱动，按噪声记录；看稳态 p95 与掉帧率，不拿单次 max 当稳态。所有运行 `Runtime.exceptionThrown` 为 0。

### 13.3 Phase D 两处口径勘误（探针缺陷，非 core 缺陷）

1. **restore 未恢复是探针 bug**：`getExtension('WEBGL_lose_context')` 在上下文已丢失后返回 `null`，所以 Phase D 的 `restoreContext()` 实际**从未被调用**。修正：在 `loseContext()` 之前先保存扩展对象，restore 时用保存的对象。修正后 headless 与真 GPU 均能恢复（见 13.5）。另用 `scripts/.probe-restore.mjs` 单独验证 detached vs attached canvas：两者都能 `lost → restored`。
2. **bench 漏引 tokens.css / themes.css**：Phase D 的 `bench-perf.tsx` 没引 `@ui-hub/tokens/tokens.css` 与 `themes.css`，`--uh-glass-frost` 等未定义 → `backdrop-filter: blur(var(--uh-glass-frost))` 整条声明失效（computed 为 `none`）。所以 **附录 A 的 CSS 回退数字是「无模糊 CSS」口径**（偏乐观）。已在 `scripts/perf-glass.mjs` 中补引；表 13-4 给出修正后 headless 数据。

### 13.4 与 Phase D headless 基线并排（修正后）

| 口径 | 档位 | 场景 | canvas / 模式 | fps | p50 | p95 | max | 掉帧率 |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Phase D 原（无 blur，仅供对照） | baseline | long | 2 / webgl 2 + css 398 | 117.2 | 7.0 | 13.9 | 20.9 | —（未统计） |
| Phase D 原（无 blur） | lowend | long | 0 / css 400 | 141.4 | 6.9 | 7.0 | 20.9 | — |
| Phase E 修正 headless（SwiftShader，含 blur） | baseline | long | 2 / webgl 2 + css 398 | **3.4** | **347.2** | 388.9 | 388.9 | **85.7%**（12 帧） |
| Phase E 修正 headless（含 blur） | lowend | long | 0 / css 400 | **3.5** | **361.1** | 381.9 | — | **78.6%**（11 帧） |
| Phase E 修正 headless（含 blur） | baseline | multi | 2 / webgl 2 + css 17 | 120.8 | — | 7.0 | 236.0 | 1 次尖刺 |
| Phase E 修正 headless（含 blur） | lowend | multi | 0 / css 19 | 112.7 | — | 7.0 | 555.5 | 1 次尖刺 |
| **Phase E 真 GPU（参考）** | gpu-css | long | 0 / css 400 | **90.9–96.7** | 7.1–13.8 | 14.0 | 20.9 | **0%** |
| **Phase E 真 GPU（参考）** | gpu-webgl | long | 2 / webgl 2 + css 398 | **97.4–99.2** | 7.0 | 14.0 | 14.1 | **0%** |

- 口径差异：headless 是 SwiftShader **软件光栅**，400 层 CSS `backdrop-filter` 在软件合成下直接掉到 3–4 fps，**不可用**；真 GPU（Intel UHD）下同工况 91–97 fps。因此真机/弱端结论不能由 headless 外推；Phase D 的「headless 与 baseline 接近」在补回 blur 后也不成立（无 blur 时才接近）。
- 真机建议：弱端（低端 GPU / 小内存）长列表不要把几百个玻璃面放同屏，业务侧分页/虚拟化；后续可评估「CSS 模糊层数预算」（属 core 行为变更，需另开卡）。

### 13.5 `restoreContext()` 复验（真 GPU，headless 修正后同样通过）

| 阶段 | 模式 | canvas | `isGlassContextLost()` | `renderer.contextLost` | `available` | `surfaces` | 事件 |
|---|---|---:|---|---|---|---:|---|
| 初始 | webgl 2 / css 17 | 2 | false | false | true | 2 | — |
| `loseContext()` 后 | **css 19** | **0** | **true** | **true** | false | 0 | `webglcontextlost`（渲染器画布 288×345） |
| `restoreContext()` 后（约 1.0s） | **webgl 2 / css 17** | **2**（重建） | **false** | **false** | **true** | **2** | `webglcontextrestored`（该 gl 上下文 `lost=false`） |

- 结论：恢复链路（`webglcontextlost` → 降级 CSS → `webglcontextrestored` → `initResources()` → `notifyGlassContextLost(false)` → `useGlassMaterial` effect 重新 acquire）**工作正常，core 无缺陷，无代码修改**。修正后 headless 结果一致：`{modes:{webgl:2,css:17}, canvases:2, core:{lost:false, available:true, surfaces:2}}`。
- 过程中所有运行 `Runtime.exceptionThrown` 为 0。

### 13.6 缺陷登记与限制

- **已修**：探针两处（`scripts/perf-glass.mjs` 的 `--gpu` 模式、`__targetExts` 先存后 lose、bench 补引 tokens；非产品代码）。
- **产品代码/令牌/core 导出**：零改动 → 不触发部署（gh-pages 仍 `2fa18cc`）。
- **观察项（另开卡）**：① 真手机 / 独立低端机（非本机 Intel UHD 144Hz）实测；② 弱端长列表 CSS `backdrop-filter` 体验治理（分页/虚拟化提示或 CSS 模糊预算，属 core 变更）；③ 混合显卡 `--force_high_performance_gpu` 差异未验（→ 已由 Phase H 收口，见 §16 附录 F）。

---

## 14. 附录 D：Phase F —— 弱端模拟档实测 + 已测/未测边界声明（2027-01-02）

> 确认卡 `REQ-20270102-03 v1`（nb master「全开」→ CONFIRMED）。**先说清楚：本节全部是 CDP 模拟档，不是真手机实测。**

### 14.1 为什么只有模拟档

- 环境事实（已核）：本机无 `adb`、无 Android SDK `platform-tools`、无可枚举真手机，因此不具备真机测试条件。
- 按卡（§2 / §4 / §5）：默认走 CDP 模拟三档 + 边界声明，**不许把模拟写成「低端手机实测」**；真机接入模板见 §14.6（留白，不执行）。

### 14.2 档位定义与复现命令

| 档位 | `deviceMemory` | `hardwareConcurrency` | DPR | CPU 节流 |
|---|---:|---:|---:|---:|
| `mem1` | 1 | 2 | 2 | 6× |
| `mem2` | 2 | 2 | 2 | 4× |
| `mem4` | 4 | 2 | 2 | 4× |

- 窗口 1280×800；`long` = 200 项长列表（每项 1 玻璃 Card + 1 玻璃 Button，共 400 玻璃面，rAF 滚动 48px/帧）；`multi` = 同屏 19 玻璃面；每档 long / multi 各跑一次；掉帧 = 帧间隔 >33.4ms（与 Phase D/E 同口径）。
- 复现（只扩 `scripts/perf-glass.mjs`，不新增散脚本）：
  - headless（SwiftShader，软件光栅）：`node scripts/perf-glass.mjs --tiers mem1,mem2,mem4 --out scripts/.perf-f-headless.json`
  - 真 GPU 对照（headful，Intel UHD，独立 profile）：`node scripts/perf-glass.mjs --gpu --tiers mem1,mem2,mem4 --out scripts/.perf-f-gpu.json`
- 脚本 `--tiers` 机制：每档先 `Page.removeScriptToEvaluateOnNewDocument` 撤上一档，再用 `addScriptToEvaluateOnNewDocument` 覆盖 `Navigator.prototype.deviceMemory / hardwareConcurrency`，配 `Emulation.setDeviceMetricsOverride`（DPR）与 `Emulation.setCPUThrottlingRate`；给了 `--tiers` 就不跑默认的 baseline / lowend / gpu / restore 档。页内实测读数（`stats.deviceMemory / hardwareConcurrency / dpr`）确认模拟生效：三档分别读到 1/2/4、hw 2、dpr 2。

### 14.3 头测结果：headless + SwiftShader（软件光栅）

| 档位 | 场景 | 玻璃面 | canvas | 模式 | fps | p50 | p95 | max | 掉帧率 |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|
| mem1 | long | 400 | 0 | css 400 | 3.3 | 354.2 | 395.8 | 395.8 | 85.71% |
| mem1 | multi | 19 | 0 | css 19 | 85.8 | 6.9 | 7.0 | 340.3 | 1.40% |
| mem2 | long | 400 | 0 | css 400 | 3.3 | 347.2 | 368.1 | 368.1 | 85.71% |
| mem2 | multi | 19 | 0 | css 19 | 102.0 | 6.9 | 7.0 | 333.3 | 0.78% |
| mem4 | long | 400 | 0 | css 400 | 3.5 | 326.5 | 347.1 | 347.1 | 86.67% |
| mem4 | multi | 19 | 0 | css 19 | 112.7 | 6.9 | 7.0 | 284.7 | 0.71% |

- 三档全部 `css`、canvas 0：`hardwareConcurrency=2 < GLASS_LIMITS.minHardwareConcurrency(4)` → `decideGlass` 在 WebGL 能力之前就落入 CSS 回退（符合 Phase D 起的既有规则）。
- SwiftShader 下 long（400 层 CSS `backdrop-filter`）约 **3.3–3.5 fps / p50 326–354ms / 掉帧 85.7–86.7%**，与 Phase E 修正后 headless（3.4 / 3.5 fps）一致；软件光栅的绝对帧率**不作结论**，仅作横向比较。multi（19 面）85.8–112.7 fps，偶发一次 280–340ms 尖刺（冷启动/软件光栅噪声）。

### 14.4 真 GPU 对照：Intel UHD（headful，同一套 CDP 模拟）

GPU：`ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11 vs_5_0 ps_5_0, D3D11)`，窗口 1280×800，DPR 2（模拟），`blurOnFirst = blur(12px) saturate(1.4)`。

| 档位 | 场景 | 玻璃面 | canvas | 模式 | fps | p50 | p95 | max | 掉帧率 | >50ms |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| gpu-mem1 | long | 400 | 0 | css 400 | 92.7 | 7.0 | 34.8 | 48.6 | 6.47% | 0 |
| gpu-mem1 | multi | 19 | 0 | css 19 | 144.1 | 6.9 | 7.0 | 10.7 | 0% | 0 |
| gpu-mem2 | long | 400 | 0 | css 400 | 106.6 | 7.0 | 20.8 | 34.8 | 0.70% | 0 |
| gpu-mem2 | multi | 19 | 0 | css 19 | 138.1 | 6.9 | 7.0 | 90.2 | 0.29% | 1 |
| gpu-mem4 | long | 400 | 0 | css 400 | 96.4 | 7.0 | 20.8 | 62.5 | 2.07% | 1 |
| gpu-mem4 | multi | 19 | 0 | css 19 | 144.1 | 6.9 | 7.0 | 7.3 | 0% | 0 |

- 真 GPU（核显）+ 模拟弱端三档：long 92.7–106.6 fps、p95 20.8–34.8ms、掉帧率 0.70–6.47%；multi 138–144 fps、掉帧 0–0.29%。`mem1` 档 long 的 p95 34.8ms / 掉帧 6.47% 是三档里最差的（DPR 2 下 backdrop-filter 面积翻倍 + CPU 6× 节流 + 400 面），但未达「不可用」；是否要「表面数量预算」治理见 Phase G（§15 附录 E）。
- 三档 canvas 仍为 0（同上：`hw=2` 直接走 CSS）；即弱端档下**没有 WebGL 预算问题**，成本全在 CSS `backdrop-filter`。

### 14.5 已测 / 未测边界声明（结论不能外推到哪）

**已测**：
- CDP 模拟三档（mem1 / mem2 / mem4）× headless SwiftShader 与 Intel UHD 真 GPU × long / multi，各一次，1280×800，DPR 2，CPU 节流 6× / 4×。
- 模拟口径确认：页内读到 `deviceMemory` 1/2/4、`hardwareConcurrency` 2、DPR 2。

**未测（一个字都不能补）**：
- **真手机 / 平板**：Android 真机、iOS 均**完全未测**（无设备、无 adb、无 Android SDK）；本节任何一个数字都**不得**写成「低端手机实测」。
- **独立低端机 / 其他 GPU**：只在本机 Intel UHD 上跑了 true GPU 对照；AMD、移动端 Mali / Adreno / Apple GPU、其他驱动均未测。
- **Safari / Firefox 浏览器内核**：仅 Chrome 121（ANGLE/D3D11 路径、SwiftShader 路径）。
- **真实设备的内存 / 核数 / 存储压力**：CDP 只覆盖了 JS 读到的 `deviceMemory` / `hardwareConcurrency` 值，并不真的分配少内存、少核；**没有**模拟内存压力、GC、热降频、电池模式。
- **触屏 / 手势滚动 / 移动网络**：没测；全部是 rAF 程序化滚动。
- **屏幕形态**：只在 1280×800、DPR 2 下测；手机竖屏（如 390×844 @DPR 3）没测。
- **降级实际模式**：三档 `hw=2` 全落 CSS，**没有测到「真机 webgl + CSS 混合」的弱端场景**（除非真机 hw≥4 且 deviceMemory 低）。
- **长时间运行 / 内存泄漏 / 滚动越久越卡**：没测（只跑 4s / 2.5s 窗口）。

**结论可说什么**：在本机 Chrome + Intel UHD 上，用 CDP 模拟弱端「deviceMemory≤4 + 2 核 + DPR2 + CPU 节流」时，CSS 玻璃长列表（400 面）仍能维持 ~93–107 fps、p95 20.8–34.8ms；headless SwiftShader 的 3.3 fps 只说明「软件光栅 + 400 层 blur 不可用」，不能代表任何手机。
**结论不可说什么**：「低端手机跑 CSS 玻璃 = X fps」「iPhone / 某安卓机型怎么样」「弱端内存不足时会怎样」。

### 14.6 待机留白：真机接入模板（不执行）

真机到位后（需 USB 调试），按下列模板接（**本轮没有 adb、未执行**）：

```powershell
# 1) 设备与 Chrome DevTools socket
adb devices -l
adb -s <SERIAL> shell "cat /proc/net/unix | grep -E 'chrome_devtools_remote|webview_devtools_remote'"
# 2) 端口转发（把设备的 devtools socket 映射到本机 9222）
adb -s <SERIAL> forward tcp:9222 localabstract:chrome_devtools_remote
# 3) 验证
curl http://127.0.0.1:9222/json/version
# 4) 桌面 chrome://inspect 也能看到该设备
# 5) 后续接入 perf-glass.mjs 时，需新增一个「连远程 CDP」入口指向 http://127.0.0.1:9222（本轮未实现）
```

- 留白原因：本机无 adb / SDK / 真机；按卡不安装系统组件、不向 nb master 要设备。
- 接入后要补的口径：真机 GPU 名（`UNMASKED_RENDERER_WEBGL`）、真实 DPR、屏幕分辨率、是否 touch 滚动、热节流状态；并另写一节，不得把本节模拟数据当基线。

---

## 15. 附录 E：Phase G —— CSS 玻璃表面数量预算（2027-01-02）

> 确认卡 `REQ-20270102-04 v1`（nb master「全开」→ CONFIRMED）。**本轮有产品代码改动 → 必须 `pnpm deploy:pages` 并线上验收。**

### 15.1 问题

Phase E 更正后的数据表明：在没有 WebGL2 或走 CSS 降级的机器上，视口内所有 `material="glass"` 表面都挂 `backdrop-filter`，一张 200 行、共 400 个玻璃面的长列表滚动时每帧要重算几十层模糊，headless lowend 档只有 **3.4 fps**（p50 347 ms、掉帧 85.7%）。多玻璃页（不滚动）反而不慢（Phase E multi 112–144 fps），代价集中在「滚动 + backdrop-filter」。

### 15.2 策略（做什么、不做什么）

| 项 | 决定 |
|---|---|
| 作用域 | **视口内可见的 CSS 玻璃面**（`data-glass-mode` 为 `css` 的 `.uh-glass`）；WebGL 渲染的 2 个 canvas 不参与 |
| 预算 | 新增 `GLASS_LIMITS.cssBlurBudget = 12`、`GLASS_LIMITS.cssBlurBudgetWeak = 0`；`effectiveGlassBlurBudget(reasons)` 在降级原因含 `no-webgl2` / `low-device-memory` / `low-hardware-concurrency` / `save-data` / `webglcontextlost` 任一时返回 0，否则 12 |
| 选谁模糊 | 可见面按**登记顺序**（DOM 挂载顺序）取前 N 个；同一滚动位置结果稳定，不随帧抖动 |
| 其余面 | 加 `.uh-glass--flat`：去掉 `backdrop-filter`、`box-shadow`、`transition` 与 `::before` 高光（保留 tint、边框、圆角——**不是隐藏组件，也不是全站关 blur**） |
| 判定时机 | `IntersectionObserver`（root = 视口，threshold 0）回调里直接裁决，**不在 React render 里数 DOM**；登记/取消登记走 rAF 合并 |
| 预算指标 | 阈值只进 `GLASS_LIMITS` 与 `registry.materialContract.glass.limits`/`phaseG`（`check-registry` 校验一致） |
| 公开 API | 零改动；不改 WebGL ≤2 canvas 上限；回滚 = 单个 commit revert |

落地文件：`packages/core/src/glass-budget.ts`（`registerGlassBlurSurface(el, budget)`、`readGlassBlurSnapshot()`、`GLASS_FLAT_CLASS`）、`packages/core/src/glass.ts`（两条预算 + `effectiveGlassBlurBudget`）、`packages/core/src/glass.css`（`.uh-glass--flat`）、`packages/ui/src/components/glass-material.ts`（CSS 模式登记，传 `effectiveGlassBlurBudget(reasons)`）、`registry/components.json`、`scripts/check-registry.mjs`、`scripts/perf-glass.mjs`（STATS 增 `flatCount/activeBlur/visibleActiveBlur/blurredRects`，新增 `--only`）。

### 15.3 调参记录（headless SwiftShader，`--only lowend`，long 400 面）

| 预算 | 加 `.uh-glass--flat` 的样式 | fps | p50 | p95 | 掉帧率 |
|---|---|---|---|---|---|
| 12（= Phase D 现状） | 旧（只去 blur） | 4.1 | 243.1 | 465.2 | 88.24% |
| 4 | 简化后 | 13.9 | 71.5 | 97.3 | 92.86% |
| 2 | 简化后 | 36.2 | 27.7 | 55.5 | 39.04% |
| 1 | 简化后 | 44.5–49.2 | 20.8 | 41.6–55.5 | 13.64–23.6% |
| **0（弱端默认）** | 简化后 | **85.6–86.6** | **13.8–13.9** | **20.8–20.9** | **1.57–1.75%** |

- 「简化」= `.uh-glass--flat` 同时去掉 `box-shadow` 与 `transition`、隐藏 `::before`。
- headless SwiftShader 下**只要还有 1 个可见模糊面**（`blurredRects: button 44×28`），滚动时就多约 14 ms/帧，所以该环境里只有预算 0 能达标；而这属于「无 WebGL2 的软件光栅极端环境」，正是弱端降级档 → `cssBlurBudgetWeak = 0`。
- 反过来，multi 页 12 个模糊面**不滚动**时仍是 129–144 fps，所以强机/真 GPU 保留预算 12，不做一刀切。

### 15.4 最终实测

**headless（SwiftShader，修正后基准）**

| 档 | 场景 | glass 面 | canvas | 模糊面 | fps | p50 | p95 | 掉帧率 | 判据 |
|---|---|---|---|---|---|---|---|---|---|
| lowend（模拟 `low-hardware-concurrency`） | long 400 面 | 400 | 0 | **0**（flat 400） | **86.6** | 13.8 | **20.8** | **1.57%** | p95 ≤ 33.4、掉帧 ≤ 10% ✔ |
| lowend | multi | 19 | 0 | 0（flat 19） | 144.2 | 6.9 | 7.0 | 0.29% | — |
| baseline（有 webgl2，不算弱端） | long 400 面 | 400 | 2（webgl 2 / css 398） | 12 | 4.2 | 215.2 | 395.8 | ≈94% | 未纳入红线（见 15.5） |
| baseline | multi | 19 | 2 | 12 | 124.6 | 6.9 | 7.0 | 0% | — |
| contextLost | before → 掉上下文 → 恢复 | — | 2 → 0 → 2 | 12 → 0 → 12 | — | — | — | — | 掉上下文时全部 flat，恢复后回到 12 |

**真 GPU（Intel UHD Graphics D3D11，`--gpu`）**

| 档 | 场景 | 首轮（fps / p95 / 掉帧） | 复跑 | 判据 |
|---|---|---|---|---|
| gpu-css | long | 140.4 / 7.1 / 0% | 129.8 / 13.9 / 0%；131.7 / 13.9 / 0% | p95 ≤ 14.0 ✔（最差 13.9） |
| gpu-css | multi | 144.2 / 7.0 / 0% | 76.7 / 7.0 / 0.52%；144.2 / 7.0 / 0% | 掉帧 ≤ 1% ✔（最差 0.52%） |
| gpu-webgl | long | 118.1 / 13.9 / 0% | 68.4 / 20.9 / 0.73% | 观察项（机器噪声，阈值只针对 gpu-css） |
| gpu-webgl | multi | 144.1 / 7.0 / 0% | 144.1 / 7.0 / 0% | — |

**`#/verify` 与无障碍（headless 探针，`--only lowend`/默认环境）**

- `#/verify`：38 个玻璃面，canvas **2**（≤2 ✔），视口内模糊 12 / 视口外模糊 0 / flat 24。
- 确定性：同一滚动位置两次快照 `det0 = true`、`det600 = true`，模糊集合完全一致。
- `prefers-reduced-motion`：38 个全 CSS，canvas 0，模糊 12、flat 26（预算照常生效）。
- `prefers-reduced-transparency`：`anyBlur = false`，canvas 0。
- `forced-colors`：`anyBlur = false`，canvas 2（CSS 模糊走无障碍替代，WebGL canvas 仍在）。
- 探针 `exceptions: []`。

### 15.5 边界与已知限制

- **baseline（有 WebGL2）在 headless SwiftShader 下 long 仍只有 4.2 fps**：它不算弱端（capability 全绿），预算 12 保留；400 面里 2 个走 WebGL、其余 398 是 CSS 面，视口内 12 个仍有 blur。这是 Phase D/E 就存在的软件光栅现象，不在本卡验收红线内；真 GPU 上 gpu-css / gpu-webgl 均 90–144 fps。
- `effectiveGlassBlurBudget` 依据的是组件已判定的降级原因（`env.decision.reasons`），不新增设备探测；`deviceMemory`/`hardwareConcurrency` 在桌面 Chrome 上通常足够，Safari/Firefox 缺 `deviceMemory` 时按 `null` 处理，不会误降级。
- `#/verify` 里 38 个面只取登记顺序前 12 个可见面加 blur：滚动到后面的面时，先前的面会转为 flat，存在「滚动瞬间最后一层 blur 切换」的确定性抖动，属于按登记顺序取舍的已知代价；视觉上仅表现为个别面从模糊变实色。
- 未测：真手机 / 真弱端（仍为 Phase F 的边界声明）；Safari / Firefox 实测。

### 15.6 门槛与交付

- `pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 通过 · `pnpm check:docs` 本地 69 路由 0 failed。
- 有产品代码改动 → `pnpm deploy:pages` → 线上 `node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` 须 ≥ 69 路由 0 failed。
- 复现：`node scripts/perf-glass.mjs --only lowend`（headless）、`node scripts/perf-glass.mjs --gpu --only gpu-css,gpu-webgl`（真 GPU）。

---

## 16. 附录 F：Phase H —— 混合显卡独显对照（`--force_high_performance_gpu`，2027-01-02）

> 确认卡 `REQ-20270102-05 v1`（nb master「全开」→ CONFIRMED）。**纯测量卡**：不改产品代码 / core / tokens，不 deploy。

### 16.1 口径与配方

- 两组同机同日、同一脚本同一 bench（`scripts/perf-glass.mjs --gpu`）：非 headless Chrome 121、CDP 驱动、独立 `--user-data-dir`（跑完即删）、窗口 1280×800、`--force-device-scale-factor=1`、DPR 1、屏幕 1920×1080、12 核 / deviceMemory 8；**两组都没有 `--disable-gpu`**；不碰用户正在用的 Edge。
- A 组 = 默认（Chrome 自选卡，本次重跑以对齐机器状态）：`node scripts/perf-glass.mjs --gpu --out scripts/.perf-h-a.json`
- B 组 = 追加 `--force_high_performance_gpu`：`node scripts/perf-glass.mjs --gpu --chrome-flag=--force_high_performance_gpu --out scripts/.perf-h-b.json`
- 脚本改动：`--chrome-flag <flag>`（可重复，亦支持 `--chrome-flag=<flag>`）透传附加 Chrome flag 到 `--gpu` 实例；报告 JSON 多一个 `extraFlags` 字段；**默认不变**。
- 工况：`gpu-css long`（reduced-motion 强制 CSS 降级，400 玻璃面）/ `gpu-css multi`（19 面）/ `gpu-webgl long` / `gpu-webgl multi`；单轮（复测值见 §16.5 与 §13 对照）。掉帧定义同前：帧间隔 >33.4ms。

### 16.2 B 组到底有没有换成独显？—— 换了

| 组 | 附加 flag | `UNMASKED_VENDOR_WEBGL` / `UNMASKED_RENDERER_WEBGL` | DPR |
|---|---|---|---|
| A | 无 | `Google Inc. (Intel)` · **`ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11 vs_5_0 ps_5_0, D3D11)`** | 1 |
| B | `--force_high_performance_gpu` | `Google Inc. (NVIDIA)` · **`ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti (0x00002191) Direct3D11 vs_5_0 ps_5_0, D3D11)`** | 1 |

→ 该 flag 在这台混显机器上**生效**，B 组确实跑在 NVIDIA GTX 1660 Ti（D3D11 / ANGLE 路径）上；不需要改 NVIDIA 控制面板或系统显卡设置。

### 16.3 A/B 并排（第一轮，2027-01-02）

| 工况 | 组 | GPU | canvas / 模式 | fps | p50 | p95 | max | 掉帧率 | >50ms |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| gpu-css long（400 面） | A 默认 | Intel UHD | 0 / css 400 | 96.5 | 7.0 | **14.0** | 34.8 | **0.52%** | 0 |
| gpu-css long（400 面） | B 独显 | GTX 1660 Ti | 0 / css 400 | 124.7 | 8.0 | **8.1** | 11.8 | **0%** | 0 |
| gpu-css multi（19 面） | A 默认 | Intel UHD | 0 / css 19 | 144.1 | 6.9 | **7.0** | 8.1 | **0%** | 0 |
| gpu-css multi（19 面） | B 独显 | GTX 1660 Ti | 0 / css 19 | 124.6 | 8.0 | **8.1** | 10.8 | **0%** | 0 |
| gpu-webgl long（400 面） | A 默认 | Intel UHD | 2 / webgl 2 + css 398 | 108.8 | 7.0 | **14.0** | 14.0 | **0%** | 0 |
| gpu-webgl long（400 面） | B 独显 | GTX 1660 Ti | 2 / webgl 2 + css 398 | 124.6 | 8.0 | **8.1** | 10.2 | **0%** | 0 |
| gpu-webgl multi（19 面） | A 默认 | Intel UHD | 2 / webgl 2 + css 17 | 142.9 | 6.9 | **7.0** | 27.7 | **0%** | 0 |
| gpu-webgl multi（19 面） | B 独显 | GTX 1660 Ti | 2 / webgl 2 + css 17 | 123.8 | 8.0 | **8.1** | 24.1 | **0%** | 0 |

差值（B − A，用户体感向：正 = 更差）：`gpu-css long` p95 **−5.9ms**、掉帧率 **−0.52pp**；`gpu-css multi` p95 +1.1ms、掉帧率 0；`gpu-webgl long` p95 −5.9ms；`gpu-webgl multi` p95 +1.1ms、fps −19.1（见 §16.5 刷新节奏说明）。

### 16.4 判据与结论

- 判据（卡 §5 / §1 行 20）：**B 比 A p95 差 >7ms，或掉帧率 ≥2×（B ≥ 2×A）** 才算「默认选核显是个问题」。
- A 最差 p95 = **14.0ms**（两档 long），最差掉帧率 = **0.52%**（`gpu-css long`）；B 全部工况 p95 = **8.1ms**、掉帧率 = **0%**。
- 判据不成立（B 不差于 A，实际略优）。**结论：默认选卡（Intel UHD）对 CSS 玻璃无实质影响，不按问题处理、不另开修复卡。** Phase E 的 Intel UHD 数据可以用来代表本机「默认档」表现。
- 观察项（不构成问题、不改代码）：A 组 `gpu-css long` 出现 1 次 34.8ms 掉帧（0.52%），`gpu-webgl multi` max 27.7ms；B 组无掉帧。量级在噪声范围，需要时可重测。

### 16.5 边界与口径提醒

- **单轮**结果；B 组 p50 = 8.0ms → rAF 节奏约 125Hz（切到独显后呈现节奏不同，B 的 fps 124–125 是刷新节奏而非性能上限）；A 组 p50 = 6.9–7.0ms → 约 144Hz。**fps 不能直接横比，应看 p95 / 掉帧率。**
- 仅本机这一台混显环境（Intel UHD + GTX 1660 Ti，D3D11 / ANGLE）；未验证其他混显机型、AMD、Linux / macOS，也不可外推到真手机。
- 未改系统显卡设置 / NVIDIA 控制面板（卡 §3 不做）；flag 生效与否只从 `UNMASKED_RENDERER_WEBGL` 判定。
- 仅一次观测，未做多轮统计检验；其他机器若默认档 p95 显著高于独显，需按同配方复测再定。
- 无产品代码改动 → 按口径**不 deploy**。

---

## 17. 附录 G：Phase I —— 数据质量加固（5 轮统计 · 2×2 归因 · 漂移 · 阈值重定，2027-01-02）

> 确认卡 `REQ-20270102-06 v1` CONFIRMED（`.agents/memory/reports/REQ-20270102-06-phase-i-data-quality.md`）。**本轮改了 `GLASS_LIMITS.cssBlurBudgetWeak`（0 → 1）→ 有产品代码改动，必须 `pnpm deploy:pages` 并线上验收。**

### 17.1 口径与配方

- 每工况 **5 轮**，报告给 median / min / max / std，单轮不进结论表（`perf-glass.mjs --rounds <n>`；`--budget <n>` 在 bench 页面运行时把 `GLASS_LIMITS.cssBlurBudget` 与 `cssBlurBudgetWeak` 同值改写，不改源码；`--flat-style simple|blur` 切 `.uh-glass--flat` 的样式：simple = 现行 CSS，blur = 注入 `<style id="bench-flat-blur">` 恢复 `box-shadow` / `transition` / `::before` 的 `!important` 规则 → 只去 blur；`--scenarios long`）。
- 真 GPU 参照：`node scripts/perf-glass.mjs --gpu --tiers mem4 --scenarios long --rounds 5 --budget <n>`——非 headless Chrome 121、独立 `--user-data-dir`、**不加 `--disable-gpu`**、不碰用户 Edge；`--tiers mem4` = deviceMemory 4 / hardwareConcurrency 2 / DPR 2 / CPU 4×；GPU = `ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11 vs_5_0 ps_5_0, D3D11)`。
- 判据（沿用 §6 红线）：p95 ≤ **33.4ms**、掉帧率（帧间隔 >33.4ms）≤ **10%**、5 轮一致。
- 真 GPU 卡死修复（本轮发现）：headful Chrome 窗口被别的窗口遮住时 `document.visibilityState = "hidden"`，rAF 停摆 → bench Promise 永不 resolve。已给 `--gpu` 实例加 `--disable-features=CalculateNativeWinOcclusion`，每轮 goto 后等可见（最多 5 次 `Page.bringToFront`），并给 `window.__benchRun` 加超时（long 60s / 其他 30s，`withTimeout`）→ 超时轮记进 `report.timeouts`、不进统计，不再卡死整批。

### 17.2 真 GPU 参照 5 轮统计（mem4 / hw2 / DPR2 / CPU 4×，long 400 面，flat=simple）

| 预算 | 模糊面（登记/可见） | fps 中位 [min,max] ±std | p95ms 中位 [min,max] ±std | 掉帧% 中位 [min,max] ±std | 判定 |
|---:|---|---|---|---|---|
| 12 | 12 / 12（flat 388） | 44.0 [21.2,50.6] ±10.42 | 34.7 [27.8,55.6] ±9.43 | 5.88 [1.97,34.46] ±11.75 | ✗ p95 中位过线 |
| 4 | 4 / 4（flat 396） | 65.7 [55.1,71.1] ±5.46 | 21.0 [20.8,27.8] ±3.38 | 1.59 [0.70,2.71] ±0.69 | ✔ |
| 2 | 2 / 2（flat 398） | 60.6 [45.0,79.2] ±11.93 | 27.8 [20.9,41.7] ±6.79 | 3.33 [0,10.00] ±3.31 | △ 单轮 p95 41.7 过线 |
| **1** | 1 / 1（flat 399，`blurredRects: button 44x28`） | **107.7 [96.4,117.9] ±7.44** | **14.0 [13.9,14.0] ±0.04** | **0.00 [0,0.78] ±0.00** | **✔ 5/5 全达标** |
| 0 | 0 / 0（flat 400） | 131.2 [97.9,142.4] ±15.11 | 13.8 [7.0,13.9] ±3.36 | 0.19 [0,0.51] ±0.20 | ✔ |

- 预算 1 的五轮原始值（fps / p95 / 掉帧%）：107.7 / 14.0 / 0.46 · 112.7 / 14.0 / 0 · 117.9 / 13.9 / 0 · 96.4 / 14.0 / 0.78 · 103.2 / 14.0 / 0。
- 只去 blur 对照（预算 1 + flat=blur）：fps 109.5 [83.5,113.5]，p95 14.0 [13.9,20.9]，掉帧 0 [0,0.6] → 同样达标；预算 0 + flat=blur：fps 142.6 [118.6,144.1]，p95 7.0 [7.0,14.0]，掉帧 0 [0,1.26]。
- 预算 12 那一行就是「Phase F mem4」的旧单轮（96.4 fps / p95 20.8）在 5 轮口径下的样子：轮间方差大（fps 21.2–50.6），单轮不足以定结论——这就是本轮把每工况加固到 5 轮的原因。

### 17.3 2×2 归因（预算 {1,0} × 样式 {只去 blur, flat 简化版}）

**headless（mem4，SwiftShader，DPR2，long 400 面，5 轮中位）**

| 预算 | 样式 | fps | p95 ms | 掉帧% |
|---:|---|---|---|---|
| 1 | 只去 blur（blur） | 7.8 [7.4,8.9] ±0.59 | 257.0 [229.1,284.7] ±20.81 | 77.78 [77.42,81.25] |
| 1 | flat 简化版（simple） | 60.6 [58.1,62.5] ±1.69 | 27.9 [27.8,34.7] ±2.74 | 4.24 [3.20,6.84] |
| 0 | 只去 blur（blur） | 47.1 [38.3,50.5] ±4.19 | 62.5 [55.6,76.5] ±7.11 | 23.81 [23.08,26.62] |
| 0 | flat 简化版（simple） | 112.6 [97.0,115.3] ±6.88 | 14.0 [13.9,20.9] ±3.37 | 0 [0,1.03] |

**真 GPU（gpu-mem4，long 400 面，5 轮中位）**

| 预算 | 样式 | fps | p95 ms | 掉帧% |
|---:|---|---|---|---|
| 1 | 只去 blur（blur） | 109.5 [83.5,113.5] | 14.0 [13.9,20.9] | 0 [0,0.6] |
| 1 | flat 简化版（simple） | 107.7 [96.4,117.9] | 14.0 [13.9,14.0] | 0 [0,0.78] |
| 0 | 只去 blur（blur） | 142.6 [118.6,144.1] | 7.0 [7.0,14.0] | 0 [0,1.26] |
| 0 | flat 简化版（simple） | 131.2 [97.9,142.4] | 13.8 [7.0,13.9] | 0.19 [0,0.51] |

- **headless 上预算与样式强交互，缺一项都到不了好看的数字**：只动样式（预算 1，blur→simple）fps ×7.8（7.8→60.6）；只动预算（simple，1→0）×1.86（60.6→112.6）；1/blur → 0/simple 总提升 ×14.4。按对数（二倍频）分解：先样式路径 样式 77% / 预算 23%，先预算路径 预算 67% / 样式 33%，两条路径平均 **样式 ≈55% / 预算 ≈45%**。Phase G 的 86.6 fps / 预算 12 的 4.1 fps 都是这两个因子叠出来的，不是单独哪一个。
- **真 GPU 上样式不是变量**：预算 1 下 109.5 vs 107.7、预算 0 下 142.6 vs 131.2，都落在轮间波动内且全部达标；预算 1→0 约 +22~30% fps、p95 都在 14ms 附近。所以「86.6 fps 里预算 vs 样式各占多少」只在软件光栅环境有意义，真 GPU 上只剩预算在起作用。

### 17.4 漂移：Phase E 3.4 fps → Phase G 4.2 fps（+24%）

| 配置 | 来源 | fps 中位 [min,max] |
|---|---|---|
| Phase E 配置（无预算，等价预算 400 + flat=blur；baseline DPR1） | §13 记录 | 3.4 |
| 同上 | 本次 18:0x，5 轮 | 3.1 [3.0,3.4] |
| Phase G 配置（预算 12 + simple；baseline） | §15.4 记录 | 4.2 |
| 同上 | 本次 17:0x，5 轮 | 5.1 [4.9,5.3] |
| 同上 | 本次 18:0x，5 轮 | 6.0 [5.2,6.1] |

- 同会话配对（18:0x，同一台机、同一 headless SwiftShader）：Phase E 配置 **3.1** → Phase G 配置 **6.0** = ×1.94，即 Phase G 的代码变化（预算 12 + `.uh-glass--flat` 简化）单独就值 **+94%**，比记录到的 24% 大得多。
- 同配置跨时段：预算 12 + simple 两次运行的页面 `stats` 17 个字段完全一致（同配置同页面状态），fps 5.1 → 6.0（+18%，间隔约 1.5h）；相对 §15.4 记录的 4.2 高 43%。→ 本机 headless SwiftShader（宿主同时跑若干无关 node 进程）同配置跨时段波动量级 **±20–40%**。
- 结论：+24% **不能**归给单一原因。可复现部分是代码变化（同会话 +94%）；会话间的读数差落在 SwiftShader 软件光栅的跨会话波动带（±20–40%）内。**疑因** = 代码变化 + 宿主 CPU 负载/降频造成的 SwiftShader 读数漂移；**跨会话可接受波动** = ±20–40%（仅 headless SwiftShader）；处理方式 = 本卡所有结论只在同会话内做配对比较（5 轮中位），不跨会话比绝对值。
- 复现法：同会话连续跑 `node scripts/perf-glass.mjs --scenarios long --rounds 5 --budget 400 --flat-style blur`（Phase E 配置）与 `node scripts/perf-glass.mjs --scenarios long --rounds 5 --budget 12`（Phase G 配置）。

### 17.5 阈值重定：`cssBlurBudgetWeak` 0 → 1

- 依据：§17.2 真 GPU 参照（mem4/hw2/DPR2/CPU 4×）下预算 1 **五轮全达标**（p95 13.9–14.0 ≤ 33.4；掉帧 0–0.78% ≤ 10%；fps 96.4–117.9 稳定）→ 按卡 §2#4 改成 1。
- 改动：`packages/core/src/glass.ts` `GLASS_LIMITS.cssBlurBudgetWeak: 1`；`registry/components.json` `materialContract.glass.limits.cssBlurBudgetWeak: 1`、`phaseG.budgetWeak: 1`（`check-registry` 校验两者与 glass.ts 一致）；`packages/ui/src/components/glass-material.ts` 注释同步。公开 API / core 导出 / 渲染路径零改动；回滚 = revert 该 commit。
- 影响：弱端回退环境（命中 `WEAK_FALLBACK_REASONS` 的 CSS 玻璃面）视口内保留 **1** 个模糊面（登记顺序第一），其余照旧 flat。真 GPU 弱端档即 §17.2 的预算 1 工况。Phase G 的「弱端 = 0」依据（§15.3 的 headless SwiftShader 调参）已被本节的真 GPU 参照取代。

### 17.6 门槛与交付

- 复现：`node scripts/perf-glass.mjs --gpu --tiers mem4 --scenarios long --rounds 5 --budget 1`；2×2 其余格按 §17.3 表头换 `--budget` / `--flat-style` 与 `--gpu`。
- 门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 过 · `pnpm check:docs` 69 路由 0 failed；**有阈值改动 → `pnpm deploy:pages` → 线上 `node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` 0 failed**。
- 面向接入方的装包/引令牌/开玻璃变体说明另见 `docs/design/13-glass-adoption.md`。


