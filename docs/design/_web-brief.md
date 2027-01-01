# ui-hub · Phase 1 设计任务书（网页版 Gemini 粘贴用）

> 用法：把「===== 粘贴起点 =====」到「===== 粘贴终点 =====」整段贴到 gemini.google.com。
> 产物粘回给我，或自己落 `docs/design/`、`packages/tokens/`、`registry/`、`apps/docs/`。
> 每轮只让它出一份文件（格式见「输出规则」），篇幅别超 400 行。

===== 粘贴起点 =====

你是资深前端设计系统架构师。下面是一个跨项目「前端总站（ui-hub）」的 Phase 1 设计任务。你不能访问我的文件，所有事实我已在下面给全。只做设计，不写组件实现。

## 背景（事实）

**目标**：跨项目前端资产中枢 —— 令牌 tokens → 主题 themes → 组件库 ui → 页面模式 patterns → 文档总站 apps/docs。
所有项目的前端组件以本仓为唯一真相源；各项目只拥有「页面组合 + 主题文件」，不再自建 components/ui。
**各项目可以风格不同**（同一个组件换主题就能变形），但组件规则集中在一处定义。文档站即总站＝目录＋可交互 demo＋注册表可视化。

**硬约定（已拍板）**
- 分层依赖只能向下：`pages → patterns → ui → core → tokens`，禁止反向。
- 样式只允许引用 token 变量；禁止硬编码色值/像素（lint 卡口）。
- 项目差异用主题文件覆盖 token 表达，不改组件代码。
- 新增/修改组件：先在 `registry/` 注册 → 再实现 → 再写 demo。
- 组件层用 React + TypeScript + CSS 变量；**不把 Tailwind 类名暴露在组件公共 API 上**。
- 名字空间三层：`区域.组件.变体`（例：`Shell.Sidebar`、`Region.PageHeader`、`Region.DataTable`、`Button.Primary`、`Dialog.footer`）。

**试点项目 mtc（`math-teacher-clean`）现状，四套互不相认的设计资产：**
1. `app-frontend/src/components/ui/` — shadcn 风 18 个（button, input, textarea, select, checkbox, switch, dialog, sheet, popover, tabs, card, badge, label, separator, progress, slider, sonner, command），Radix + CVA + Tailwind。app-admin 用 `@/components/ui` 引用。
2. `app-frontend/src/mtc-design-system/` — 29 个 `Mtc*`（MtcAlert…MtcTree）+ modalBehavior.ts + tokens.css + components.css；token 前缀 `--mtc-*`。
3. `app-frontend/src/design-system/` — 12 primitives（EmptyState, Field, FilterBar, PageHeader, Section, SourceBadge, StatCard, StatusBadge, Surface, Tag, WorkbenchPanel, toneClasses）+ tokens.css/tokens.ts/cn.ts。
4. `app-style/` v0.2 — 7 组 token（color, typography, space, shape, density, motion, shell）、`themes/lumen.css`、25 CSS primitives、14 patterns、showcase（B1 CALIBER / B2 LUMEN 两套主题，12 页 demo）、docs 13 篇；README 明写「不接入任何产品 app」。前缀 `--app-*` / `.app-*`。

**重复项**：页头三份（`design-system/primitives/PageHeader.tsx`、`mtc-design-system/components/MtcPageHeader.tsx`、`app-style/patterns/page-head.css`）；空状态、筛选条、表格壳、状态徽章、统计卡同理多份。
**技术栈**：app-admin = React 19 + Vite 7 + Tailwind 3 + Radix + lucide-react + react-router 7 + sonner + cmdk + gsap + recharts + katex；27 个 tsx（AdminSidebar, AdminTopbar, navConfig 4 组 16 项, 多个业务等）；`src/admin/sandbox/SandboxPage.tsx` 是「前端模拟页」（页头 + 2×2 网格 + LowcodeStudio）；`src/index.css` 有 `.admin-content-scope` / `.mtc-admin-data-desk` 等 scope 类。
**app-docs**：零依赖静态文档站（`src/generate.mjs`、`preview.mjs`、`config.mjs` 的 SITE + DOC_GROUPS + 白名单），只能贴文本、无交互 demo。

