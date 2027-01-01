# 01 · mtc 前端现状盘点（试点基线）

> 盘点日期 2027-01-01。根目录 `C:\coding\AAA_Project\math-teacher-clean`。
> 只读盘点，未改动 mtc 任何文件。行号未核对，路径为实测存在的目录/文件。

## 1. 四套设计资产

| # | 位置 | 规模 | 技术 | token 前缀 | 谁在用 | 文档 |
|---|---|---|---|---|---|---|
| A | `app-frontend/src/components/ui/` | 18 个：badge, button, card, checkbox, command, dialog, input, label, popover, progress, select, separator, sheet, slider, sonner, switch, tabs, textarea | Radix + CVA + Tailwind 3 | 无（shadcn HSL 变量） | `app-admin`（`@/components/ui`）；tailwind content 含 `../app-frontend/src/components/**` | 无 |
| B | `app-frontend/src/mtc-design-system/` | 29 个 `Mtc*`（MtcAlert … MtcTree）+ `modalBehavior.ts` + `components.css` + `tokens.css` + `icons.tsx` + `utils.ts` | React + 手写 CSS | `--mtc-*` | app-frontend / app-admin 部分 | 无 |
| C | `app-frontend/src/design-system/` | 12 个：EmptyState, Field, FilterBar, PageHeader, Section, SourceBadge, StatCard, StatusBadge, Surface, Tag, WorkbenchPanel, toneClasses + `tokens.css` / `tokens.ts` / `contentBlocks.ts` / `cn.ts` | React + Tailwind 类 + tone class | `--mtc-*` 复用 | app-frontend 部分页面 | 无 |
| D | `app-style/` v0.2（2026-12-29） | 7 组 token、`themes/lumen.css`、`styles/` 3、`motion/`、23 个 CSS primitives、14 个 patterns、showcase（v2 12 页 + states；v1 保留）、docs 13 篇、`scripts/contrast.mjs`、`verify-v2.mjs` | 纯 CSS + 原生 JS demo | `--app-*` / `.app-*` | **无**（README 明写「不接入任何产品 app」） | 有（app-style/docs） |

## 2. 重复项（同一个部位几份实现）

| 部位 | 份数 | 路径 |
|---|---|---|
| 页头 PageHeader | 3 | `app-frontend/src/design-system/primitives/PageHeader.tsx`；`app-frontend/src/mtc-design-system/components/MtcPageHeader.tsx`；`app-style/patterns/page-head.css` |
| 空状态 EmptyState | 3 | `design-system/primitives/EmptyState.tsx`；`mtc-design-system/components/MtcEmptyState.tsx`（对应 `MtcPageState` 的 empty 态）；`app-style/patterns/empty-state.css`（pattern 名以 app-style 目录全量为准） |
| 筛选条 FilterBar | 2–3 | `design-system/primitives/FilterBar.tsx`；`mtc-design-system/components/MtcFilterBar.tsx`；`app-style/patterns/` 对应 pattern |
| 表格壳 / 数据表 | 2+ | `mtc-design-system/components/MtcDataTable.tsx` + `datatable.css`；app-style patterns 的表格；shadcn 系无 |
| 状态徽章 | 3 | `design-system/primitives/StatusBadge.tsx`；`mtc-design-system/components/MtcStatusBadge.tsx`；`components/ui/badge.tsx`（通用 badge） |
| 统计卡 / KPI | 2 | `design-system/primitives/StatCard.tsx`；`mtc-design-system/components/MtcKpi.tsx`；app-style `readout-strip` |
| 卡片 / 面板 | 3 | `components/ui/card.tsx`；`design-system/primitives/Surface.tsx` + `WorkbenchPanel.tsx`；`mtc-design-system` 对应卡 |
| 弹窗 | 2 | `components/ui/dialog.tsx`（Radix）；`mtc-design-system/MtcDialog.tsx` + `modalBehavior.ts` |

## 3. app-admin 的引用面（迁移影响面）

- 组件：`app-admin/src/admin/` 共 27 个 tsx —— `AdminApp`、`AdminSidebar`、`AdminTopbar`、`navConfig.ts`（4 组 16 项：overview / org / platform / content）、各业务 Panel（AiOperations, AssistantMetrics, Blacklist, CentralResources, DataOverview, Docs, Maintenance, Monitor, OrgConsole, StudentsReadonly, TimeSlots, TrustedDevices, WechatLogin, Whitelist, WorkbenchMetrics）、`lowcode/{LowcodeStudio.tsx, registry.tsx, schema.ts}`、`sandbox/{SandboxPage.tsx, MockApiPanel, PermissionPreview, PreviewShell, …}`。
- 外链组件：`@/components/ui`（A 套）；全局 CSS 在 `app-admin/src/index.css`：`.admin-content-scope`、`.mtc-admin-data-desk`、`.mtc-admin-students-desk`（引用 `--mtc-*`）。
- 前端模拟页：`app-admin/src/admin/sandbox/SandboxPage.tsx`（`data-testid="sandbox-page"`）：页头（FlaskConical 图标 + 「测试沙箱」+ Badge「模拟环境」+「仅超级管理员」）→ 提示条 → 2×2 网格（SidebarEditor + PreviewShell；PermissionPreview + MockApiPanel）→ `<LowcodeStudio />`；状态存 localStorage `admin-sandbox-state-v1`。

## 4. 技术栈（app-admin）

React 19 · Vite 7 · Tailwind 3 · Radix · lucide-react · react-router 7 · sonner · cmdk · gsap · recharts · katex · CVA。`app-frontend` 依赖与 app-admin 几乎一致。

## 5. 问题清单（为什么不能继续各写各的）

1. **无唯一真名**：`PageHeader` / `MtcPageHeader` / `page-head.css` 并存，改错一份不报错，视觉悄悄分叉。
2. **token 双轨**：`--mtc-*` 与 `--app-*` 不互通；shadcn 的 HSL 变量又是第三套，`.admin-content-scope` 里还被固定成 light 值。
3. **设计系统不落地**：`app-style/` 质量最高（有主题、有 showcase、有对比度脚本）却没有一个产品 app 用它。
4. **样式不进契约**：组件 API 混着 Tailwind 类名、CSS Module、tone class 三种方式，无法做 lint 约束。
5. **无文档**：A/B/C 三套都没有文档；用法靠翻源码；`app-docs` 是静态生成器，放不了交互 demo。
6. **页面即组件**：页面级结构（页头+筛选+表+批量条）没有 pattern 抽象，每页拼一遍。
7. **命名不可说**：用户指着界面说「这个头」「这个条」，无法映射到代码。

## 6. 盘点结论 → 去向

| 资产 | 处置 | 落点 |
|---|---|---|
| A `components/ui`（18） | 拆成 L1 原语，去掉 Tailwind 类 API，改 CSS var | `packages/ui` |
| B `mtc-design-system`（29） | 去重后拆：通用→`ui`，页面区→`patterns`，Mtc 前缀废弃 | `ui` / `patterns` |
| C `design-system`（12） | 全部进 `patterns`（PageHeader/FilterBar/EmptyState/StatCard/Kpi…） | `patterns` |
| D `app-style` | 主题与 token 源迁为 `tokens/themes/{lumen,caliber}.css`；CSS primitives 参考实现；showcase 作文档 demo 样板 | `tokens` / `apps/docs` |
| `app-docs` | 保留做文字文档；组件站另建 | 不动 |

> 详细映射与批次见 `08-migration-mtc.md`。
