# 需求确认卡 · REQ-20270101-01 v2（CONFIRMED）

> 需求确认席（小魚）→ 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master（经大lead 转述回复「可以」）｜ 状态：CONFIRMED ｜ 版本：v2（定稿，v1 两个待议点已定）

## 0 · Owner 原话摘要

「就按顺序来吧」（Phase A 提交 → NOTICE/LICENSE → core）→ Phase A 已完成 `fe8385b` / `0617e40`；
对 Phase B 确认卡「独立新组件 2 还是 3 个 / Phase B 后是否默认不部署」回复「可以」。

## 1 · 目标一句话

给现有 57 组件里第一梯队的 8 个加 `material="glass"` 变体，并新增 3 个独立玻璃组件，接上 Phase A 的 `packages/core` 能力，让玻璃材质可用、可降级、可验收。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 第一梯队 8 个 glass 变体：Button / Slider / Tabs / Switch / Menu·Popover / Card / Dialog / Input | 每个有 demo、进 registry、`pnpm check` + `check:docs` 过 |
| 2 | 独立新组件 3 个：`GlassTabBar` / `GlassSlideToConfirm` / `GlassActionButton` | 先注册 registry → 实现 → demo；键盘可用 |
| 3 | 性能守卫落地 | 同屏折射层 ≤2；单层 ≤480×480 且 ≤视口 25%；DPR ≤1.5；无 webgl2 / reduced-motion / deviceMemory<4 / saveData 走 CSS 回退无报错 |
| 4 | 无障碍 | `:focus-visible` 独立焦点环；状态不只靠动效（aria + 静态视觉差）；reduced-transparency / forced-colors 生效 |
| 5 | 文档与同步 | `registry/components.json`、`PROJECT_PLAN.md`、`docs/HANDOFF.md` 更新；组件页写 token 映射与降级说明 |

命令门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 过 · `pnpm check:docs` 0 failed。

## 3 · 范围

**做**：上面 §2 全部；组件样式只用 `--uh-*` token；机制层按上游思路自写（MIT 允许），行为层重写。

**不做（非目标）**：DateReel 日期滚轮、整页波带 `sweepPage`、Accordion 深嵌套玻璃、Badge 折射；第二阶段其余组件（Checkbox / Select / Search / Toast / DropdownMenu / ButtonGroup）；不动 mtc 代码；不引入 `@ui-sdk/*` 或 tailwind；**Phase B 完成后不自动 deploy/push gh-pages**，等 nb master 点名。

## 4 · 约束 / 禁区

- 依赖只能向下：`patterns → ui → core → tokens`；组件 CSS 零硬编码色值/像素。
- 不绕过 `NOTICE` / `third_party/liquid-glass/LICENSE` 署名；复制上游文件保留原 copyright 行。
- commit 前必跑四项 check；commit/push 属已授权范围（与 Phase A 同口径），**部署不在此次授权内**。

## 5 · 关键歧义与决议（v1 → v2 定稿）

| 歧义 | 选项 | 决议 |
|---|---|---|
| 独立新组件做几个 | 2 个（TabBar+SlideToConfirm）｜3 个（+ActionButton） | **3 个都做**（按 `12-liquid-glass.md` §5「最多 3 个」推荐口径） |
| Phase B 后是否部署 | 自动 deploy ｜ 默认不部署 | **默认不部署**，等 nb master 点名 |

## 6 · 默认假设

- 先做完第一梯队 8 个再补第二梯队；新组件按 registry → 实现 → demo 顺序。
- 若某个组件接 glass 后命中性能红线，可只做 CSS frosted 降级变体并在 demo 标注。

## 7 · 建议下一步

大lead 立即开工 Phase B；每完成一个梯队跑一次 `pnpm check` + `check:docs` 并回报；收尾回报 commit hash 与实测数字（折射层数、降级路径、对比度）。

## 8 · 风险 / 回滚

- 风险：玻璃通透导致文字对比度跌破 4.5:1；WebGL 上下文泄漏；为某主题好看写死值。→ 用 §4 的 check 与降级路径兜。
- 回滚：Phase B 独立 commit，可按 commit 粒度 revert（不牵动 Phase A 两个提交）。

## 9 · 拍板记录

- Owner：nb master ｜ 时间：2027-01-01 22:47 ｜ 方式：回复「可以」（经大lead 转述）
- 定稿：CONFIRMED（v2）；超出本卡范围须回确认席出新版本。
