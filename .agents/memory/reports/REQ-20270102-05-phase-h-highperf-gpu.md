# 需求确认卡 · REQ-20270102-05 v1（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 12:06（「全开」）
> 前置：REQ-20270102-02（Phase E）完成

## 0 · 背景

Phase E 发现：这台机器是混显（GTX 1660 Ti + Intel UHD），Chrome headful 默认选了 **Intel UHD**，走的是 ANGLE/D3D11。没验证过 `--force_high_performance_gpu` 强制独显后的数字，所以不知道「默认选核显」本身是不是个性能问题，也不知道 Phase E 的数据能不能代表独显上限。

## 1 · 目标一句话

补一张独显对照：同一工况下 `默认选卡` vs `--force_high_performance_gpu` 的帧时间/掉帧数据并排，给出「默认选核显要不要当问题处理」的结论。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | 两组实测（同工况、同口径、两轮） | A 组默认（Intel UHD，已有 Phase E 数据可复用）· B 组 `--force_high_performance_gpu`（应报 NVIDIA GTX 1660 Ti）：各跑 gpu-css long（400 面）/ gpu-css multi（19 面）/ gpu-webgl multi，报 GPU 实际名（`chrome://gpu` 或 `UNMASKED_RENDERER_WEBGL`）· fps · p50 · p95 · max · 掉帧率 |
| 2 | 并排对照表 + 结论 | 写进 `docs/design/12-liquid-glass.md` §16 附录 F：A/B 差值、是否达到「默认选核显是问题」的判据（若 B 组 p95 ≤ A 组 50% 或掉帧率 ≥2× 差异，记为待处理观察项，另开卡）；否则结论就是「默认选卡对 CSS 玻璃无实质影响」 |
| 3 | 文档同步 | `docs/HANDOFF.md` §1.13 + 坑续号、`PROJECT_PLAN.md` 更新日志 |
| 4 | 探针补参数 | `scripts/perf-glass.mjs` 的 `--gpu` 支持透传附加 Chrome flag（如 `--force_high_performance_gpu`），默认不变；不许写死 |

门槛：`pnpm check` 四项 OK · typecheck 0 · build · `check:docs` 69 路由 0 failed。

## 3 · 范围

**做**：§2 全部。

**不做**：改产品代码 / core / tokens（本卡纯测量）；改用户的显卡驱动/全局 NVIDIA 控制面板设置；deploy（无产品代码改动，按口径不 deploy）；真手机。

## 4 · 约束 / 禁区

- 只自己起带 `--remote-debugging-port` + 独立 `--user-data-dir` 的 Chrome，跑完关自己的实例、清 profile；**不碰用户正在用的 Edge（PID 18092）**；**不许加 `--disable-gpu`**。
- 报告里必须写清 **B 组到底有没有真的换成独显**（如果 `--force_high_performance_gpu` 在这台机器上没生效，结论写「flag 不生效」而不是编数字）。
- 两组必须同窗口尺寸、同 DPR、同工况、同轮数，否则不可比。
- 若系统层面需要改显卡设置才能生效 → 不做，登记为限制。

## 5 · 关键歧义（默认）

| # | 歧义 | 决议（默认） |
|---|---|---|
| 1 | A 组是否重跑 | 重跑以对齐机器状态（若机器空闲）；来不及则复用 Phase E 数字并在表里注明 |
| 2 | 「算不算问题」的判据 | 差值 ≥2× 或 p95 差距 >7ms 才算问题 |

## 6 · 默认假设

- 混显笔记本/台式在 Chrome 默认走 iGPU 是「正常现象」，本卡目的只是量化它对玻璃的影响，不是去改系统设置。
- 若 B 组实际 flag 生效需要 NVIDIA 控制面板指定 → 不做，写明。

## 7 · 建议下一步

本卡最便宜，建议排在三张卡最前（约几分钟／组）；跑完再依次做 REQ-03、REQ-04。

## 8 · 风险 / 回滚

- 风险：flag 无效或 GPU 切换失败 → 如实记录，不编数据。
- 回滚：纯脚本/文档 commit。

## 9 · 拍板记录

- 2027-01-02 12:06 · nb master 「全开」→ CONFIRMED。
