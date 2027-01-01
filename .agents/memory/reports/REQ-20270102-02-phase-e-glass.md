# 需求确认卡 · REQ-20270102-02 v1（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 02:06（对「停 / 开 Phase E」回「整」）
> 前置：REQ-20270102-01 v2 已 CONFIRMED 完成（master `6d58bea` / `a090f2b`，未 deploy）

## 0 · 背景

Phase D 把 headless 下的压测做完了，留下两条明确未验的口子：①headless 测不到 CSS `backdrop-filter` 的光栅成本；②`restoreContext()` 在 headless（SwiftShader / detached 画布）不恢复，作为「已知限制」记着没修。本卡补上这两条。

## 1 · 目标一句话

在**真实 GPU** 的非 headless 浏览器里，把 CSS 降级路径的性能与 `webglcontextlost → restoreContext()` 的恢复行为从「推测/已知限制」变成「有数字、有结论」。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 真机（非 headless）CSS 降级压测数据 | 200 项长列表 + 同屏 19 面两工况：降级模式（`webgl` / `css`）· 帧时间 p50/p95/max · 掉帧率 · 是否出现长时间光栅卡顿；与 Phase D 的 headless 基线并排成表（标清口径差异） |
| 2 | `restoreContext()` 复验结论 | 在真 GPU 下 `WEBGL_lose_context.loseContext()` → `restoreContext()` 后：canvas 是否重建、是否存在 `webglcontextrestored` 重挂载、玻璃面是否回到 webgl；结论 + 复现步骤 |
| 3 | 结论段 | 写进 `docs/design/12-liquid-glass.md` 附录 C（+ `docs/HANDOFF.md` §1.10 / 坑 29+ / `PROJECT_PLAN.md` 更新） |
| 4 | 缺陷登记 | 若复验暴露缺陷（如 restore 后不恢复）→ 只登记「修复建议 + 另开卡」，**不在本卡内改 core**；仅当纯阈值/token 级（`GLASS_LIMITS` 数值、降级条件）才允许直接修 |

门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 过 · `pnpm check:docs` 69 路由 0 failed。

## 3 · 范围

**做**：§2 全部。压测走**非 headless 浏览器 + 本机真实 GPU**（本机有 GTX 1660 Ti / Intel UHD；Edge 用户态浏览器不能动，自己新起带 `--remote-debugging-port` 的 Chrome/Edge 实例，用完关闭自己开的实例）。

**不做**：新组件；`restore` 的 core 实现（只登记）；真手机 / 独立低端机（不可得，见 §4）；mtc；不引 `@ui-sdk/*` / tailwind；视觉重设计；deploy（除非 §2 #4 触发了阈值级代码修，才按上卡口径 deploy 并线上复验）。

## 4 · 约束 / 禁区

- 不碰用户正在用的 Edge 窗口（PID 18092，profile Default）；只用自己的实例、自己的 `--user-data-dir`。
- 压测脚本可留在 `scripts/perf-glass.mjs` 里扩参数，不新建一堆散脚本；临时探针用完删。
- 结论必须标口径：本机 GPU ≠ 弱端真机；headless 数字 ≠ 非 headless 数字。
- 不改公开 API / core 导出接口 / 依赖方向 / 无障碍与对比度下限。

## 5 · 关键歧义（已按默认假设定，写卡时已回问 nb master，回「整」即确认）

| # | 歧义 | 决议（默认） |
|---|---|---|
| 1 | 「真机」口径 | 本机非 headless Chrome/Edge + 真实 GPU；真手机/独立低端机不可得，报告标注为限制 |
| 2 | `restore` 修不修 | 只复验 + 登记；core 改法另开卡（阈值级才在本卡内修） |
| 3 | deploy | 同 Phase D 口径：无代码修改不 deploy |

## 6 · 默认假设

- 非 headless 实例用 `--remote-debugging-port=<PORT>` + CDP 驱动，`--user-data-dir=<temp>` 隔离，跑完关自己实例并清临时 profile。
- `--disable-gpu` 一律不许加（那会把 GPU 悄悄换成 SwiftShader，等于白测）。
- 长列表 200 项、同屏 19 面与 Phase D 保持同口径，否则数据不可比。

## 7 · 建议下一步

CONFIRMED 后大lead 开工：真 GPU 实例压测 → restore 复验 → 写附录 C / HANDOFF / PROJECT_PLAN → 门槛 → 回报数字与结论。

## 8 · 风险 / 回滚

- 风险：本机 GPU 性能远好于低端真机，结论不能外推；`--headless` 与真 GPU 的帧率不可直接对比。
- 回滚：纯文档/脚本改动，按 commit revert；不触发 deploy。

## 9 · 拍板记录

- 2027-01-02 02:06 · nb master 回复「整」→ **CONFIRMED**。
