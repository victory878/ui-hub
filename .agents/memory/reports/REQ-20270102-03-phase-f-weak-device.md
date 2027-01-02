# 需求确认卡 · REQ-20270102-03 v1（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 12:06（对三张观察项回「全开」）
> 前置：REQ-20270102-02（Phase E）完成，master `2ec6278` / `dd5c5fd` / `f759cae`

## 0 · 背景

Phase E §13.6 缺陷登记第 1 条：真手机 / 独立低端机**没测过**，Phase E 的数字来自本机 Chrome headful（Intel UHD 核显）与 SwiftShader 的 headless，外推不到弱端真机。

> **环境事实（已核）**：本机无 `adb`、无 Android SDK platform-tools、无可枚举真手机。所以本卡默认走「弱端模拟档 + 公开限制声明」，不伪造真机数据。

## 1 · 目标一句话

在不假装有真机的前提下，把「弱端设备」这条线摸清：给出一套可复现的弱端模拟档位实测数据 + 一份明确的「已测 / 未测」边界声明。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 弱端模拟档实测（CDP 模拟，沿用 Phase E 修正后的探针） | 至少 3 档：`mem1`（deviceMemory=1 / hw=2 / DPR=2 / CPU 6×）、`mem2`（2 / 2 / 2 / 4×）、`mem4`（4 / 2 / 2 / 4×）；每档 long（400 面）与 multi（19 面）各一次：fps · p50 · p95 · max · 掉帧率 · 实际降级模式（webgl / css）· canvas 数 |
| 2 | 真 GPU 对照 | 同一档位在 Phase E 真 GPU 实例（headful，Intel UHD）跑一遍做对照，口径标清 |
| 3 | 「已测 / 未测」边界声明 | 写进 `docs/design/12-liquid-glass.md` §14 附录 D（含：哪些设备类完全没测、为什么、结论不能外推到什么）；`docs/HANDOFF.md` §1.11 + 坑续号、`PROJECT_PLAN.md` 更新日志 |
| 4 | 待机留白 | 若后续接入真机：写清「怎么接」（USB 调试 + `chrome://inspect` / CDP over adb tunnel 的命令行模板）但不执行 |

门槛：`pnpm check` 四项 OK · typecheck 0 · build · `check:docs` 69 路由 0 failed。

## 3 · 范围

**做**：§2 全部。只扩 `scripts/perf-glass.mjs` 的档位参数，不新增散脚本。

**不做**：新组件；改 core / tokens；mtc；安装 adb 或要求 nb master 提供设备（如 nb master 主动给真机另说）；deploy（纯测量无产品代码改动则按口径不 deploy）。

## 4 · 约束 / 禁区

- 模拟档位必须在报告里明写「CDP 模拟 ≠ 真机」，不得把 mem1 档写成「低端手机实测」。
- 同口径：长列表 200 项 / 同屏 19 面 / 掉帧定义（>33.4ms）与 Phase D/E 一致，便于并排。
- 不碰用户正在用的 Edge 窗口；不装系统组件。

## 5 · 关键歧义（已按默认定）

| # | 歧义 | 决议 |
|---|---|---|
| 1 | 真机从哪来 | 本环境无，走模拟档 + 边界声明；真机接入留模板 |
| 2 | 档位数量 | 3 档（mem1/mem2/mem4） |

## 6 · 默认假设

- 弱端模拟档在 headless（SwiftShader）与真 GPU 都跑；SwiftShader 的绝对帧率不作结论，只作横向比较。
- 档位命名沿用 `mem1/mem2/mem4`，写进脚本 `--tier` 之类参数里。

## 7 · 建议下一步

先跑 H（最便宜、全机现成）→ 本卡 → G（要改代码）。

## 8 · 风险 / 回滚

- 风险：SwiftShader 下帧率极低（Phase E 修正后 long 3.4 fps），ymmv，只做相对比较。
- 回滚：纯脚本/文档，按 commit revert。

## 9 · 拍板记录

- 2027-01-02 12:06 · nb master 「全开」→ CONFIRMED。
