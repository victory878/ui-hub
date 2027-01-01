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
- `webglcontextlost`（baseline multi）：对页面全部 61 个 WebGL2 上下文调用 `WEBGL_lose_context.loseContext()` 后 → canvas **0**、模式 **css 19**、无异常；`restoreContext()` 等 3 秒后仍为 css 19、`isGlassContextLost() === true`（渲染器画布为 detached 元素，SwiftShader 下未恢复）。**已知限制**，本轮不动 core，后续另开卡验证真机恢复路径。
- 红线对照：同屏 canvas ≤ 2 ✅（baseline 400 面只有 2 个 canvas）；单层尺寸/视口比 / DPR ≤ 1.5 由 `GLASS_LIMITS` 约束（本轮未改）；低端档降级路径无报错 ✅。
- 口径限制：无头环境下 CSS `backdrop-filter` 的光栅化成本不体现在 rAF 帧时间里，lowend 帧时间与 baseline 接近属正常；**真机 CSS 降级成本需单独实测**。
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
