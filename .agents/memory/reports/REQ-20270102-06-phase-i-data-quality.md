# 需求确认卡 · REQ-20270102-06 v1（CONFIRMED）

> 需求确认席 → 大lead（agent `2c99a462-4f66-4c92-bacc-a4dcbf929858`）
> 拍板人：nb master 2027-01-02 16:48 ——「那就做吧，然后将来放权给你尽量去跑，然后把它跑到项目实际可以用的程度」
> 前置：REQ-20270102-03/04/05 完成；弱端预算 0 已由 nb master 追认

## 0 · 背景

对 Phase F/G 数据的复核结论：**方向可信、数字不可信**。六条硬伤：
1. 红线建在 SwiftShader 上（G 的 p95 ≤ 33.4 是 headless 软件光栅上的数，真 GPU 同档本就 20.8–34.8ms），「弱端只能 0」是从错参照系推出来的；
2. 样本太薄（2–3 轮、无方差、无 min/max），真 GPU 自己就抖（gpu-css long 140.4 / 129.8 / 131.7；multi 144.2 / **76.7** / 144.2）；
3. 跨轮漂移没解释（Phase E headline 3.4 fps vs Phase G 4.2 fps，差 24%）；
4. 调参表变量混杂（预算 12 是「只去 blur」，≤4 是「简化后」同时去掉 box-shadow/transition/::before），归因不干净；
5. headless 的 fps 是 CPU 帧时长倒数，不是真 fps；
6. 覆盖面窄（单 Chrome 版本、单 Intel UHD、无 Safari/Firefox、无真机、400 面合成）。

## 1 · 目标一句话

把液态玻璃的性能证据从「方向可信」推到「可被真实项目采用」，并按 nb master 放权：在数据到位的前提下由需求确认席（我）+ 大lead 自主调整阈值、跑完 deploy，跑到项目实际可用为止。

## 2 · 交付物与验收

| # | 交付物 | 验收 |
|---|---|---|
| 1 | **轮次加固** | 每工况 **5 轮**，脚本自动出 **median / min / max / 标准差**（至少 median + min/max），写进报告表；不再单报一轮 |
| 2 | **归因拆开** | 2×2：预算 `{1, 0}` × 样式 `{只去 blur, flat 简化版}`，lowend headless + 真 GPU 各一组；结论写清「86.6 fps 的增益里预算占多少、样式占多少」 |
| 3 | **真 GPU 参照系** | 真 GPU（Intel UHD headful）下 lowend 档（mem4 / hw2 / DPR2 / CPU 4×）long 400 面：预算 `{12, 4, 2, 1, 0}` 各 5 轮；据此重审 `cssBlurBudgetWeak = 0` 是否要改 |
| 4 | **阈值重定**（放权项，自主决定） | 若真 GPU 参照下预算 1 稳定达标（p95 ≤ 33.4ms 且掉帧 ≤ 10% 且 5 轮一致），**允许把 `cssBlurBudgetWeak` 改成 1 并 deploy**；否则保持 0，把「为何 0」从「SwiftShader 说的」改写成「真 GPU 参照下说的」 |
| 5 | **漂移解释** | 解释 Phase E → G 的 3.4 → 4.2 fps 差异（跑一次对照，写清原因或写下「疑因 + 复现方法」），并在报告里给「跨会话可接受波动」区间 |
| 6 | **采用指南** | 新增 `docs/design/13-glass-adoption.md`：怎么接（装包 / 引 tokens / 开 glass 变体 / 性能注意 / 降级说明 / 无障碍注意 / MIT 署名），面向「另一项目（mtc）真的来用」 |
| 7 | 文档 | `12-liquid-glass.md` 附录 G（数据质量修正 + 真 GPU 参照表）；HANDOFF、PROJECT_PLAN 同步 |

门槛：`pnpm check` 四项 OK · typecheck 0 · build · `check:docs` 本地 69 路由 0 failed；**有产品代码改动（阈值改 1）→ `pnpm deploy:pages` + 线上 ≥69 路由 0 failed**。

## 3 · 范围

**做**：§2 全部。改 `scripts/perf-glass.mjs`（轮次/统计/2×2 参数）+ 允许改 `GLASS_LIMITS.cssBlurBudgetWeak`（仅依据 §2#3 数据）+ 文档。

**不做**：新增玻璃组件；改公开组件 API / core 导出接口；重做 Glass 视觉；mtc 一行代码不动（采用指南只写文档，不试点）；`@ui-sdk/*` / tailwind；真手机（仍不可得，继续边界声明）。

## 4 · 约束 / 禁区

- 单轮数据一律不进结论表；缺失轮次就重跑，不补值。
- 所有实验必须在同一环境下连续跑完（同 Chrome 版本、同 DPR、同窗口），跨会话数据只能在「漂移」章节引用。
- 只自己起带 `--remote-debugging-port` + 独立 `--user-data-dir` 的浏览器，跑完关自己实例清 profile；**不碰用户 Edge（PID 18092）**；**不许 `--disable-gpu`**。
- 放权边界：阈值/脚本/文档可自主决定；**跨项目（mtc）改动、删数据、对外发送仍要回 nb master**。
- 不得把「SwiftShader 的绝对 fps」写进结论当成真机表现。

## 5 · 关键歧义（按放权默认）

| # | 歧义 | 决议 |
|---|---|---|
| 1 | 5 轮的统计量 | 至少 median + min/max；能出标准差更好 |
| 2 | 真 GPU 参照算不算「真机」 | 不算——它仍是本机 iGPU；真机边界声明不动 |
| 3 | 「实际可用」的判据 | §2 全出 + 采用指南落地 + 阈值依据写在文档里 = 可用；mtc 试点另开卡 |

## 6 · 默认假设

- 5 轮 × 3 档 × 2 场景在 headless 下耗时可控；若超时先把 long 跑满 5 轮，multi 降到 3 轮并注明。
- 真 GPU 参照的档位预算值沿用现有 `GLASS_LIMITS` 参数结构，不新增配置面。
- 采用指南落 `docs/design/13-glass-adoption.md`，docs 站不强制新增页面（若加页面按 route 66→67 走 `check:docs`）。

## 7 · 建议下一步

先跑 §2#3（真 GPU 参照，决定阈值）→ §2#1（5 轮加固）→ §2#2（2×2 归因）→ §2#5（漂移）→ §2#6（采用指南）→ 部署/收尾。

## 8 · 风险 / 回滚

- 风险：5 轮耗时长；真 GPU 档位要切换预算需要临时改常量 → 用脚本参数（`--budget`）透传，不许临时手改源码留在仓库里。
- 回滚：阈值改动单 commit；脚本/文档可 revert；若 deploy 后线上异常，rerun Phase G `f419080`。

## 9 · 拍板记录

- 2027-01-02 16:48 · nb master：「那就做吧，然后将来放权给你尽量去跑，然后把它跑到项目实际可以用的程度」→ CONFIRMED，且授权需求确认席 + 大lead 在此范围内自主推进并 deploy。