**要产出的 Phase 1 设计包（10 篇 md + 3 个 json）：**
- `docs/design/00-charter.md` — 立项：问题陈述、目标/非目标、成功标准（可量化）、范围（跨项目）、试点 mtc。
- `docs/design/01-inventory.md` — mtc 现状盘点：四套资产逐套列（路径/数量/技术/引用方）、重复项清单（带路径）、问题清单（为什么不能继续各写各的）。
- `docs/design/02-tokens.md` — 令牌体系：三层（primitive → semantic → component）、命名规则、完整 token 清单（色/字/间距/圆角/阴影/密度/动效）、三套主题示例（default / lumen / caliber）。
- `docs/design/03-theme.md` — 主题机制：项目如何用主题文件覆盖 token 表达差异；主题文件格式；覆盖优先级；如何做到不改组件改风格。
- `docs/design/04-layers.md` — 分层与组件归属：pages / patterns / ui / core / tokens 各层放什么；组件怎么分层（L1 primitive / L2 pattern / L3 template）；目录结构；依赖 lint 规则。
- `docs/design/05-api-conventions.md` — 组件 API 约定：props 命名、variant/size 枚举、受控/非受控、asChild/slot、事件、a11y、`data-*` 测试锚点、forwardRef、暴露的 CSS 变量。给出一份对照表：四套里同义 props 的冲突与统一建议。
- `docs/design/06-registry-docs.md` — `registry/components.json` schema（id / 中文名 / 层 / 变体 / 状态 / 负责人 / 被谁使用 / demo / tokens / 源码路径）+ 文档站 IA（分组：基础 布局 数据 反馈 导航 模式 词表）+ 每页五段式（demo / 代码 / API / 谁在用 / token）+ 搜索同义词表（例：表格→DataTable，空状态→EmptyState）。
- `docs/design/07-naming-dialogue.md` — UI 命名语言：`区域.组件.变体` 全词表（Shell / Region / Comp / Part / 状态变体），跟你对话的四个句式（`[区域.组件.部位] → 改成 [什么]`，`只动 X，别碰 Y`，`给我看 X 的 demo`，`打开标注模式`），`?inspect=1` 标注模式规格（hover 显示中文名 · code id · 源码路径）。
- `docs/design/08-migration-mtc.md` — mtc 试点迁移方案：四套 → ui-hub 的映射表、分期（先 app-admin 的 workbench / sandbox 两页群）、旧组件下线节奏、验收与回归口径、回滚。
- `docs/design/09-governance.md` — 治理：新增组件流程（注册→设计→实现→demo→评审）、版本与废弃、变更评审、谁能改主题、PR 检查清单。
- `packages/tokens/tokens.json` — 三层 token JSON（含 default / lumen / caliber 三主题的覆写段）。
- `registry/components.json` — 初始组件注册表：把 mtc 四套去重合并后的第一批（约 40 个：Button, Input, Select, Checkbox, Switch, Badge, Tag, Card, Dialog, Drawer/Sheet, Toast, Tooltip, Tabs, Segmented, PageHeader, FilterBar, Toolbar, DataTable, PageState, EmptyState, ReadoutStrip/StatCard, BulkBar, Detail, Toc, Timeline, Tree, Progress, Skeleton, Avatar, FormRow…），每条带中文名 + 所在层 + 状态。
- `apps/docs/ia.json` — 文档站导航树 JSON。

## 输出规则（必须遵守）
1. **每轮只输出一个文件**，开头一行固定写法：`=== FILE: <相对路径> ===`，后面直接是文件正文（md 或 json）。
2. 全部中文；多用表格；不写客套话、不复述任务。
3. 不写组件实现代码；示例片段 ≤ 15 行，仅供说明 API。
4. 每份 ≤ 400 行；不够的部分用「（下轮接着写：xxx）」结尾。
5. 不确定的地方写成「选项 A / 选项 B + 推荐」，不要沉默或编事实。
6. 顺序：00 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → tokens.json → components.json → ia.json。全部出完后，给一页「待拍板清单」（≤5 条）。

现在开始，先出 `docs/design/00-charter.md`。

===== 粘贴终点 =====
