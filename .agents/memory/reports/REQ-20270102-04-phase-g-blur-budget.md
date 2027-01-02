# 需求确认卡 · REQ-20270102-04 v1（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 12:06（「全开」）
> 前置：REQ-20270102-02（Phase E）完成，修正后 headless long 仅 3.4 fps

## 0 · 背景

Phase E §13.6 缺陷登记第 2 条：弱端长列表下 400 个玻璃面全上 `backdrop-filter` 会崩（headless 修正后 3.4 fps / p50 347ms / 掉帧 85.7%）。现在是「有数字、没策略」——降级只按 WebGL 能力与 `deviceMemory<4` 一刀切，没有对「玻璃面数量」本身做预算。

## 1 · 目标一句话

给 CSS 玻璃加一个**表面数量预算**：弱端/长列表下超出预算的玻璃面自动降为低价的 tint 半透明（无 backdrop-filter），可视区域内的玻璃保住质感，指标回到可用区间。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 预算策略实现（`packages/core` glass 层 + `GLASS_LIMITS` 新增阈值；tokens 如需新键走 semantic + themeContract + check-tokens 断言） | 超出预算的表面 computed `backdrop-filter` = `none` 且视觉退化为 tint 半透明；可视区内预算内表面保留 blur；组件侧**零改动**（组件不感知预算） |
| 2 | 指标（lowend 模拟档 + 真 GPU 对照，同 Phase E 口径） | **lowend long（400 面）：p95 ≤ 33.4ms 且掉帧率 ≤ 10%**（基线 3.4 fps / 掉帧 85.7%）；**真 GPU 无回归**：gpu-css long p95 ≤ 14.0ms、multi 掉帧率 ≤ 1%；`#/verify` 38 玻璃面 canvas 仍 ≤ 2 |
| 3 | 行为回归 | reduced-transparency / reduced-motion / forced-colors 三条既有规则不变；`high-contrast` 与对比度≥4.5 不受影响 |
| 4 | 文档 | `docs/design/12-liquid-glass.md` 新增 §15 附录 E（策略、阈值、实测前后对比、边界）；HANDOFF §1.12 + 坑续号；`PROJECT_PLAN.md`；`registry/components.json` 版本号按惯例 |

门槛：`pnpm check` 四项 OK · typecheck 0 · build · `check:docs` 本地 69 路由 0 failed；**有产品代码改动 → 走 Phase C 口径 `pnpm deploy:pages` 并线上复验 ≥69 路由 0 failed**。

## 3 · 范围

**做**：§2 全部。策略只动玻璃 CSS 降级层（glass-material / glass.css / `GLASS_LIMITS` / 必要时 `--uh-glass-*`）。

**不做**：新组件；改 WebGL 预算（同屏 canvas 仍 ≤2）；改公开组件 API / props 名；视觉重设计；mtc；`@ui-sdk/*` / tailwind；真机。

## 4 · 约束 / 禁区

- 噪声预算：预算判断要用「渲染期才定」的方式（IntersectionObserver / 可见性），**不要在 React render 里数 DOM 数量**；不许引入新的全局监听风暴。
- 退化必须**确定性**：同一滚动位置两次测得的 blur 表面集合要一致（不许抖动闪烁）。
- 不许靠「全站关掉 blur」交差：可视区内的玻璃面得保住。
- 阈值必须可被 token/常量收口，不能散落魔法数字。

## 5 · 关键歧义（默认）

| # | 歧义 | 决议（默认） |
|---|---|---|
| 1 | 预算作用域 | 视口内可见的玻璃面计数；滚出视口即松绑（不累计） |
| 2 | 预算数值 | 起步 = 真机/真 GPU 下 `12`（可换，写进 `GLASS_LIMITS`），按 bench 数据回调 |
| 3 | 弱端档怎么判定 | 沿用既有能力检测（`deviceMemory<4` 等）+ 预算超限；不新增指纹 |

## 6 · 默认假设

- 预算 = 同一时刻「允许 `backdrop-filter` 生效」的表面数上限；超出者走 CSS 类 `.uh-glass--flat`（命名由大lead 定，只在 core 层）。
- 指标接受区间沿用 Phase E 口径（>33.4ms 记掉帧），便于前后对比。

## 7 · 建议下一步

先实现阈值 + 类切换 → 跑 bench（lowend + 真 GPU）→ 调阈值到验收线 → 文档 → 门槛 → deploy。

## 8 · 风险 / 回滚

- 风险：观察者开销可能吃掉收益；过渡期滚动时 blur 开关切换可能闪。若 benchmark 不达标，允许把预算调低并记录数据，但不许改成「无玻璃」。
- 回滚：单 commit revert + 重新 deploy 上一版；阈值可单独回退（`GLASS_LIMITS` 一处）。

## 9 · 拍板记录

- 2027-01-02 12:06 · nb master 「全开」→ CONFIRMED。
- 2027-01-02 13:17 · 需求确认席复核发现偏差：卡里「不许靠全站关掉 blur 交差：可视区内的玻璃面得保住」原本只对强机约束；大lead 把 `cssBlurBudgetWeak` 定成 0，弱端（no-webgl2 / low-device-memory / low-hardware-concurrency / save-data / webglcontextlost）一个模糊面都不留。已回问 nb master 二选一。
- 2027-01-02 16:48 · nb master 追认通过：弱端预算按 0 收（`cssBlurBudgetWeak = 0`），并要求补数据质量（见 REQ-20270102-06）。


