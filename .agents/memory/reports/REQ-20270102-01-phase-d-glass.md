# 需求确认卡 · REQ-20270102-01 v2（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 01:45（对 v1 两问回复「继续」，按推荐选项定）｜ 状态：**CONFIRMED**
> 前置：REQ-20270101-02 v2 已 CONFIRMED 且上线完成

## 0 · 背景

Phase A/B/C 已完成并上线（master `bd5f0d8`、gh-pages `2fa18cc`，61/61 beta，线上 69 路由 0 failed）。Phase C 确认卡里显式未做的两项：低端机/长列表压测、玻璃清单清点。

## 1 · 目标一句话

把液态玻璃从「能跑」推到「有数据、有边界、有清单」：给出低端机与长列表下的降级/性能实测，并把 61 个组件的 glass 覆盖状态收口成一张可核对的清点表。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 压测工况与报告（写入 `docs/HANDOFF.md` 或 `docs/design/12-liquid-glass.md` 附录） | 至少覆盖：低端机模拟（`deviceMemory=4`、`hardwareConcurrency=2`、DPR=3）、长列表（200 项滚动）、同屏多玻璃面；给出 canvas 数、帧时间 p50/p95、是否出现 `webglcontextlost`、降级模式（webgl/css）结果 |
| 2 | 玻璃清单清点表 | 61 组件逐条：是否 `material="glass"`、梯队（tier1 / tier2 / 独立新组件 / 不纳入）、降级模式、demo 页存在性；与 `registry/components.json` + `ia.json` 对齐，0 漏项 |
| 3 | 超红线问题的修复（若有） | 仅允许阈值/token 级修复（如 `GLASS_LIMITS` 数值、drop 条件），不许新增组件、不改公开 API；修复后重跑门槛 |
| 4 | 文档同步 | `registry/components.json`（如需）、`PROJECT_PLAN.md`、`docs/HANDOFF.md` |

门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 error · `pnpm build` 过 · `pnpm check:docs` 本地 0 failed（有代码改动再上线复验）。

## 3 · 范围

**做**：§2 全部。

**不做**：新组件；DateReel、`sweepPage`、Badge 折射、Accordion 深嵌套玻璃；mtc 改动；不引 `@ui-sdk/*` / tailwind；不改 core 导出接口；不做视觉重设计。

## 4 · 约束 / 禁区

- 依赖方向、零硬编码、token 契约四条不变。
- 压测数据必须来自可复现脚本/探针（跑完按惯例删除临时探针文件，只留结果数字与复现命令）。
- 默认不在低端模拟下放宽无障碍与对比度要求。

## 5 · 关键歧义与决议（已拍板）

| # | 歧义 | 决议 |
|---|---|---|
| 1 | 压测设备口径 | **A · CDP 模拟低端设备特征**（`deviceMemory` / `hardwareConcurrency` / DPR + CPU 4× 节流），口径写进报告 |
| 2 | 上线口径 | **A · 只有代码修复才 `pnpm deploy:pages` 并线上复验；纯文档只 commit/push 不 deploy** |

## 6 · 默认假设

- 长列表用 200 项作为基准；低端机以 CDP 覆盖 `deviceMemory / hardwareConcurrency / DPR` + CPU 4× 节流。
- 若清单清点发现漏项（如某组件缺 demo），只记录不补做，补做另开卡。

## 7 · 建议下一步

CONFIRMED 后大lead 开工：先清点（便宜）→ 压测（要脚本）→ 有问题修阈值 → 同步文档 → 按决议决定是否 deploy。

## 8 · 风险 / 回滚

- 风险：CDP 模拟不等于真机，报告结论要标注口径；压测脚本可能引入噪声，必须删除临时脚本。
- 回滚：纯文档/阈值改动，可按 commit revert。

## 9 · 拍板记录

- 2027-01-02 01:45 · nb master 对 v1 两问回复「继续」→ 按推荐选项 CONFIRMED：①CDP 模拟低端机口径；②有代码修复才 deploy、纯文档只 commit/push。
- 状态：**CONFIRMED**，可开工。
