# 需求确认卡 · REQ-20270101-02 v2（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master（经大lead 转述：**1B + 2A**）｜ 状态：**CONFIRMED** ｜ 版本：v2（替代 v1 DRAFT）

## 0 · Owner 原话摘要

「2 再 1」：先 Phase C（修 brand 对比度 + 第二梯队组件），Phase C 做完再 `pnpm deploy:pages` 一次上 Phase B + C；
Phase C 两处决议：**1B**（玻璃专用 brand token，不改 lumen/console 主题 `brand` 原值）＋ **2A**（第二梯队 6 个全做）。

## 1 · 目标一句话

玻璃表面 brand 文本对比度达标（≥4.5:1）且**不碰全站 brand**；第二梯队 6 个组件接上 `material="glass"`；收尾一次上线 Phase B + C。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 新 token `glass.brand` → `--uh-glass-brand`（semantic 第 9 个 glass 键） | 进 semantic + `themeContract`；primitive 不加；六主题逐主题给出可读值，lumen / console 在玻璃表层对比度 ≥4.5:1；非玻璃组件不受影响 |
| 2 | 玻璃表层 brand 用色落地 | 玻璃表面的 brand 文本/图标/状态改用 `--uh-glass-brand`：按钮 brand tone 文字/图标、Tabs active 文本与指示块、`GlassSlideToConfirm` 确认态、brand 进度/填充条、`GlassTabBar` 选中态；非玻璃组件仍用 `--uh-brand` 不动 |
| 3 | 第二梯队 6 个 `material="glass"` 变体 | Checkbox / Select / Search / Toast / DropdownMenu / ButtonGroup；Checkbox/Select/Search/Toast/ButtonGroup 为现有组件加变体；**DropdownMenu 因仓库无现成组件，新增 `DropdownMenu` 并注册**（role=menu 键盘语义）；全部先注册 `materialContract.glass` → 实现 → demo |
| 4 | 性能与降级不回退 | 同屏折射层 ≤2、单层 ≤480×480 且 ≤视口 25%、DPR ≤1.5；无 webgl2 / reduced-motion → CSS 回退 0 canvas；0 运行异常 |
| 5 | 文档同步 | `registry/components.json`、`ia.json`、`PROJECT_PLAN.md`、`docs/HANDOFF.md`（关闭坑 20） |
| 6 | 上线（收尾） | `pnpm deploy:pages`；线上 `check:docs` ≥68 路由、0 failed；回执 gh-pages 提交号 |

门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 过 · `pnpm check:docs` 本地 + 线上 0 failed。

## 3 · 范围

**做**：§2 全部；对比度修复走新 token（1B）；第二梯队 6 个（2A）。

**不做（非目标）**：DateReel 日期滚轮；整页 `sweepPage`；Accordion 深嵌套玻璃；Badge 折射；除 DropdownMenu 外不新增独立组件；不改 lumen / console 等主题的 `brand` 原值；不动 mtc；不引 `@ui-sdk/*` / tailwind；不改 Phase A/B core 接口（要改先回确认席）。

## 4 · 约束 / 禁区

- 依赖只能向下 `patterns → ui → core → tokens`；组件 CSS 零硬编码色值/像素。
- 玻璃表层 brand 用色只能通过 `--uh-glass-brand`，**禁止在组件里按主题写条件分支**；非玻璃组件一律继续用 `--uh-brand`。
- 新 token 的取值必须从主题覆盖里给（只改明度方向，不换色相），由 `scripts/check-tokens.mjs` 增断言锁定：六主题 × 玻璃表层合成背景（`bg.canvas` + `glass.tint`）下 `glass.brand` ≥ 4.5:1。
- 部署后必须线上复验路由；部署失败保留上一版 gh-pages 可回退。

## 5 · 关键歧义与决议

| # | 歧义 | 决议 |
|---|---|---|
| 1 | brand 对比度修法 | **1B**：新增 `glass.brand` / `--uh-glass-brand`（semantic 第 9 键，themeContract 收录，primitive 不加），仅玻璃表面用；lumen/console 原 `brand` 不动 |
| 2 | 第二梯队做几个 | **2A**：6 个全做（Checkbox / Select / Search / Toast / DropdownMenu / ButtonGroup） |
| 3 | DropdownMenu 无现成组件 | **新增 `DropdownMenu` 组件并注册**（含 `material="glass"` 变体）；其余 5 个为现有组件加变体 |

## 6 · 默认假设

- `glass.brand` 初值：default 及其余主题取与现 `brand` 同色相、仅调明度至达标；lumen 需要更深的绿，console 需要更亮的绿（以实测 ≥4.5 为准），值写进 `tokens.json` 的 `semantic.glass.brand` + 主题 `overrides`。
- Search 走现有 Input 体系承载（不新建 Search 组件条目）。
- 部署命令沿用现有 `pnpm deploy:pages`，不引入新脚本；部署时机 = Phase C 全部绿后。

## 7 · 建议下一步

大lead 立即开工：① `tokens.json` 加 `glass.brand` + 主题覆盖 + check 断言 → ② 组件里把玻璃表层 brand 用色切到 `--uh-glass-brand` → ③ 第二梯队 6 个（先 DropdownMenu 注册）→ ④ 跑门槛 → ⑤ `pnpm deploy:pages` + 线上复验 → 回报 commit hash / 对比度实测 / 路由数。

## 8 · 风险 / 回滚

- 风险：玻璃表层合成背景按主题不同，`glass.brand` 需逐主题实测；`DropdownMenu` 新增涉及 registry/ia/demo 三处同步。
- 回滚：Phase C 独立 commit 可整笔 revert；部署失败回退上一版 gh-pages（Phase A）。

## 9 · 拍板记录

- Owner：nb master ｜ 时间：2027-01-02 00:08 ｜ 方式：经大lead 转述「1B + 2A」
- 状态：**CONFIRMED v2**；超出本卡范围须回确认席出新版本。
