# 00 · 立项：ui-hub 跨项目前端总站

> 状态：Phase 1 草案（2027-01-01）。唯一正文。不改写 `AGENTS.md` 里的硬约定。

## 1. 问题

1. **每个页面现场造轮子**：项目在写页面时才决定组件长什么样，同样的「页头 / 空状态 / 筛选条」在 mtc 有四套写法（见 `01-inventory.md`）。
2. **同一部位三个名字**：设计 / 开发 / 对话里说「页头」，指的是 `PageHeader`、`MtcPageHeader`、`page-head.css` 三份之一，无法定位。
3. **风格无法隔离**：mtc 的 `app-style/`（B1 CALIBER / B2 LUMEN）与 `components/ui`（shadcn）不是一套 token，改一处不影响另一处。
4. **没有单一真相源**：组件 API 没有文档，用法不可查，重复实现持续分叉。
5. **项目无法差异化**：想让每个项目有不同风格，只能 fork 组件——这与复用相冲突。

## 2. 目标

- 一套**跨项目**的前端资产中枢：`tokens → core → ui → patterns → pages`。
- 组件规则**先规定好**，页面只组合，不再现场造。
- 项目差异 = **主题文件覆盖 token**，组件代码不动。
- **文档站即总站**：目录 + 可交互 demo + API 表 + 注册表可视化；不看代码就知道组件叫什么、长什么样、用在哪。
- 一套**UI 命名语言**（`区域.组件.变体`），能指着页面说部位，改得准。
- mtc 作为**试点**，先设计 → 再统一替换。

## 3. 非目标

- 不做业务组件（业务逻辑、数据请求、路由 → 归项目）。
- 不强制所有项目同一视觉风格。
- 不做跨框架（Phase 1 只 React 19 + TS；Vue 等不做）。
- 不接管 mtc 的页面路由和 e2e 编排。

## 4. 成功标准（可验收）

| 指标 | 现状 | 目标 |
|---|---|---|
| mtc 四套设计资产（`components/ui` / `mtc-design-system` / `design-system` / `app-style`） | 4 套并存 | 0 套，全部 `@ui-hub/*` |
| 重复组件（页头 / 空状态 / 筛选条 / 表格壳 / 状态徽章 / 统计卡） | 2–3 份/项 | 1 份/项 |
| 组件公共 API 暴露 Tailwind 类名 | 有（shadcn） | 0（只 CSS var + props） |
| 组件样式硬编码色值 / 像素（lint 统计） | 未计量 | 0 |
| `registry/components.json` 覆盖且文档站有 demo + API 的组件 | 0 | 100% |
| 查一个组件的中文名/所属层 | 靠记忆 | ≤ 1 次搜索 |
| mtc app-admin 关键页 e2e smoke（workbench / sandbox / students / monitor…） | 基线绿 | 绿（不回归） |

## 5. 范围与阶段

| 阶段 | 内容 | 产出 |
|---|---|---|
| P1 设计 | 本包（00–09 + 3 个 JSON） | 设计定稿，等 nb master 拍板 |
| P2 建库 | `@ui-hub/tokens` → `@ui-hub/core` → `@ui-hub/ui` → `@ui-hub/patterns` → `apps/docs` 可跑 | 组件库 v0.1 + 文档站 |
| P3 试点 | mtc app-admin：先 `sandbox` + workbench 两页群 | 迁完一批，视觉/回归对照 |
| P4 删旧 | mtc 四套下线，记 deprecation 映射 | 旧代码归零 |
| P5 推广 | ldr / music-study / 新项目模板 | 各项目 `theme-<proj>.css` |

## 6. 试点为什么选 mtc

- 做了很久，四套资产并存 + 27 个 tsx，问题最典型。
- 有 `SandboxPage`（前端模拟页）与 lowcode 工作台，可做真实迁移切片。
- app-admin 使用面集中，够大但不至于失控。

## 7. 硬约束（承接 `AGENTS.md`，本文件只列不重复）

- 分层只能向下：`pages → patterns → ui → core → tokens`。
- 样式只允许 token 变量；主题 = token 覆盖。
- 注册表先于实现：registry → 实现 → demo。
- 不读/写 secrets；不自动 commit/push/部署。

## 8. 待 nb master 拍板（Phase 1 后复核）

1. 组件实现基座：自研 + Radix 原语（推荐，与 `components/ui` 相近） vs 继续以 shadcn 代码为底。
2. 文档站：新写可跑 demo 的 Vite 站（推荐） vs 沿用 `app-docs` 零依赖静态站。
3. 默认主题：`lumen`（推荐） vs `caliber` vs 新建 `neutral`。
4. 包管理 / monorepo 工具：pnpm workspaces（推荐） vs npm workspaces。
