# AGENTS.md — ui-hub（前端总站）

<!-- project-planning-line:begin -->
> **先读规划线**：[PROJECT_PLAN.md](PROJECT_PLAN.md) — 已实现 / 进行中 / 下一步 / 真相源索引。
> **项目组与席位**：[TEAM.md](TEAM.md)。全局规则唯一来源：`~/.agents/AGENTS.md`。
<!-- project-planning-line:end -->

## 这是什么

跨项目**前端资产中枢**：设计令牌（tokens）→ 主题（themes）→ 组件库（ui）→ 页面模式（patterns）→ 文档总站（apps/docs）。
所有项目的前端组件以本仓为唯一真相源；项目里不再自建 `components/ui`。

## 硬约定

- 不读/写/打印 secrets、token、Cookie、API key。不自动 commit / push / 部署。
- 分层依赖只能向下：`pages → patterns → ui → core → tokens`，禁止反向依赖。
- 样式只允许引用 token 变量；禁止硬编码色值 / 像素（lint 卡口）。
- 项目差异用**主题文件覆盖 token** 表达，不改组件代码。
- 新增/修改组件必须先过 `registry/` 注册表，再写实现，再写 demo。
- 文档落 `docs/design/`；站点在 `apps/docs/`；库在 `packages/*`。
- 试点项目：mtc（`C:\coding\AAA_Project\math-teacher-clean`）。Phase 1 只设计，不动 mtc 一行代码。

## 入口

- `docs/design/` — 立项与设计文档（唯一正文）。
- `registry/components.json` — 组件注册表（id / 中文名 / 层 / 变体 / 状态）。
- `packages/tokens/tokens.json` — 令牌唯一源。
