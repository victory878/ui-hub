# HANDOFF — ui-hub（前端总站）交接文档

> 更新：2027-01-01 · 交接人：lead（Paseo 工作区「前端总站 ui-hub」，wks_66b12ee6fe25f276 / 项目 prj_ad296fdac94303ed；该 agent 即将归档）
> 本文自包含：新接手的人只读这一个文件 + `PROJECT_PLAN.md`，就知道做到哪、怎么跑、还剩什么。
> 不写任何 secrets / token / 凭据。本仓库没有这些。
> 2027-01-01 接手更新：仓库已首次提交并推送 GitHub `victory878/ui-hub`（public）；文档站已上线 <https://victory878.github.io/ui-hub/>（`gh-pages` 分支，改完跑 `pnpm deploy:pages` 重发；`apps/docs/vite.config.ts` 已是 `base: "./"`）；根目录已补 `README.md`。原「0 commit、无 README」两条已过期。
> 2027-01-01 续作：nb master 拍板主题方向并要求「把 33 个草稿组件补齐，顺便把动效也融入进来」。组件已 **57/57 beta**、动效已入 token/组件/文档（详见 §1.4）；验收脚本 `pnpm check:docs`。
> 2027-01-01 液态玻璃 Phase A（tokens 底座）：按需求确认官转派落 `docs/design/12-liquid-glass.md`；`tokens.json` 加 8 个 `glass.*` semantic 键 + 六主题覆盖；四个 check 脚本已写（`pnpm check`，详见 §1.5）。
> 2027-01-01 nb master 按序拍板三项：① Phase A token 底座先提交推送（`fe8385b`）；② 建 `NOTICE` 与 `third_party/liquid-glass/LICENSE`（MIT 原文）；③ Phase A 剩余 core + 调试台。②③ 与本轮 core 一起提交（详见 §1.6）。
> 2027-01-01 nb master 拍板 Phase B 确认卡（REQ-20270101-01 v2 CONFIRMED，`.agents/memory/reports/REQ-20270101-01-phase-b-glass.md`）：第一梯队 8 个 `material="glass"` 变体 + 3 个独立玻璃组件全部落地（**60/60 beta**，详见 §1.7）。**Phase B 完成后不自动 deploy / 不推 gh-pages，等 nb master 点名。**
> 2027-01-02 nb master 拍板 Phase C 确认卡（REQ-20270101-02 v2 CONFIRMED，`.agents/memory/reports/REQ-20270101-02-phase-c-glass.md`，口径 1B + 2A）：`glass.brand` 第 9 键（玻璃表层 ≥4.5:1）+ 第二梯队 6 个（Checkbox / Select / Search / Toast / ButtonGroup 加 `material="glass"`，新增 DropdownMenu）→ **61/61 beta**（详见 §1.8）。Phase C 完成后执行 `pnpm deploy:pages` 并线上验收。
> 2027-01-02 nb master 拍板 Phase D 确认卡（REQ-20270102-01 v2 CONFIRMED，`.agents/memory/reports/REQ-20270102-01-phase-d-glass.md`）：CDP 模拟低端机 + 200 项长列表压测 + 61 组件玻璃清单；压测报告与清点表落 `docs/design/12-liquid-glass.md` 附录 A/B；无红线超限 → **纯文档，不 deploy**（详见 §1.9）。
> 2027-01-02 nb master 对「停还是开 Phase E」回「整」→ Phase E 确认卡 REQ-20270102-02 v1 CONFIRMED（`.agents/memory/reports/REQ-20270102-02-phase-e-glass.md`）：**真 GPU 非 headless** CSS 降级压测 + `restoreContext()` 复验；更正 Phase D 两处探针口径（见 §1.10）；无 core 缺陷 → 纯文档/脚本，不 deploy。
> 2027-01-02 nb master 对三张观察项回「全开」→ Phase H（REQ-20270102-05，混显独显对照，§1.13）、Phase F（REQ-20270102-03，弱端模拟档 + 边界声明，§1.11）依次完成，均为纯脚本/文档、不 deploy；Phase G（REQ-20270102-04，CSS 玻璃表面数量预算，§1.12）有 core 改动 → 已 `pnpm deploy:pages`。
> 2027-01-02 Phase I（REQ-20270102-06 v1 CONFIRMED，`docs\design\12-liquid-glass.md` §17 附录 G）：数据质量加固（每工况 5 轮中位 / 2×2 归因 / 漂移 / 真 GPU 参照下 `cssBlurBudgetWeak` 0 → 1 / 接入指南 `docs/design/13-glass-adoption.md`）；有 core 改动 → 已 `pnpm deploy:pages` 并线上验收（详见 §1.14）。

---

## 0. 一句话 & 入口

**ui-hub = 跨项目前端资产的唯一真相源与集中管理站**：组件规则先定、各项目只做主题变形、文档站就是总站。

| 入口 | 路径 |
|---|---|
| 项目根 | `C:\coding\AAA_Project\ui-hub` |
| 规划线（先读） | `PROJECT_PLAN.md` |
| 项目约定 | `AGENTS.md` / `TEAM.md` |
| 设计文档 | `docs/design/00-charter.md` … `10-style-references.md` |
| 组件注册表 | `registry/components.json`（61 条，全 beta） |
| 令牌真相源 | `packages/tokens/tokens.json` |
| 文档站导航 | `apps/docs/src/ia.json` |
| 全局规则 | `C:\Users\ASUS\.agents\AGENTS.md` |

**新会话开场顺序**：`PROJECT_PLAN.md` → 本文件 → 要改的那份 `docs/design/NN-*.md` → 对应源码。

---

## 1. 现状（已完成且已验证）

### 1.1 设计包 Phase 1（已完成，2027-01-01）
10 篇文档 + 3 个 JSON，均已落盘并在上一轮校验通过（57 个 id 无重复；registry ↔ ia 双向一致，missing=[] extra=[]；`themeContract` 74 键与主题 overrides 全在 semantic 中；zh 无重复）。

- `00-charter.md` 立项/目标/非目标/成功标准/P1–P5/待拍板项
- `01-inventory.md` mtc 四套前端资产盘点（A `app-frontend/src/components/ui` 18 个 shadcn；B `app-frontend/src/mtc-design-system` 29 个 `Mtc*`；C `app-frontend/src/design-system` 12 primitives；D `app-style/` v0.2）+ 重复项 + 问题清单
- `02-tokens.md` 三层令牌（primitive → semantic → component），前缀 `--uh-`
- `03-theme.md` 主题 = 语义 token 覆盖（`[data-uh-theme="<id>"]`），不改组件
- `04-layers.md` 分层 `pages → patterns → ui → core → tokens`，只向下
- `05-api-conventions.md` 公共 props / 枚举 / asChild / data-slot / a11y
- `06-registry-docs.md` 注册表 schema + 文档站 IA（7 组）
- `07-naming-dialogue.md` UI 命名语言 `区域.组件.变体`（Shell.* / Region.* / Comp.*）+ 对话句式 + `?inspect=1`
- `08-migration-mtc.md` mtc 四套 → ui-hub 的对应表 + M0–M4 步骤
- `09-governance.md` 新增/变更流程、SemVer、PR 清单
- `10-style-references.md` 6 套风格参照对比表 + 找新参考流程 + 外部参照源清单
- `_web-brief.md` 给网页版 Gemini 的备用任务书（**未使用**，Phase 1 由本会话直接写完）

### 1.2 Phase 2 可跑代码（已完成，2027-01-01）

- **tokens 生成器** `packages/tokens/build.mjs` → `packages/tokens/dist/`
  - `tokens.css`（103 primitive + 74 semantic）、`themes.css`（6 个 `[data-uh-theme]` 块 + 3 个 `[data-uh-density]` 块）、`manifest.json`
  - 6 套主题：`default` / `lumen`（默认）/ `caliber` / `console` / `editorial` / `nocturne`
- **core** `packages/core/src/`：`cn.ts`、`Slot.tsx`（asChild + mergeProps/mergeRefs/withDataAttributes）、`useControllableState.ts`、`index.ts`
- **ui** `packages/ui/src/`：`ui.css` + `components/`
  - `Button.tsx`（Button / IconButton：variant solid|soft|outline|ghost|link，size sm|md|lg|icon，tone，loading）
  - `Input.tsx`（Input / Textarea / Select / Field）
  - `Badge.tsx`（Badge / Tag / StatusBadge：6 tone）
  - `Layout.tsx`（Surface / Card / Stack / Row / Divider）
  - `Feedback.tsx`（Spinner / Skeleton / Alert / EmptyState）
  - `Dialog.tsx`（Radix Dialog 封装：Dialog/Trigger/Close/Title/Description/Content/Footer）
- **patterns** `packages/patterns/src/`：`index.tsx`（PageHeader / FilterBar / FilterItem / Toolbar / DataTable<T> / BulkBar）+ `patterns.css`
- **docs 站** `apps/docs/`：Vite React 站，端口 5175
  - hash 路由：`#/`、`#/themes`（6 参照并排）、`#/tokens`、`#/lexicon`、`#/migrate`、`#/components/<slug>`
  - 顶栏主题/密度下拉 + 组件搜索；`?inspect=1` 开标注模式（鼠标悬停看 data-slot）
  - 21 个已实现组件有 demo（`apps/docs/src/demos.tsx`；续作后 57 个，见 §1.4）
- **registry**：57 条；续作后 57 条全 `beta`（原来 24 beta / 33 draft）。

### 1.3 验证证据（可复跑）
```
cd C:\coding\AAA_Project\ui-hub
pnpm install      # 已通过；esbuild postinstall 通过（依赖 pnpm-workspace.yaml 的 allowBuilds: esbuild: true）
pnpm typecheck    # 通过，0 error
pnpm build        # tokens 生成 + vite build 通过：110 modules，css 24.77kB，js 337.34kB
```
- 无头 Chrome（`chrome.exe --headless=new --dump-dom`）对 `vite preview` 实测：`#/`、`#/themes`、`#/components/button`、`#/tokens`、`#/lexicon`、`#/migrate` 六页均为真实渲染（`#/themes` 命中 lumen/caliber/console/editorial/nocturne 与 `data-slot="button"`；`#/lexicon` 命中 `Shell.Sidebar`、`PageHeader`）。

---

### 1.4 组件补齐 24 → 57 全部 beta + 动效（2027-01-01 续作）

- **ui 新增**：`packages/ui/src/components/FormControl.tsx`（Checkbox / Switch / RadioGroup / Radio / Segmented / Slider / Progress）、`Avatar.tsx`（Avatar / AvatarGroup）、`Overlay.tsx`（Tooltip / Popover / Drawer / usePresence）、`Toast.tsx`（ToastProvider / Toaster / useToast / ToastItem）、`Command.tsx`、`Data.tsx`（Grid / Pagination / Tree / Timeline / SourceBadge）、`Nav.tsx`（Tabs / TabsList / TabsTrigger / TabsContent / Breadcrumb）；新样式 `packages/ui/src/ui-ext.css`（只用 `--uh-*`，含全部 keyframes 与 `prefers-reduced-motion` 兜底）；`index.ts` 统一导出并 import 两份 css。
- **patterns 新增**：`packages/patterns/src/shell.tsx`（Sidebar / Topbar / AppShell）、`metrics.tsx`（Kpi / StatCard / ReadoutStrip / Section / Toc）、`states.tsx`（PageState / ConfirmDialog / Detail / FormShell / Queue / WorkbenchPanel）+ `patterns-ext.css`；`index.tsx` re-export。
- **动效**：`tokens.json` primitive motion 增 `instant:0ms`、`xslow:420ms`、`ease.spring`；semantic 增 `motion.duration`（=base）/`motion.fast`/`motion.slow`/`motion.xslow`/`motion.ease`；`docs/design/11-motion.md` 记原则、keyframes 清单、reduced-motion 兜底。**修了两个老 bug**：生成器把 font/z 输出成自引用（`--uh-z-sticky: var(--uh-z-sticky)`、`--uh-font-sans: var(--uh-font-sans)`）→ 现在 primitive 为 `--uh-font-family-sans/mono` 与 `--uh-z-index-*`，semantic 引用它们；semantic 不再起 `motion.ease.out/spring` 这类与 primitive 同名的别名（否则又自引用）。
- **docs 站**：`#/motion`（动效令牌表 + 现场 demo）、`#/verify`（一次性渲染全部 demo 的验收入口，`data-verify-id` / `data-demo-fail`）、首屏计数动态（不再写死 24）、`main.tsx` 包 `<ToastProvider>`；33 个新 demo 在 `apps/docs/src/demos-extra.tsx`，`demos.tsx` 合并导出（`allDemos = { ...demos, ...extraDemos }`）。
- **registry**：57 条全 `beta`，`source` 改指真实文件（ui 组件 → `packages/ui/src/components/<File>.tsx`，patterns → `packages/patterns/src/<file>.tsx`），`updatedAt: 2027-01-01`。
- **验收脚本** `scripts/check-docs.mjs`（`pnpm check:docs`）：Node 22+ 内置 WebSocket/fetch 直连 Chrome CDP；自己起静态服务器托管 `apps/docs/dist`（也可传 base 验线上；远程走代理加 `CHROME_PROXY=http://127.0.0.1:11080`）。逐条打开 57 个组件路由 + 6 个页面 + `#/verify`，检查 demo 渲染 / 标题 / 无「草稿 · 未实现」/ 无运行异常。
- **实测证据（2027-01-01）**：`pnpm tokens` → `106 primitive + 77 semantic, 5 theme blocks, 3 density blocks`；`pnpm typecheck` 0 error；`pnpm build` → `css 82.09kB（gzip 12.13kB） / js 401.80kB（gzip 120.34kB）`；`pnpm check:docs` → `checked 64 routes (registry 57 components), 0 failed`。
- **已上云**：`master` 提交 `ec95e2c`；`pnpm deploy:pages` 强推 `gh-pages` 至 `864a619`；线上 <https://victory878.github.io/ui-hub/> `index` 200（引用 `assets/index-DylMSDDn.js` / `assets/index-DCeYWFpb.css`），两资源分别 200（401796B / 82085B）；`CHROME_PROXY=http://127.0.0.1:11080 node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` → `checked 64 routes (registry 57 components), 0 failed`。

---

### 1.5 液态玻璃 Phase A（tokens 底座，2027-01-01，已提交 `fe8385b`）

研究文档 `docs/design/12-liquid-glass.md`（上游 `bilalgursen/liquid-glass`，MIT；原始材料在 `C:\coding\AAA_Project\personal-materials-raw\douyin-uihub-20270101\`）。本节记录 §9 的 **Phase A tokens 部分**（core / 调试台 / 署名见 §1.6）：

- **8 个 semantic 键（默认值，`--uh-glass-*`）**：`glass.tint` `rgba(255, 255, 255, 0.12)` → `--uh-glass-tint` · `glass.frost` `12px` · `glass.edge` `0.35` · `glass.refraction` `0.08` · `glass.dispersion` `0.40` · `glass.highlight` `0.50` · `glass.spring.stiffness` `420` → `--uh-glass-spring-stiffness` · `glass.spring.damping` `26` → `--uh-glass-spring-damping`。primitive 层不新增任何色值。8 键全部进入 `themeContract`。
- **六主题覆盖（只覆盖 §4 的这几项）**：`lumen` tint α .22 / edge .50 / refraction .10；`caliber` dispersion .65 / tint α .10；`console` tint α .07 / frost 16px / highlight .25 / refraction 0；`editorial` frost 8px / refraction .04 / dispersion .15 / edge .50；`nocturne` tint α .09 / dispersion .55 / highlight .30；`default` 保持空 overrides（基线在 semantic）。弹簧 k/c 不进主题。
- **四个 check 脚本**（`scripts/check-*.mjs`，`pnpm check` 串跑）：
  - `check-tokens`：glass 8 键存在/默认值/取值范围、primitive 无 glass、themeContract ↔ semantic 双向、主题只覆盖契约键、dist 变量齐全且无自引用、manifest 对齐、组件 CSS 零硬编码色值（hex/rgb/hsl/oklch）且 `var(--uh-*)` 可解析（局部变量由 TSX 注入的允许）。
  - `check-themes`：六主题 glass 覆盖键集合与数值逐项等于 §4；console refraction=0、editorial refraction<0.05；themes.css 有对应声明；弹簧键不被主题覆盖。
  - `check-layers`：解析 `packages/*/src` 与 `apps/docs/src` 的 import/@import，反向依赖即失败；禁 `@ui-sdk/*` 与 `tailwind`（含根 package.json 依赖）。
  - `check-registry`：57 条字段/唯一 id/kebab-case/demo 路径、`source` 真实存在、beta 必有 demo 条目、ia.json 57 slug ↔ registry 双向且 zh 一致、`materialContract.glass`（tokens/tier1/plannedNew/limits/spec）合法。
- **顺带修掉的存量问题**：`ui.css` 的 `#fff` → `var(--uh-fg-on-brand)`；`var(--uh-space-2-5, 10px)`/`var(--uh-space-7, 28px)` 两个不存在的令牌 → `--uh-space-2` / `--uh-space-6`；registry 5 条 `source: packages/patterns/src/index.ts` → `index.tsx`。
- **registry 同步**：`version` 0.2.0；顶层新增 `materialContract.glass`（spec、tokens 8 键、limits `maxConcurrent 2 / maxSide 480 / maxViewportRatio .25 / dprCap 1.5 / minDeviceMemory 4 / minHardwareConcurrency 4`、fallback 列表、`tier1: button/slider/tabs/switch/popover/card/dialog/input`、`plannedNew: glass-tab-bar/glass-slide-to-confirm/glass-action-button`、`excluded`）。
- **验证**：`pnpm tokens` → `106 primitive + 85 semantic, 5 theme blocks, 3 density blocks`；`pnpm check` 四项全 OK；`pnpm typecheck` 0 error；`pnpm build` → css 82.76kB / js 402.47kB；`pnpm check:docs` → `checked 64 routes (registry 57 components), 0 failed`。
- 后续阶段（已不在 Phase A 内）：**Phase B** 第一梯队 8 个组件加 `material="glass"` 变体 + 最多 3 个独立新组件（先注册再实现再 demo，范围变化先出确认卡）；**Phase C** 第二梯队 + 低端机压测。core / 调试台 / 署名已完成 → §1.6。

### 1.6 液态玻璃 Phase A 完成（core + 调试台 + MIT 署名，2027-01-01）
- **提交**：`fe8385b`（tokens 底座，见 §1.5）→ 本提交（`NOTICE` + `third_party/liquid-glass/LICENSE` + core + docs）。
- **`packages/core/src/spring.ts`**：`SPRING_PRESETS` 三档 snappy `m0.8 k420 c26`（`var(--uh-motion-ease-spring)`）/ fluid `m1.0 k280 c22`（`cubic-bezier(0.22, 1.25, 0.36, 1)`）/ heavy `m1.2 k210 c24`（`var(--uh-motion-ease)`）；`springAt`（欠阻尼/临界/过阻尼闭式解）、`isSpringSettled`、`estimateSettleTime`（封顶 5s）、`createSpring`（`value(now)` / `setTarget` / `step` / `settleTime`）。
- **`packages/core/src/glass.ts`**：`GLASS_LIMITS`（maxConcurrent 2 / maxSide 480 / maxViewportRatio .25 / dprCap 1.5 / minDeviceMemory 4 / minHardwareConcurrency 4）、`readGlassCapabilities`（webgl2、prefers-reduced-motion、prefers-reduced-transparency、forced-colors、deviceMemory、hardwareConcurrency、saveData）、`decideGlass`（非 webgl 原因优先级：reduced-motion → no-webgl2 → webglcontextlost → save-data → low-device-memory → low-hardware-concurrency）、`useGlassEnvironment` / `useGlassCapabilities`、`readGlassTokens`（读 computed `--uh-glass-*` 并夹值）、`parseCssColor`、`notifyGlassContextLost` / `subscribeGlassContextLost`。
- **`packages/core/src/glass-renderer.ts`**：`getGlassRenderer()` 单例（单 WebGL2 context；创建失败共享 null 不重试）；`acquire()` 走预算（同屏 ≤2）/ 尺寸（≤480px 且 ≤视口 25%）判定，超限返回 `mode: "css"` 句柄并在 `fallbackReason` 说明（budget / size / no-webgl2 / context-lost / disposed）；SDF 圆角矩形 + 法线折射 + 色散 + 磨砂 + 高光 GLSL ES 3.00；context 固定渲染后 blit 到各面 canvas（DPR 夹到 1.5）；rAF 只在脏或弹簧运行中调度，静止停；`webglcontextlost/restored` 自动降级并回 CSS。
- **`packages/core/src/glass.css`**：`.uh-glass`（backdrop-filter blur(var(--uh-glass-frost)) + tint + 内描边高光 + 阴影，零硬编码色值）+ `data-glass-mode="webgl"` 时隐藏 CSS 模糊；`@media (prefers-reduced-transparency)` / `(prefers-reduced-motion: reduce)` / `(forced-colors: active)` 三条回退。`@ui-hub/core/glass.css` 由 `ui/src/index.ts` 与 `apps/docs/src/main.tsx` 引入。
- **docs `#/glass`**（`apps/docs/src/GlassLab.tsx`）：① 能力表 + 6 个模拟开关（reduced-motion / reduced-transparency / forced-colors / deviceMemory<4 / saveData / 强制 CSS）→ 实时 `data-uh-glass-mode`；② 8 令牌 computed 表（`data-glass-tokens`）；③ 弹簧三档表（`tr[data-spring-preset][data-spring-settle-ms]`，snappy 489ms / fluid 722ms / heavy 794ms）+ 试跑轨道；④ WebGL 折射 vs 纯 CSS 并排；⑤ 降级原因说明；⑥ MIT 署名回链（`12-liquid-glass.md` §8）。
- **校验补强**：`check-registry` 增 `materialContract.glass.core` 存在性 + `springPresets` 与 `spring.ts` 常数逐项一致 + `glass.ts` GLASS_LIMITS 与 registry `limits` 一致；`check-tokens` 零硬编码 CSS 列表加 `packages/core/src/glass.css`；`scripts/check-docs.mjs` 页表加 `glass`（65 路由）。
- **实测（2027-01-01）**：`pnpm check` 四项 OK；`pnpm typecheck` 0 error；`pnpm build` css 87.22kB（gzip 13.03）/ js 434.28kB（gzip 131.55）；`pnpm check:docs` → `checked 65 routes (registry 57 components), 0 failed`；CDP 探针 `#/glass`：默认 `data-uh-glass-mode="webgl"`、stage canvas 存在；点 snappy 120ms 位移 0.9009 → 1.3s `settled=true value=1.0000`；勾「强制 CSS + 减少动态」→ `data-uh-glass-mode="css"`、stage `data-glass-mode="css"`；0 运行异常。
- **已部署**：`pnpm deploy:pages` → `gh-pages 7c0785c`（`assets/index-Bm3VJFEF.js` / `index-D0yn40uO.css`）；`CHROME_PROXY=http://127.0.0.1:11080 node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` → `checked 65 routes (registry 57 components), 0 failed`。

### 1.7 液态玻璃 Phase B（第一梯队材质 + 3 个独立组件，2027-01-01）
- **范围（确认卡 v2）**：8 个组件加 `material="glass"` 变体（Button / Slider / Tabs / Switch / Popover / Card / Dialog / Input）+ 3 个独立组件（GlassTabBar / GlassSlideToConfirm / GlassActionButton）；**不做** DateReel、sweepPage、Accordion 深嵌套、Badge 折射、第二梯队、mtc、`@ui-sdk/*`/tailwind。**不自动 deploy**。
- **材质 hook** `packages/ui/src/components/glass-material.ts`：`GlassMaterialProp = "solid" | "glass"`、`useGlassMaterial<T>({ material, radius, surface, active })` → `{ ref, node, mode, reason, className, attrs }`；读 `useGlassEnvironment()` 决策：非 glass/未激活 → css；`surface:false`（Input）→ css-only；`decision.mode !== "webgl"` → css；节点 0 尺寸 → css；`getGlassRenderer()` → `acquire()`（预算/尺寸在 core 内判），成功 append `<canvas class="uh-glass__canvas">` 并 `setMode("webgl")`，失败回 css 并记 `handle.fallbackReason`；ResizeObserver 调 `update` + `render`；MutationObserver 监听 `documentElement` 的 `data-uh-theme` / `data-uh-density` 重读 `--uh-glass-*`；卸载销毁 handle 并移除 canvas。`composeRefs` 合并外部 ref。
- **8 个变体**：`Button`/`IconButton`、`Card`（`Surface`/`Card` 已改为 `forwardRef`）、`Dialog`（`DialogContent` 加 `material`）、`Input`（CSS-only）、`Tabs`（`material` 进 context，横向时 `TabsList` 启用折射）、`Switch`（挂在 `.uh-switch__track`）、`Slider`（新增 `.uh-slider__field` + 绝对定位的 `.uh-slider__glass` 垫在原生 range 下）、`Popover`（`active: mounted`）。
- **3 个新组件**：`GlassTabBar.tsx`（`items[{id,label,icon,badge,disabled}]`, `value/defaultValue/onValueChange`, `size: sm|md`, roving tabindex + 方向键/Home/End，`role=tablist/tab`，`--uh-tabbar-count`）、`GlassSlideToConfirm.tsx`（pointer 拖拽 + 键盘 Arrow/PageUp/PageDown/Home/End/Enter/Space；thumb 为 `role=slider` 的 button，`aria-valuenow/valuetext`；`data-state: idle|dragging|loading|confirmed`；`onConfirm` 支持 Promise 失败回滚；`resetAfterMs`）、`GlassActionButton.tsx`（`label/icon/size/lg|md|sm/tone neutral|brand|danger/extended/loading`，圆或胶囊）。
- **样式**：`packages/ui/src/ui-glass.css`（约 640 行，全 `--uh-*`，已进 check-tokens 零硬编码列表），只做高特异性组件覆盖 + 三个媒体兜底块（`prefers-reduced-transparency: reduce` → `--uh-bg-elevated` + `backdrop-filter:none`；`forced-colors: active` → `Canvas/CanvasText/Highlight/ButtonFace` + 1px 边框；`prefers-reduced-motion: reduce` → `transition-duration: var(--uh-motion-duration-instant)`）；`packages/core/src/glass.css` 改：`.uh-glass__canvas { z-index:-2 }`、`.uh-glass::before { z-index:-1 }`，删除 `.uh-glass > :not(.uh-glass__canvas){position:relative;z-index:2}`（避免破坏组件内绝对定位子元素），焦点环改 `.uh-glass:focus-visible, .uh-glass :focus-visible`。
- **registry / ia**：`components.json` → **60 条全 beta**；8 个 tier1 加 `materials: ["solid","glass"]`；新增 `glass-tab-bar` / `glass-slide-to-confirm` / `glass-action-button`（`materials:["glass"]`，zh 玻璃标签栏 / 滑动确认 / 玻璃动作按钮）；`materialContract.glass.phaseB = { status:"done", materials, hook, css, newComponents, docs }`；`version 0.3.0`；`ia.json` 对应分组各加一页（basics / feedback / navigation）。
- **校验补强**：`check-tokens` cssFiles 加 `ui-glass.css`；`check-registry`：demo 键扫描加 `demos-glass.tsx`、`ARR` 加 `materials`、组件数 57 → **60**、新增 phaseB 断言（css/hook 文件存在、3 个新组件在 registry 且 beta 且 source 在 `packages/ui/src/components/`、tier1 8 个 materials 含 glass）。
- **docs**：`apps/docs/src/demos-glass.tsx`（11 个 demo：8 变体 + 3 新组件，包在 `.glass-demo-stage` 条带背景里；`demos.tsx` 合并顺序 `{ ...demos, ...extraDemos, ...glassDemos }`）；`App.tsx` 的 `ComponentPage` 对 `materials` 含 glass 的组件渲染「液态玻璃材质」段（token 映射 + 降级说明 + 署名链接）。
- **实测（2027-01-01，本机）**：`pnpm check` 四项 OK（85 semantic 含 8 glass / themeContract 85 / 6 份组件 CSS 零硬编码 · 6 主题覆盖 · 45 文件 103 条依赖全部向下 · 60 组件 beta 60 / ia 60 slug 对齐）；`pnpm typecheck` 0 error；`pnpm build` → 106 primitive + 85 semantic，134 modules，css 101.30kB（gzip 14.55）/ js 452.30kB（gzip 136.67）；`pnpm check:docs` → `checked 68 routes (registry 60 components), 0 failed`。
- **CDP 探针（临时，已删）**：11 个玻璃页均有 `[data-material="glass"]` 与 `data-glass-mode`；同屏折射层实测：`#/components/button` 7 个玻璃面 → 2 canvas（webgl+css）、`#/components/glass-action-button` 5 → 2、`#/verify` 22 → 2，其余各页 1；Input 0 canvas（css-only）；`#/components/switch` 2 个玻璃轨道 → 2 canvas；`prefers-reduced-motion: reduce` → 7 个玻璃面全 `css`、0 canvas；`prefers-reduced-transparency: reduce` → `.uh-btn.uh-glass` `backdrop-filter: none`、背景变 `--uh-bg-elevated`（lumen `rgb(255,255,255)`）；`forced-colors: active` → `backdrop-filter: none`、背景 `rgb(255,255,255)`、前景 `rgb(0,0,0)`；运行时异常 0。
- **对比度（WCAG，按主题 glass tint 叠 bg.canvas 实算）**：`fg` 13.10–16.67（最低 nocturne 13.10）；`fg-muted` 6.00–7.10；`brand` 3.85（lumen）– 6.30（caliber）——lumen/console 的 brand 文本在玻璃面上低于 4.5，Phase C 需要调 brand 或玻璃上 brand 文本走深一档色。
- **提交**：见本文件更新注记 / `git log`（Phase B 一次 commit，push 到 `master`，**未 deploy**）。

### 1.8 液态玻璃 Phase C（`glass.brand` 1B + 第二梯队 6 个，2027-01-02）
- **范围（确认卡 REQ-20270101-02 v2，口径 1B + 2A）**：① 新增 `glass.brand` → `--uh-glass-brand` 第 9 个 glass semantic 并进 `themeContract`，六主题逐主题覆盖（只调明度不换色相），玻璃表层（`bg.canvas` + `glass.tint` 合成背景）对比度 ≥ 4.5:1；lumen / console 原 `brand` 不动，非玻璃仍用 `--uh-brand`，组件内不按主题分支。② 第二梯队 6 个：`Checkbox` / `Select` / `Search`（承载在 `Input.tsx`）/ `Toast` / `ButtonGroup`（承载在 `Button.tsx`）加 `material="glass"`；新增 `DropdownMenu`。**不做** DateReel / sweepPage / Accordion 深嵌套 / Badge 折射 / mtc / `@ui-sdk/*` / tailwind / 不改 core 接口。
- **tokens**：`glass.brand` 默认 `#2563eb`；主题覆盖 default `#2563eb` / lumen `#0d7f6d`（4.70）/ caliber `#1d4ed8`（6.30）/ console `#1465e2`（4.70）/ editorial `#b45309`（4.73）/ nocturne `#5b8def`（4.79）；`pnpm tokens` → `106 primitive + 86 semantic, 6 theme blocks, 3 density blocks`。
- **校验**：`check-tokens` 锁九键 + 六主题 ≥4.5:1 对比度 + 玻璃 CSS 禁裸 `--uh-brand` + 非玻璃 CSS 禁引用 `--uh-glass-*` + TSX 禁按 `data-uh-theme` 条件分支；`check-themes` 断言每主题 `glass.brand` 值与 default 只可覆盖 `glass.brand`；`check-registry` 组件数 61 + `phaseC` 断言（brand 键、css 文件、`tier2` 均含 materials glass、`dropdown-menu` 为 beta 且 source 在 `components/`）+ search/buttonGroup host 校验。
- **第二梯队实现**：`Checkbox`（indicator 接 `useGlassMaterial({radius:8})`，checked/indeterminate 填 `--uh-glass-brand`）、`Select`（css-only，`surface:false`）、`Search`（`Input.tsx` 新增，wrap `.uh-search` + `.uh-search__icon` + `Input` + `.uh-search__clear`，受控/非受控均有值态）、`Toast`（`ToastInput/ToastItem/ToastProvider` 可带 `material`，`ToastRow` 用 `useGlassMaterial({radius:14})`）、`ButtonGroup`（`Button.tsx` 新增 + context，子 `Button` 未显式传 `material` 时继承组材质）、`DropdownMenu`（`packages/ui/src/components/DropdownMenu.tsx`：`items[{id,label,icon,shortcut,disabled,danger,checked,separatorBefore}]`、`trigger`、`open/defaultOpen/onOpenChange`、`onSelect`、`align start|end`、`material`、`ariaLabel`、`closeOnSelect`；`role=menu/menuitem/menuitemcheckbox`、ArrowUp/Down 循环 / Home / End / Esc / 外点关闭、fixed 定位 + 视口夹紧、翻转到触发器上方）。
- **样式**：`packages/ui/src/ui-glass.css` 追加 Phase C 段（checkbox / select / search / toast / dropdown 的玻璃表面与状态，reduced-transparency / forced-colors 兜底同步加选择器），品牌相关规则由 `--uh-brand` 全部改 `--uh-glass-brand`（Tabs active 文字 + 2px 指示块、tab-bar 选中、slide 确认态/填充/thumb、actions brand、slider/checkbox/switch checked）；`ui-ext.css` 追加 `.uh-btn-group*` / `.uh-search*` / `.uh-dropdown-menu*` 基础类。
- **docs / registry**：`demos-glass.tsx` 新增 checkbox / select / toast / dropdown-menu demo（button demo 加 ButtonGroup、input demo 加 Search）；`ia.json` navigation 组加 `dropdown-menu`（zh 下拉菜单）；`registry` 61 条（`version 0.4.0`，`materials:["solid","glass"]` 加在 checkbox/select/toast/dropdown-menu/button 等，`materialContract.glass.tokens` 加 `glass.brand`、`tier2` 改 `checkbox/select/input/toast/button/dropdown-menu`、新增 `phaseC`）。
- **实测（2027-01-02，本机）**：`pnpm check` 四项 OK（86 semantic 含 9 glass / themeContract 86 / 6 份 CSS 零硬编码 · 6 主题覆盖 · 46 文件 109 依赖 / 61 组件 beta 61，ia 61 slug 对齐）；`pnpm typecheck` 0 error；`pnpm build` → 106 primitive + 86 semantic，135 modules，css 109.57kB（gzip 15.38）/ js 462.71kB（gzip 139.28）；`pnpm check:docs` → `checked 69 routes (registry 61 components), 0 failed`。
- **提交与上云**：`master` `bd5f0d8`（"feat(glass): 液态玻璃 Phase C —— glass.brand 第 9 键 + 第二梯队 6 个（含 DropdownMenu，61/61 beta）"，18 files）；`pnpm deploy:pages` → `gh-pages 2fa18cc`（`assets/index-CbsLhxp5.js` 462.71kB / `index-CXMdYWb9.css` 109.57kB）；注：Pages CDN 对 index 有 `max-age=600`，部署后第一轮线上 check-docs 曾打到缓存的半旧 index（verify total=57），等约 75s 刷新后复跑 `CHROME_PROXY=http://127.0.0.1:11080 node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` → `checked 69 routes (registry 61 components), 0 failed`。
- **CDP 探针（临时，已删）**：checkbox 玻璃材质 8 处、checked indicator 背景 lumen `rgb(13,127,109)`、切 console 后 `rgb(20,101,226)`（等过渡结束再读）；select / toast / dropdown 菜单 `data-material="glass"` 且走 `css`（无 WebGL2 的 headless 环境）；Search 清除按钮出现并清空；ButtonGroup 3 个玻璃按钮；DropdownMenu 打开后菜单在视口内、焦点进菜单首项、ArrowDown→plan、End→archive、Esc 关闭回 `aria-expanded=false`；`#/verify` 61 个 demo、38 个 `.uh-glass`、canvas 仅 2 个；reduced-motion 下 38 个玻璃面全 `css`、0 canvas；异常 0。

### 1.9 液态玻璃 Phase D（压测 + 61 组件清点，2027-01-02）
- **范围（确认卡 REQ-20270102-01 v2）**：① CDP 模拟低端机（`deviceMemory=4`、`hardwareConcurrency=2`、DPR=3、CPU 4× 节流）压测；② 200 项长列表 + 同屏多玻璃；③ 61 组件玻璃清单清点；④ 超红线只允许阈值/token 级修；⑤ doc 同步。**不做**新组件 / DateReel / sweepPage / Badge 折射 / Accordion 深嵌套 / mtc / `@ui-sdk/*` / tailwind / 视觉重设计 / 改 core 导出接口。上线口径：**只有代码修复才 deploy；本轮无红线超限 → 纯文档，不 deploy**。
- **压测脚本** `scripts/perf-glass.mjs`（`pnpm perf:glass`）：自生成临时 bench 页（`apps/docs/bench-perf.html` + `src/bench-perf.tsx` + `vite.bench-perf.config.mjs` → `dist-bench-perf`）→ vite 构建 → 自起静态服务器 + 无头 Chrome（SwiftShader 软件 WebGL）→ CDP（DPR / CPU 节流 / `Page.addScriptToEvaluateOnNewDocument` 覆盖 `deviceMemory`、`hardwareConcurrency`）→ 输出 JSON；跑完自动清理临时文件（`--keep` 保留、`--out <file>` 写盘）。场景：`?s=long` = 200 个玻璃 Card + 200 个玻璃 Button（**400 个玻璃面**，每 rAF 滚动）；`?s=multi` = **19 个玻璃面**同屏（6 卡 + 6 按钮 + Input / Switch / Checkbox + Tabs + Slider）。完整数据与口径见 `docs/design/12-liquid-glass.md` 附录 A。
- **实测（CDP 模拟，非真机；帧时间 = rAF 间隔 ms）**：

  | 档位 | 场景 | 玻璃面 | canvas | 模式 | fps | p50 | p95 | max |
  |---|---|---:|---:|---|---:|---:|---:|---:|
  | baseline（DPR1 / CPU1× / mem8 / hw12） | long | 400 | 2 | webgl 2 / css 398 | 117.2 | 7.0 | 13.9 | 20.9 |
  | baseline | multi | 19 | 2 | webgl 2 / css 17 | 144.2 | 6.9 | 7.0 | 7.3 |
  | lowend（DPR3 / CPU4× / mem4 / hw2） | long | 400 | 0 | css 400 | 141.4 | 6.9 | 7.0 | 20.9 |
  | lowend | multi | 19 | 0 | css 19 | 144.2 | 6.9 | 7.0 | 7.2 |

- **webglcontextlost**（baseline multi）：对全部 61 个 WebGL2 上下文调 `WEBGL_lose_context.loseContext()` → canvas **0**、19 面全 `css`、无异常；再 `restoreContext()` 等 3s 仍 `css`、`isGlassContextLost() === true`（渲染器为 detached 画布，SwiftShader 未恢复）→ 当时记为「已知限制」。**Phase E 更正（2027-01-02）**：这是探针缺陷 —— `getExtension('WEBGL_lose_context')` 在上下文丢失后返回 null，`restoreContext()` 实际从未被调用；在 lose 之前先保存扩展对象后，headless 与真 GPU 下均能正常恢复（`webglcontextrestored` → 玻璃面回到 webgl 2 / css 17、canvas 重建、`available=true`）。详见 §1.10 与 `12-liquid-glass.md` 附录 C。
- **红线对照**：同屏 canvas ≤2 ✅（400 面仅 2 canvas）；DPR 夹 1.5 / 尺寸 / 视口比由 `GLASS_LIMITS` 约束；低端档 `hardwareConcurrency<4` 直接降级 CSS、无报错 ✅ → **无代码修改**。
- **61 组件玻璃清单**（`12-liquid-glass.md` 附录 B）：61 中 **15 个带 `material="glass"`**（12 个 `solid+glass` + 3 个仅 glass 独立组件），46 个不纳入；demo 缺 **0**；registry ↔ `ia.json` 对齐 **0 漏**。
- **口径限制（Phase E 更正）**：Phase D 的 bench 页漏引 `tokens.css` / `themes.css`，`--uh-glass-frost` 未定义 → `backdrop-filter: blur(var(--uh-glass-frost))` 整条声明失效（computed `none`）。所以附录 A 里 CSS 回退档的数字实际是「无模糊 CSS」口径（偏乐观）；Phase E 已修 bench 并在真 GPU / headless 重测，见 §1.10 与附录 C。
- **Phase E 重测（同工况）**：真 GPU（Intel UHD · 非 headless）gpu-css long fps 90.9–96.7 / p50 7.1–13.8 / p95 14.0 / 掉帧 0%；gpu-css multi fps 125.3–144.3；gpu-webgl long 97.4–99.2 fps；gpu-webgl multi 143.6–144.2 fps。修正后 headless（SwiftShader）long：baseline 3.4 fps / p50 347.2ms，lowend 3.5 fps / p50 361.1ms（软件渲染 400 层 backdrop-filter 不可用），multi 仍 112–121 fps。`restoreContext()` 复验通过（真 GPU + headless 均恢复）。
- **提交**：`6d58bea`（6 files, +625/-7：`12-liquid-glass.md` 附录 A/B、`HANDOFF.md`、`PROJECT_PLAN.md`、`package.json` 的 `perf:glass`、`scripts/perf-glass.mjs`、确认卡 `REQ-20270102-01-phase-d-glass.md`）；本轮只 commit/push，**未 deploy**（gh-pages 仍为 `2fa18cc`，线上 Phase C 版本）。

### 1.10 液态玻璃 Phase E（真 GPU 压测 + restoreContext 复验，2027-01-02）
- **范围（确认卡 REQ-20270102-02 v1 CONFIRMED，nb master 对「停还是开 Phase E」回「整」）**：① 真 GPU、非 headless 下测 CSS 降级路径（200 项长列表 + 同屏 19 面，报降级模式 / p50 / p95 / max / 掉帧率 / 是否光栅卡顿，与 Phase D 并排标口径）；② `WEBGL_lose_context.loseContext() → restoreContext()` 复验（canvas 重建 / `webglcontextrestored` 事件 / 是否回 webgl）。**只读验证**：不改 core（除非阈值级），不动 mtc，不引 `@ui-sdk/*`/tailwind；只起自己的 Chrome 实例（独立 `--user-data-dir`、随机端口），不碰用户 Edge 窗口（PID 18092）。**无代码修改 → 纯文档/脚本，不 deploy**。
- **脚本**：`scripts/perf-glass.mjs` 扩展（不再是新脚本堆）：新增 `--gpu`（非 headless Chrome：`--window-size=1280,800 --window-position=40,40 --force-device-scale-factor=1 --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling`，**不带 `--headless`、不带 `--disable-gpu`**）、`--out <file>`；bench TSX 补 `@ui-hub/tokens/tokens.css` + `themes.css`（此前漏引 → CSS blur 失效）；统计加 `blurOnFirst` / `reducedMotion` / `droppedFrames`(>33.4ms) / `droppedPct` / `stallsOver50` / `stallsOver100` / `refreshHzEst`；上下文丢失事件监听（`__glEvents`）、`__renderGls()` 只挑渲染器共享 context（排除 1×1 探测上下文）、`__targetExts` 先存扩展再 lose；`Runtime.evaluate` 长 Promise 挂 `window.__benchRun` 再 await（避免偶发 `Promise was collected`）；等待 900ms 再清临时 profile。
- **复现**：`node scripts/perf-glass.mjs --gpu --out scripts/.perf-gpu.json`（真 GPU）；`node scripts/perf-glass.mjs --out scripts/.perf-headless.json`（修正后 headless）。
- **口径**：Chrome 121 headful via CDP（`--remote-debugging-port` + 独立 user-data-dir），本机 GPU 报 **`ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11 vs_5_0 ps_5_0, D3D11)`**（混合显卡机器 Chrome 默认选 Intel UHD，**不是** GTX 1660 Ti）；屏幕 1920×1080 DPR 1、估算刷新 144.9Hz（p50 6.9ms）；窗口 1280×800；`navigator.hardwareConcurrency=12`、`deviceMemory=8`。真手机 / 独立低端机不可得。掉帧定义：帧间隔 >33.4ms（60Hz 下丢 2 帧以上）；光栅卡顿尖刺：>50ms（另记 >100ms）。
- **真 GPU 实测（两轮 run2 / run3，`blurOnFirst = blur(12px) saturate(1.4)`）**：

  | 档位 | 场景 | 玻璃面 | canvas | 模式 | fps | p50 | p95 | max | 掉帧率 |
  |---|---|---:|---:|---|---:|---:|---:|---:|---:|
  | gpu-css（reduced-motion 强制 CSS） | long | 400 | 0 | css 400 | 96.7 / 90.9 | 7.1 / 13.8 | 14.0 / 14.0 | 14.1 / 20.9 | 0% / 0% |
  | gpu-css | multi | 19 | 0 | css 19 | 125.3 / 144.3 | 6.9 / 6.9 | 7.0 / 7.0 | 333.4 / 7.3 | 0.32% / 0% |
  | gpu-webgl（默认决策） | long | 400 | 2 | webgl 2 / css 398 | 97.4 / 99.2 | 7.0 / 7.0 | 14.0 / 14.0 | 14.1 / 14.0 | 0% / 0% |
  | gpu-webgl | multi | 19 | 2 | webgl 2 / css 17 | 144.2 / 143.6 | 6.9 / 6.9 | 7.0 / 7.0 | 7.3 / 13.8 | 0% / 0% |

  稳态结论：Intel UHD 上长列表 400 面（CSS 模糊）约 91–97 fps、p95 14ms（每 2 帧 1 次 14ms），无 >33.4ms 掉帧；同屏 19 面约 144 fps（一轮曾出现 1 次 333ms 冷启动/驱动尖刺，另一轮 7.3ms）。偶发一次性尖刺（另见无 blur 的 run1 中 gpu-css long 729ms）按噪声记，看稳态 p95。
- **修正后 headless（SwiftShader，带 tokens.css）**：baseline long 400 面（2 canvas + 398 css blur）**3.4 fps / p50 347.2ms / p95 388.9ms / 掉帧 85.7%**；lowend long **3.5 fps / p50 361.1ms / 掉帧 78.6%**；baseline multi 120.8 fps（max 236）；lowend multi 112.7 fps（max 555.5）→ 软件光栅 + 400 层 CSS blur 不可用，真机需以 GPU 数据为准，且弱端长列表应分页/虚拟化。
- **restore 复验（真 GPU；headless 修正后同样通过）**：before `webgl 2 / css 17`、canvas 2、`available=true`、`surfaces=2` → `loseContext()`：事件 `webglcontextlost`（渲染器 glCanvas 288×345）、19 面全 `css`、canvas 0、`{lost:true, rendererLost:true, available:false, surfaces:0}` → `restoreContext()`：约 **1.0s** 后 `webglcontextrestored`、19 面回到 `webgl 2 / css 17`、canvas 重建 2、`{lost:false, rendererLost:false, available:true, surfaces:2}`，该 gl 上下文 `lost=false` → **恢复链路（事件 → `initResources()` → `notifyGlassContextLost(false)` → effect 重新 acquire）正常，core 无缺陷，无代码修改**。Phase D 的「仅 2/61 恢复」是探针 bug：`getExtension('WEBGL_lose_context')` 在上下文丢失后返回 null，`restoreContext()` 根本未被调用。
- **缺陷登记**：无核心缺陷（无需另开修复卡）。观察项（另开卡）：弱端/软件渲染下 400 面长列表 CSS `backdrop-filter` 很重（headless SwiftShader 3–4 fps；Intel UHD 91–97 fps），建议文档提示业务侧分页/虚拟化，或后续评估「CSS 模糊层数预算」（属 core 行为变更）；本卡未改。
- **结果落盘**：`docs/design/12-liquid-glass.md` 附录 C（§13）；`PROJECT_PLAN.md` 更新日志；本文件 §1.10。**无代码/API/令牌改动 → 不 deploy**。

### 1.11 液态玻璃 Phase F（弱端模拟档 + 已测/未测边界声明，2027-01-02）

- **范围（确认卡 REQ-20270102-03 v1，nb master「全开」）**：本机无 adb / Android SDK / 真手机，走 CDP 模拟三档 + 边界声明，**不把模拟写成「低端手机实测」**；只扩 `scripts/perf-glass.mjs` 的档位参数，不新增散脚本；纯测量，无产品代码改动 → 不 deploy。
- **脚本**：`scripts/perf-glass.mjs` 新增 `--tiers mem1,mem2,mem4`（亦可 `--tiers=`）：档位 `mem1`=deviceMemory 1 / hw 2 / DPR 2 / CPU 6×、`mem2`=2/2/2/4×、`mem4`=4/2/2/4×。每档先 `Page.removeScriptToEvaluateOnNewDocument` 撤上一档，再叠加 `deviceMemory`/`hardwareConcurrency` 覆盖 + `Emulation.setDeviceMetricsOverride`(DPR) + `setCPUThrottlingRate`，跑 long + multi；给了 `--tiers` 就跳过默认 baseline / lowend / gpu / restore 档。
- **复现**：`node scripts/perf-glass.mjs --tiers mem1,mem2,mem4 --out scripts/.perf-f-headless.json`；`node scripts/perf-glass.mjs --gpu --tiers mem1,mem2,mem4 --out scripts/.perf-f-gpu.json`。
- **headless（SwiftShader）三档**：long 3.3 / 3.3 / 3.5 fps，p50 354.2 / 347.2 / 326.5，p95 395.8 / 368.1 / 347.1，掉帧 85.71% / 85.71% / 86.67%；multi 85.8 / 102.0 / 112.7 fps，p95 7.0，掉帧 1.40% / 0.78% / 0.71%；全部 css、canvas 0（hw=2 < 4 → `decideGlass` 直接 CSS）。
- **真 GPU（Intel UHD）三档**：mem1 long 92.7 fps / p50 7.0 / p95 34.8 / max 48.6 / 掉帧 6.47%；mem2 long 106.6 / 7.0 / 20.8 / 34.8 / 0.70%；mem4 long 96.4 / 7.0 / 20.8 / 62.5 / 2.07%；multi 三档 144.1 / 138.1 / 144.1 fps、p95 7.0、掉帧 0% / 0.29% / 0%；`blurOnFirst = blur(12px) saturate(1.4)`；全部 css、canvas 0。
- **结论/边界**：模拟数据只能说明「本机 Chrome + Intel UHD 模拟弱端参数下，CSS 玻璃 400 面 long 92.7–106.6 fps / p95 20.8–34.8ms」；**真机（Android/iOS）、其他 GPU、Safari/Firefox、真实内存/核数压力、触屏滚动、竖屏、长时间运行全未测**；headless 3.3 fps 仅说明软件光栅 + 400 层 blur 不可用，不代表任何手机。真机接入模板（adb forward / chrome://inspect）写在附录 D §14.6，不执行。
- **结果落盘**：`docs/design/12-liquid-glass.md` §14 附录 D；`PROJECT_PLAN.md` 更新日志。

### 1.12 液态玻璃 Phase G（CSS 玻璃表面数量预算，2027-01-02）

- **范围（确认卡 REQ-20270102-04 v1 CONFIRMED，`.agents/memory/reports/REQ-20270102-04-phase-g-blur-budget.md`；nb master「全开」）**：给 CSS 玻璃表面加**视口内可见面的数量预算**，弱端降级时关 blur 保住滚动帧率；改 core → 本轮 **必须 deploy**。
- **代码**：
  - `packages/core/src/glass.ts`：`GLASS_LIMITS` 增 `cssBlurBudget: 12`、`cssBlurBudgetWeak: 0`；新增 `effectiveGlassBlurBudget(reasons)`（降级原因含 `no-webgl2` / `low-device-memory` / `low-hardware-concurrency` / `save-data` / `webglcontextlost` 任一 → 0，否则 12）。
  - `packages/core/src/glass-budget.ts`（新）：`registerGlassBlurSurface(el, budget)` / `readGlassBlurSnapshot()` / `GLASS_FLAT_CLASS = "uh-glass--flat"`；`IntersectionObserver`（root 视口，threshold 0）维护可见集，回调里直接 `applyBudget()`；可见面按登记顺序取前 N 个保留模糊，其余（含不可见）加 `.uh-glass--flat`；`entries` 里取最小 budget 作为生效预算。
  - `packages/core/src/glass.css`：`.uh-glass--flat` 去掉 `backdrop-filter`、`box-shadow`、`transition`、`::before` 高光（保留 tint、边框、圆角）。
  - `packages/ui/src/components/glass-material.ts`：CSS 模式的表面登记进预算池，传入 `effectiveGlassBlurBudget(env.decision.reasons)`。
  - `registry/components.json`：`limits` 加 `cssBlurBudget`/`cssBlurBudgetWeak`，`materialContract.glass.phaseG` 记录预算键、flat 类、调度器、钩子、阈值；`check-registry.mjs` 对应断言 + `check-tokens`/`check-registry` 键表更新。
  - `scripts/perf-glass.mjs`：STATS 增 `flatCount` / `activeBlur` / `visibleActiveBlur` / `blurredRects`；新增 `--only <csv>` 只跑指定档。
- **复现**：`node scripts/perf-glass.mjs --out x.json`（headless 全量）；`node scripts/perf-glass.mjs --only lowend`；`node scripts/perf-glass.mjs --gpu --only gpu-css,gpu-webgl`；`node scripts/perf-glass.mjs --gpu --only gpu-css`。
- **实测**：
  - headless lowend（模拟弱端）long 400 面：**86.6 fps / p50 13.8ms / p95 20.8ms / 掉帧 1.57%**（flat 400、activeBlur 0、canvas 0）→ 达标（p95 ≤ 33.4、掉帧 ≤ 10%）；lowend multi 144.2 fps / p95 7.0 / 掉帧 0.29%。
  - headless baseline long（有 webgl2，不算弱端，预算 12 保留）：4.2 fps / p95 395.8ms / 约 94% 掉帧、canvas 2、activeBlur 12 —— 属 SwiftShader 软件光栅现象，不在本卡红线内；真 GPU 上正常。
  - 真 GPU（Intel UHD）：gpu-css long p95 7.1 / 13.9 / 13.9（≤14.0 ✔）；gpu-css multi 掉帧 0% / 0.52% / 0%（≤1% ✔）；gpu-webgl long 118.1 / 68.4 fps（机器噪声）；gpu-webgl multi 144.1 fps。
  - `#/verify`：38 玻璃面、canvas **2**（≤2 ✔）、可见模糊 12 / 视口外模糊 0 / flat 24；同一滚动位置两次快照集合一致（`det0`/`det600` 均 true）。
  - 无障碍：`reduced-motion` 全 CSS、canvas 0、模糊 12 / flat 26；`reduced-transparency`、`forced-colors` 时 `anyBlur=false`（规则未回退）；探针异常 0。
  - 调参：预算 12 → 4.1 fps / p95 465.2 / 88.24%；4 → 13.9 / 97.3 / 92.86%；2 → 36.2 / 55.5 / 39.04%；1 → 44.5–49.2 / 41.6–55.5 / 13.64–23.6%；0 → 86.6 / 20.8 / 1.57%（详见 `12-liquid-glass.md` §15.3）。
- **结果落盘**：`docs/design/12-liquid-glass.md` §15 附录 E；`PROJECT_PLAN.md`。
- **门槛**：`pnpm check` 四项 OK（86 semantic 含 9 glass / 6 主题 / 47 文件 112 依赖 / 61 组件 beta 61）· `pnpm typecheck` 0 error · `pnpm build` 过（css 109.79kB / js 464.41kB）· `pnpm check:docs` 本地 69 路由 0 failed · 线上复验 69 路由 0 failed。

### 1.13 液态玻璃 Phase H（混显独显对照，2027-01-02）

- **范围（确认卡 REQ-20270102-05 v1，nb master「全开」）**：纯测量卡——`scripts/perf-glass.mjs --gpu` 追加 `--chrome-flag` 透传，A 组默认（Intel UHD）vs B 组 `--force_high_performance_gpu` 并排；不改产品代码 / core / tokens，不 deploy。
- **脚本**：`scripts/perf-glass.mjs` 新增 `--chrome-flag <flag>`（可重复，支持 `--chrome-flag=<flag>`）→ 仅透传给 `--gpu` 实例 Chrome；报告顶层加 `extraFlags`。默认行为不变。
- **复现**：`node scripts/perf-glass.mjs --gpu --out scripts/.perf-h-a.json`；`node scripts/perf-glass.mjs --gpu --chrome-flag=--force_high_performance_gpu --out scripts/.perf-h-b.json`。
- **B 组是否换到独显：换了**。A 组 `ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11)`；B 组 `ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti (0x00002191) Direct3D11)`；两组均窗口 1280×800、DPR 1、独立 profile、无 `--disable-gpu`、未碰用户 Edge。
- **实测（第一轮）**：A `gpu-css long` fps 96.5 / p50 7.0 / p95 14.0 / max 34.8 / 掉帧 0.52%；A `gpu-css multi` 144.1 / 6.9 / 7.0 / 8.1 / 0%；A `gpu-webgl long` 108.8 / 7.0 / 14.0 / 14.0 / 0%；A `gpu-webgl multi` 142.9 / 6.9 / 7.0 / 27.7 / 0%。B 四档：fps 124.7 / 124.6 / 124.6 / 123.8，p50 一律 8.0，p95 一律 8.1，掉帧一律 0%（max 分别 11.8 / 10.8 / 10.2 / 24.1）。
- **判据与结论**：B 比 A p95 差 >7ms 或掉帧率 ≥2× 才算问题 → 不成立（B 反而略优）→ **默认选卡（Intel UHD）对 CSS 玻璃无实质影响，不另开修复卡**。
- **口径提醒**：B 组 p50 8.0ms ≈ 125Hz rAF 节奏（切独显后呈现节奏不同），fps 不能直接横比，看 p95 / 掉帧率；仅本机单轮、仅 D3D11 / ANGLE 路径、仅 Intel UHD + GTX 1660 Ti。
- **结果落盘**：`docs/design/12-liquid-glass.md` §16 附录 F；`PROJECT_PLAN.md` 更新日志。**无产品代码改动 → 不 deploy**。

### 1.14 液态玻璃 Phase I（数据质量加固 + 阈值重定，2027-01-02）

- **范围（确认卡 REQ-20270102-06 v1 CONFIRMED，`.agents/memory/reports/REQ-20270102-06-phase-i-data-quality.md`）**：真 GPU 参照系 5 轮统计、2×2 归因（预算 × 样式）、漂移解释、阈值重定、接入指南 `13-glass-adoption.md`；改 core 阈值 → **deploy**。
- **脚本（`scripts/perf-glass.mjs`，本轮参数透传即前一轮已议的未提交改动）**：`--rounds <n>`（每工况多轮）、`--budget <n>`（运行时改 `GLASS_LIMITS.cssBlurBudget` 与 `cssBlurBudgetWeak`）、`--flat-style simple|blur`、`--scenarios`；`summaries` 输出 median/min/max/std，`timeoutCount` 另记，超时轮不进统计；`--gpu` 实例追加 `--disable-features=CalculateNativeWinOcclusion` + 每轮等可见（`Page.bringToFront` ≤5 次）+ `window.__benchRun` 超时（60s/30s）。
- **真 GPU 参照（gpu-mem4：DPR2 / hw2 / mem4 / CPU 4×，long 400 面，5 轮中位）**：预算 12 → 44.0 fps / p95 34.7 / 掉帧 5.88%（✗）；4 → 65.7 / 21.0 / 1.59%（✔）；2 → 60.6 / 27.8 / 3.33%（△）；**1 → 107.7 [96.4,117.9] / p95 14.0 [13.9,14.0] / 掉帧 0 [0,0.78]%（5/5 全达标）**；0 → 131.2 / 13.8 / 0.19%。
- **2×2 归因**：headless mem4 上样式单独 ×7.8、预算单独 ×1.86、两者 ×14.4（对数分解 样式 ≈55% / 预算 ≈45%，强交互）；真 GPU 上样式无影响（都 14ms）、预算 1→0 +22~30% fps。
- **漂移**：Phase E 配置 3.1 vs Phase G 配置 6.0（同会话 ×1.94 = 代码变化），同配置跨时段 5.1 → 6.0（±20–40% SwiftShader 波动）→ +24% 不能归单因，结论只在同会话比较（§17.4）。
- **阈值**：`GLASS_LIMITS.cssBlurBudgetWeak` **0 → 1**（`packages/core/src/glass.ts`、`registry/components.json` limits + `phaseG.budgetWeak`、`glass-material.ts` 注释）。
- **新增文档**：`docs/design/13-glass-adoption.md`（面向接入方的装包/令牌/glass 变体/性能/降级/无障碍/MIT）。
- **结果落盘**：`docs/design/12-liquid-glass.md` §17 附录 G；`PROJECT_PLAN.md`；本文。
- **门槛/交付**：`pnpm check` 四项 OK（86 semantic 含 9 glass / 6 主题 / 47 文件 112 依赖 / 61 组件 beta 61）· `pnpm typecheck` 0 error · `pnpm build` 过（css 109.79kB / js 464.41kB）· `pnpm check:docs` 本地 69 路由 0 failed · commit `12cd321` 已 push · `pnpm deploy:pages` → gh-pages `6435c7c` · 线上 `node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` **69 路由 0 failed**。

### 1.15 动效库 + 友链页（Phase J，2027-01-02）

- **范围（确认卡 REQ-20270102-07 v2 CONFIRMED，`.agents/memory/reports/REQ-20270102-07-phase-j-motion-links.md`）**：`#/motion` 动效库 8–12 条 + 新路由 `#/links` 友链页；不动 `packages/ui` 公开 API，demo 只在 docs 层，不做 mtc。拍板：抖音动效只用既有笔记归纳（不抓原片）；友链独立页；首批 8–12；闭源/版权保护的可自写实现（不复制源码/素材，来源写灵感来源+链接，开源标 license）。
- **动效库**：`#/motion` 页原有 token 表保留，**顶部加 12 条网格**（`apps/docs/src/MotionGallery.tsx`，未新建第二个路由，避免与既有 `#/motion` 重复）：
  - 玻璃行为 5：`press-swell` / `lens-travel` / `slide-to-confirm`（GlassSlideToConfirm）/ `unfold-popover` / `sweep-page`；
  - 开源同款自写 5：`magnetic-button` / `beam-border` / `scroll-reveal` / `number-roll` / `type-split`；
  - 抖音笔记 2：`num-tag-card` / `chapter-progress`（来源写 REQ-20261229-06 笔记，未取用视频素材）。
  - 每条：id、live 预览、重播、何时用 / 别用 / reduced-motion 表现 / 来源·许可、`<details>` 可看 CSS+JSX 源码；CSS 用 `.mg-*` 命名空间 + `<style>` 注入，时长曲线全走 `--uh-motion-duration-*` / `--uh-motion-ease-*`（错峰用 `calc(... * var(--i))`），动画只写在 `@media (prefers-reduced-motion: no-preference)` 内、reduce 默认态即终态；磁吸 / 滚动显现 / 整页翻页在 JS 里另判 `matchMedia`。
  - 规则与清单写进 `docs/design/11-motion.md` §5。
- **友链页**：新路由 `#/links`（`apps/docs/src/LinksPage.tsx` + 数据 `apps/docs/src/links-data.ts`）= **5 组 57 条**：抖音 UI/UX 关注 8 / 开源动效库 16 / 设计灵感站 6 / 主题与设计系统参照 14 / 速查工具 13。每条 名称 + 链接 + 一句话 + 分组（开源条目带 license）。底稿：`10-style-references.md` §5 + REQ-20261229-06 抖音关注分组（编程组 21 人摘 8 位，账号主页要登录，改挂站内搜索 `?type=user`）。规则写进 `10-style-references.md` §5.1。
- **查活链**：`scripts/check-links.mjs`（`pnpm check:links`）直接 import `links-data.ts`；先 HEAD，失败或 ≥400 再 GET 兜底；并发 3、每链接最多 3 次退避重试、15s 超时。实测 **5 组 / 57 条，死链 0**（HEAD 49 条，HEAD+GET 8 条 —— 全是抖音站内搜索页，该站 HEAD 恒 404）。断链时 exit 1。
- **路由/门禁**：`App.tsx` 加 `links` 到 `Route` / `parseRoute` / `EXTRA`（侧栏「友链 · Links」）/ 渲染；`scripts/check-docs.mjs` 固定路由列表加 `links` 并**新增动效库断言**（≥8 条、每条有舞台/源码/四项元信息/舞台可见）与**友链断言**（≥4 组、每卡片有 https 链接/名称/一句话）；`package.json` 加 `check:links`。
- **门槛**：`pnpm check` 四项 OK（86 semantic 含 9 glass / 6 主题 / 50 文件 116 依赖 / 61 组件 beta 61）· `pnpm typecheck` 0 error · `pnpm build` 过（139 modules，css 112.62kB / js 502.60kB）· `pnpm check:docs` 本地 **72 路由 0 failed**（links: 5 组 / 57 条）· `pnpm check:links` 57 条 0 死链。
- **deploy 口径**：文档站（`apps/docs`）就是 gh-pages 发布本体，新路由/新页面只在线上验收才看得到 → 本轮按既有口径 commit/push 后 `pnpm deploy:pages`，并跑线上 `node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` 0 failed。
- **提交与验收（2027-01-02）**：master 提交 **`690156d`**（`feat(docs): Phase J 动效库 12 条 + 友链页 #/links`，已 push）；`pnpm deploy:pages` → **gh-pages `9b1b350`**（`6435c7c…9b1b350` forced update）；线上 `node scripts/check-docs.mjs https://victory878.github.io/ui-hub/` → `links: 5 组 / 57 条` + `checked 72 routes (registry 61 components), 0 failed`（exit 0）。动效库/友链验收后即可扩量（候选见 PROJECT_PLAN 下一步）。

---

## 2. 怎么跑（环境与命令）

- 环境：Node v24.21.0 · pnpm 12.23.0（**Rust 版 pnpm**）· npm registry 可达
- **pnpm 12 注意**：不再读 `package.json` 的 `pnpm` 字段；构建脚本批准写在 `pnpm-workspace.yaml` 的 `allowBuilds:`（不是 `onlyBuiltDependencies`）
- 根 `package.json` scripts：
  - `pnpm tokens` → 重生成 tokens 产物
  - `pnpm dev` → 起文档站（http://localhost:5175）
  - `pnpm build` → tokens + docs 生产构建
  - `pnpm typecheck` → `tsc -p tsconfig.base.json --noEmit`
  - `pnpm check:docs` → 无头 Chrome（CDP）逐路由验收（先 `pnpm build`；72 路由 = 61 组件 + 11 固定页含 verify/motion/links）
  - `pnpm check:links` → 友链查活链（import `apps/docs/src/links-data.ts`，HEAD → GET 兜底，死链 exit 1）
  - `pnpm check` → `check:tokens` + `check:themes` + `check:layers` + `check:registry`（改 tokens/registry/CSS 后必跑）
  - `pnpm deploy:pages` → 重发 gh-pages
  - `pnpm perf:glass` → 液态玻璃压测（默认 headless + CDP 模拟低端机，输出 JSON；`--gpu` 非 headless 真 GPU（gpu-css / gpu-webgl / restore 复验）；`--out <file>` 写盘、`--keep` 保留临时 bench 文件）
- 改主题/令牌后必须跑 `pnpm tokens`（或 `pnpm build`）重生 CSS 再刷新文档站

---

## 3. 关键决策与边界（已定，别回头重议）

1. **组件底座**：自研 React + TypeScript + CSS 变量；只在 Dialog 这类复杂交互上包 `@radix-ui/react-dialog`；**不把 Tailwind 类名放进组件公共 API**。
2. **主题 = token 覆盖**，不是组件 variant 分支；一套产品一个主题 id；密度 `data-uh-density` 与主题正交。
3. **文档站就是总站本体**（目录 + 可交互 demo + 注册表 + 词表），Vite 可跑；`apps/docs/src/ia.json` 是导航真相源。
4. **包管理**：pnpm workspaces（`packages/*` + `apps/*`）。
5. **默认主题**：`lumen`。
6. **分层**：`pages → patterns → ui → core → tokens`，只向下引用；项目不拥有组件实现，只拥有页面组合 + 主题覆盖。
7. **命名语言**：`区域.组件.变体`（如 `Region.PageHeader`、`Comp.Button.primary`），`data-slot` 做标注锚点。
8. **边界**：ui-hub 不承接任何业务数据逻辑、不接管 mtc 路由、不放密钥。
9. **不改的东西**：不动 `C:\coding\AAA_Project\agent-fusion`（编排工作区只放日志/证据）；不自动 commit/push/deploy；不写 secrets。
10. **mtc 是试点**，做法是先设计定规则再**统一切换**，不是逐页顺手改。

---

## 4. 未完成 / 待办（按优先级）

### P0（接手即可做）
- [x] **组件补齐 24 → 57（2027-01-01 完成）**：57/57 beta，demo 全覆盖，`pnpm check:docs` 64 路由 0 失败。
- [x] **动效库 + 友链页（Phase J，2027-01-02 完成，§1.15）**：`#/motion` 12 条动效（玻璃行为 5 / 开源同款自写 5 / 抖音笔记 2）+ `#/links` 5 组 57 条友链；`pnpm check:links` 57 条 0 死链；本地 `check:docs` 72 路由 0 failed。
- [ ] **动效库扩量**：首批 12 条验收后再扩（候选：磁力光标 / 折叠手风琴 / 分栏视差 / 玻璃拖拽排序）；新条目按 `11-motion.md` §5 规则加，`MotionGallery.tsx` 一条一个 `Entry`。
- [ ] **`docs/design/_inventory-mtc.json`** 未产出：B 套 29 个 `Mtc*` 逐组件 props 盘点（`01-inventory.md` 只有摘要，Phase 3 迁移需要逐组件明细）。
- [x] **四个校验脚本（2027-01-01 已写）**：`scripts/check-tokens.mjs` / `check-themes.mjs` / `check-layers.mjs` / `check-registry.mjs`，`pnpm check` 全过（见 §1.5）。
- [x] **液态玻璃 Phase A 剩余（2027-01-01 已写）**：`packages/core/src/{spring.ts,glass.ts,glass-renderer.ts,glass.css}`、`apps/docs/src/GlassLab.tsx`（`#/glass` 调试台）；后续 Phase B（第一梯队 8 个 `material="glass"` 变体）与 Phase C（第二梯队 + 压测）仍待拍板。
- [x] **液态玻璃 Phase B（2027-01-01 完成，§1.7）**：8 个 `material="glass"` 变体 + 3 个独立玻璃组件、`ui-glass.css`、`demos-glass.tsx`、registry 60 全 beta；`pnpm check/typecheck/build/check:docs` 全过。**未 deploy**（按确认卡等 nb master 点名）。
- [x] **MIT 署名**：根 `NOTICE` 与 `third_party/liquid-glass/LICENSE`（上游原文，1080B）已建；任何引入上游代码/素材前先确认两文件在库。
- [x] **液态玻璃 Phase C（2027-01-02 完成，§1.8）**：`glass.brand` 第 9 键（六主题覆写，玻璃表层 ≥4.5:1）+ 第二梯队 6 个（Checkbox / Select / Search / Toast / ButtonGroup / 新 DropdownMenu），registry 61/61 beta；`pnpm check/typecheck/build/check:docs` 全过（69 路由 0 失败）；已按确认卡 commit/push + `pnpm deploy:pages`。
- [x] **液态玻璃 Phase D（2027-01-02 完成，§1.9）**：CDP 模拟低端机 + 200 项长列表（400 玻璃面）/ 同屏 19 玻璃面压测 + 61 组件清点（15 玻璃 / 46 不纳入 / 0 漏 demo / 0 错配）；无红线超限 → 无代码修改、纯文档不 deploy。
- [x] **液态玻璃 Phase E（2027-01-02 完成，§1.10）**：真 GPU（非 headless Chrome）CSS 降级压测 + `restoreContext()` 复验；Phase D 两项「已知限制」更正为探针缺陷（getExtension 要在 lose 前取；bench 漏引 tokens.css）；restore 全链路正常；无 core 缺陷、无代码修改，纯文档/脚本不 deploy。
- [x] **液态玻璃 Phase F（2027-01-02 完成，§1.11）**：弱端模拟三档（CDP 模拟 deviceMemory / hw / DPR / CPU 节流）+ 已测/未测边界声明；纯脚本/文档，不 deploy。
- [x] **液态玻璃 Phase H（2027-01-02 完成，§1.13）**：混显独显对照（`--force_high_performance_gpu` 生效 → GTX 1660 Ti），默认选卡不算问题；纯脚本/文档，不 deploy。
- [x] **液态玻璃 Phase G（2027-01-02 完成，§1.12）**：CSS 玻璃表面数量预算（`cssBlurBudget 12`、`glass-budget.ts`、`.uh-glass--flat`）；lowend long 400 面 p95 20.8ms / 掉帧 1.57%、真 GPU 无回归；core 改动 → 已 deploy 并线上验收。
- [x] **液态玻璃 Phase I（2027-01-02 完成，§1.14）**：5 轮统计 + 2×2 归因 + 漂移解释 + 真 GPU 参照下 `cssBlurBudgetWeak` 0 → 1（p95 14.0ms / 掉帧 ≤0.78% ×5 轮）；接入指南 `docs/design/13-glass-adoption.md`；core 阈值改动 → 已 deploy 并线上验收。
- [ ] **液态玻璃后续（另开卡）**：真手机 / 独立低端机实测（本机 GPU ≠ 弱端真机）；低端机阈值如需收紧只允许阈值/token 级修；`#/verify` 内滚动时按登记顺序切换模糊面的视觉抖动治理（见 §15.5）。

### P1（Phase 3：mtc 试点）
- [ ] 按 `08-migration-mtc.md` 走：**M0 基线** → **M1 接入不替换**（mtc 装 `@ui-hub/ui`，两套并存）→ **M2 切片替换**（先 `app-admin/src/admin/sandbox/`：`SandboxPage.tsx` + `SidebarEditor` + `PreviewShell` + `PermissionPreview` + `MockApiPanel`；再 workbench 页群）→ **M3 其余 admin 27 个 tsx 铺开** → **M4 删旧**（`app-frontend/src/components/ui`、`mtc-design-system`、`design-system`、`app-style` 下线，打 tag `pre-uihub-delete`）。
- [ ] 每步保留视觉对照（改前/改后截图）与回归证据。

### P2（Phase 4/5）
- [ ] 其它项目接入：`mtc-lead-radar`（ldr）、`music-study`、新项目模板。
- [ ] CLI：`ui-hub add <component>` / `ui-hub theme init`。
- [ ] 主题游乐场（调 token → 导出 theme 覆盖）。
- [ ] 视觉回归（每个 demo 截图快照）与 `draft→beta→stable` 状态流转落地。

### 文档/卫生
- [x] 仓库已提交推送：`master` 依次 `66e4ba6` → `79454e0` → `ebf7f7e` → `ec95e2c` → `72669e0` → `fe8385b` → `0617e40` → `eae1078`（Phase B）→ `bd5f0d8`（Phase C）→ `7e8c393`（Phase C 文档）→ `6d58bea`（Phase D，未 deploy）→ `a090f2b`（Phase D 文档）→ `2ec6278`（Phase E，未 deploy）→ `dd5c5fd` → `f759cae`（附录顺序）→ `3c51e95`（Phase H）→ `fbfd877`（Phase F）→ `aa6b1e5`（Phase G，改 core，已 deploy）→ `12cd321`（Phase I，改 core 阈值，已 deploy）→ `2b6e508`（README 计数）→ Phase J 提交（docs 站新路由 `#/motion` 动效库 + `#/links` 友链 + `check-links.mjs`，**已 deploy**）；`gh-pages` 见 HANDOFF 更新注记，线上 **72 路由**验收 0 失败。
- [x] `README.md` 已补（根执行说明）。
- [ ] docs 站 dev 模式（`pnpm dev`）未做长时间实机目检，只用无头 CDP 验过 `dist`。

---

## 5. 已知问题 / 坑

1. **pnpm 12 配置键**：`onlyBuiltDependencies` 已废弃，会报 `ERR_PNPM_IGNORED_BUILDS`；必须用 `pnpm-workspace.yaml` 的 `allowBuilds: { esbuild: true }`。
2. **含 JSX 的入口文件不能用 `.ts`**：`packages/patterns/src/index.tsx` 原名 `index.ts`，vite 报 `Expected ">" but found "data"`。`tsconfig.base.json` 的 paths 与 `packages/patterns/package.json` 的 `exports` 都指向 `.tsx`，改名时三处要同步。
3. **令牌键里不能有小数点**：`tokens.json` 的 `space` 键 `0.5 / 1.5` 在 CSS 里非法；`build.mjs` 已把 `.` 换成 `-`（生成 `--uh-space-0-5`、`--uh-space-1-5`）。今后加键避免点号。
4. **`title` 与 `HTMLAttributes` 冲突**：`AlertProps` / `EmptyStateProps` / `PageHeaderProps` 都要 `extends Omit<..., "title">`。
5. **tsconfig**：`paths` 必须配 `baseUrl: "."`，否则 `TS5090: Non-relative paths are not allowed`。
6. **本会话的沙箱**：工作目录在 agent-fusion，改 `C:\coding\AAA_Project\ui-hub` 需要 `sandbox_permissions: danger-full-access`（自动批准）。若接手会话的工作目录直接在 ui-hub，则不需要。
7. **Paseo 的浏览器能力**：`browser_list_hosts` 返回「No browser hosts are connected」，所以本会话用 `chrome.exe --headless=new --dump-dom` 做页面冒烟，而不是 Paseo 浏览器。Chrome 路径：`C:\Program Files\Google\Chrome\Application\chrome.exe`。
8. **`docs/design/_web-brief.md` 是废弃路径**：当初准备让网页版 Gemini 写 Phase 1，后由本会话直接完成；保留作参考，不要再照它派单。
9. **6 套主题里 `nocturne` 是唯一暗色**：它覆盖了全套 `success/warning/danger/info` 五件套；新增浅色主题别动这些键。
10. **未覆盖的风格类型**：品牌营销页、移动端/小程序（触控 44px 起）、打印讲义——需要按 `10-style-references.md` §4 新开参照，别硬套现有 6 套。
11. **`file://` 打不开文档站**：`index.html` 用 ES module，Chrome 对 `file://` 直接 CORS 拦截，页面空白。验收要走 http（`pnpm check:docs` 会自起静态服务器，或传线上 base）。
12. **`--dump-dom` 在重页面上会挂**：`#/verify` 一次性渲染 57 个 demo 时 `--dump-dom` + `--virtual-time-budget` 不返回；改用 CDP（`scripts/check-docs.mjs`：`Page.navigate` → `Runtime.evaluate`）。
13. **浮层没有 portal**：Tooltip / Popover / Drawer / Toast / Command 用 `position: fixed` 内联定位，不引入 `react-dom` portal，避免新增依赖；嵌套在 `overflow:hidden` 容器里时注意 z-index（`--uh-z-index-overlay/modal`）。
14. **tokens 自引用检查**：改 `build.mjs` / `tokens.json` 后跑 `pnpm check:tokens`（内含自引用扫描）；semantic 键不要和 primitive 生成出来的变量同名。
15. **glass 键的变量名**：`glass.spring.stiffness` → `--uh-glass-spring-stiffness`（点换横线）；新增任何 semantic 键必须同时进 `themeContract`，否则 `check-tokens` 报错。玻璃数值只能走 `getComputedStyle` 读 `--uh-glass-*`，不许在组件/shader 里写常量。
16. **组件 CSS 里的局部自定义属性**（`--uh-switch-w`、`--uh-slider-pct`、`--uh-seg-index` 等）由 TSX 的 `style` 注入，不是令牌；`check-tokens` 通过扫描 `.tsx` 里的 `--uh-*` 字面量放行它们。新加这类变量记得在 TSX 里出现，否则检查会报未定义。
17. **玻璃变体需要 ref 的组件必须 forwardRef**：`Card`/`Surface` 原先不是 forwardRef，Phase B 已改；加新组件带 `material` 时记得传 `composeRefs`。
18. **媒体兜底选择器特异性**：`ui-glass.css` 末尾的 `@media (prefers-reduced-transparency)` / `(forced-colors)` 规则必须带 `[data-material="glass"]`，否则被前面的 `.uh-glass.uh-btn[data-material="glass"]`（0,3,0）压掉，降级不生效（实测曾复现：背景仍是玻璃 tint）。新加玻璃组件时同选择器两边一起补。
19. **`--uh-glass` 核心层 z-index**：canvas 是 `z-index:-2`、`::before` 高光是 `z-index:-1`，依赖 `.uh-glass { isolation:isolate }` 把负层级压在组件背景之上、子内容之下；不要再给 `.uh-glass > *` 统一设 `position:relative`（会破坏内部绝对定位子元素）。
20. **玻璃上的 brand 文本对比度（Phase C 已解决）**：lumen 原 `--uh-brand` 叠玻璃底只有 3.85:1（console 4.13）→ 新增 `glass.brand`（`--uh-glass-brand`）第 9 键，六主题逐主题覆写（lumen `#0d7f6d` 4.70 / caliber `#1d4ed8` 6.30 / console `#1465e2` 4.70 / editorial `#b45309` 4.73 / nocturne `#5b8def` 4.79 / default `#2563eb` 4.98），非玻璃仍用 `--uh-brand`；`check-tokens` 已锁 ≥4.5:1，玻璃 CSS 不许出现裸 `var(--uh-brand)`，非玻璃 CSS 不许引用 `--uh-glass-*`，组件里不许按主题写分支。
21. **读 computed 样式前要等过渡**：`.uh-glass` 有 120ms 背景过渡，切换 `data-uh-theme` 后立刻 `getComputedStyle` 读到的是过渡起始值；CDP 探针/验收至少 `sleep(300+)` 再读（Phase C 探针曾因此误判 console 下 checkbox 颜色未变）。
22. **DropdownMenu 的 fixed 定位与视口夹紧**：菜单用 `useLayoutEffect` 读触发器 `getBoundingClientRect()` 与菜单自身尺寸，`align="end"` 右对齐、左右各留 8px、下方放不下且上方放得下时翻到上方，并在 `resize` / `scroll`（capture）重算；新增浮层组件照此办理，别只靠 `top: rect.bottom`。
23. **Checkbox / Select 与 `surface:false`**：`input`/`select` 是 void 元素不能塞 canvas，玻璃走纯 CSS（`useGlassMaterial({ surface: false })` → `data-glass-mode="css"`）；`Search` 的玻璃在 wrapper 上，玻璃勾选态用 `--uh-glass-brand`。
24. **测试复跑需要重开 headless Chrome**：`check-docs` 与探针会起独立 user-data-dir 的 headless Chrome，端口随机（9300+），跑完需等其 exit；远程验收走 `CHROME_PROXY=http://127.0.0.1:11080`。
25. **GitHub Pages 的 index 缓存**：`https://victory878.github.io/ui-hub/` 的 index 响应 `cache-control: max-age=600`，`pnpm deploy:pages` 刚推完的第一轮线上 `check:docs` 可能仍拿到旧 index（曾见 `verify total=57 registry=61` 失败）；等 1–2 分钟（或带 cache-bust 查询串重新取 index 确认资源 hash 已变）再跑线上验收。
26. **`WEBGL_lose_context` 扩展必须在上下文丢失前取**（Phase E 更正 Phase D）：上下文丢失后 `getExtension('WEBGL_lose_context')` 返回 `null`，所以「丢失后再调 `restoreContext()`」实际什么都没做，Phase D 的「restore 不恢复 = 已知限制」是探针 bug。正确做法：lose 前把扩展对象存进数组，restore 时用存下的对象。修正后 headless 与真 GPU 都能 `webglcontextlost → webglcontextrestored` 并回到 webgl。另：渲染器 glCanvas 是 detached 画布，与恢复无关（已单独验证 detached 也能恢复）；`__glassGls` 里的 1×1 探测上下文要排除（`__renderGls()` 只挑尺寸 >1px 的渲染器共享 context）。
27. **压测 bench 必须自己引 tokens.css / themes.css**（Phase E 更正 Phase D）：`perf-glass.mjs` 的 bench TSX 早先只引了 `@ui-hub/core/glass.css` 与 `@ui-hub/ui`，漏了 `@ui-hub/tokens/tokens.css`、`themes.css` → `--uh-glass-frost` 等全部未定义 → `backdrop-filter: blur(var(--uh-glass-frost))` 整条声明失效（computed `none`），Phase D 的 CSS 回退数字是「无模糊」口径（偏乐观）。已补引；修正后 headless（SwiftShader）长列表 400 层 blur 只有 3–4 fps（p50 约 347–361ms），multi 仍 112–121 fps——所以 headless 数字更不能当弱端真机结论，真机/低端机另开卡实测。
28. **长列表渲染数**：400 个 `.uh-glass` 节点里只有 ≤2 个拿 canvas（其余 CSS via 预算），`useGlassMaterial` 对每个 glass 节点都会 acquire 再立刻拿到 `budget` 回落 css——`acquire` 失败句柄是便宜的，但节点量很大时仍建议业务侧分页/虚拟化，不要一屏几千个玻璃面。
29. **`--gpu` 压测口径**：`node scripts/perf-glass.mjs --gpu` 起非 headless Chrome + 真实 GPU（独立 `--user-data-dir`、随机端口、不加 `--headless`/`--disable-gpu`；窗口 1280×800、`--force-device-scale-factor=1`、禁止后台节流）；本机混合显卡上 Chrome 默认报 **Intel UHD Graphics（ANGLE D3D11）** 而不是 GTX 1660 Ti（`--force_high_performance_gpu` 未试）；屏幕 144Hz（p50≈6.9ms）不是真机 60Hz；数值只能当「本机真 GPU 参考」，不能外推弱端真机。
30. **`Runtime.evaluate` 长 Promise 偶发 `Promise was collected`**：把 rAF 统计的 Promise 先挂到 `window.__benchRun`，再 `Runtime.evaluate(awaitPromise)` 读它；别把长跑 Promise 内联在单次 evaluate 里。另：`--gpu` 偶发单次 300–700ms 帧尖刺（跑几轮里只出现一次），看稳态 p95 与掉帧率，别把单次 max 当稳态。
31. **真 GPU restore 复验结果（2027-01-02）**：`loseContext()` → 19 面全 css、canvas 0、`{lost:true,available:false,surfaces:0}`；`restoreContext()` → ~1.0s 后 `webglcontextrestored`、回到 `webgl 2 / css 17`、canvas 重建、`available=true`。探针脚本改动见 `scripts/perf-glass.mjs`（`runRestoreScenario`），复现命令见 §1.10。
32. **Phase E 无代码修改**：只改了 `scripts/perf-glass.mjs`（`--gpu`/`--out`/bench 引 tokens/统计/restore 探针）与文档，故未 deploy（gh-pages `2fa18cc`）；pure docs 的提交仍要过 `pnpm check` / `typecheck` / `build` / `check:docs`。
33. **混显机器 Chrome 默认走核显**（Phase H）：本机 Intel UHD + GTX 1660 Ti，Chrome 121 默认选 `ANGLE (Intel, Intel(R) UHD Graphics) D3D11`；`--force_high_performance_gpu` 确实能切到 `ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti) D3D11`，不用改系统设置。**判定是否换卡只看 `UNMASKED_RENDERER_WEBGL`**，别凭 flag 猜。`perf-glass.mjs` 用 `--chrome-flag=--force_high_performance_gpu` 透传。
34. **跨显卡的 fps 不能直接横比**（Phase H）：A 组（Intel UHD）p50 6.9–7.0ms（≈144Hz 节奏），B 组（GTX 1660 Ti）p50 8.0ms（≈125Hz 节奏），B 的 fps 124–125 是刷新节奏不是上限；比较看 p95 / 掉帧率。A 组 p95 最差 14.0ms、掉帧率最高 0.52% → 未触发「差 >7ms / ≥2×」判据，默认选卡不算问题。
35. **`--chrome-flag` 只给 `--gpu` 实例**（Phase H）：`scripts/perf-glass.mjs` 的 `--chrome-flag <flag>` 可重复/支持 `=` 写法，追加在 `--user-data-dir` 之后、`about:blank` 之前；报告顶层 `extraFlags` 记录实际传入值。默认（无该参数）与之前完全一致。
36. **CDP 模拟的 `deviceMemory` / `hardwareConcurrency` 只是 JS 读数**（Phase F）：靠 `Page.addScriptToEvaluateOnNewDocument` 覆盖 `Navigator.prototype`，不真的改内存/核数；换档要先 `removeScriptToEvaluateOnNewDocument`，否则上一档的 getter 会残留。三档（hw=2）都会先被 `decideGlass` 的 `hardwareConcurrency<4` 拦到 CSS，测不到「webgl + CSS 混合」的弱端路径。
37. **模拟档 ≠ 真机**（Phase F）：`12-liquid-glass.md` 附录 D 的数字全部是 CDP 模拟（headless SwiftShader 与 Intel UHD 真 GPU），不得写成或外推到「低端手机实测」；真机接入模板在附录 D §14.6（adb forward + chrome://inspect），本轮未执行。
38. **别用 PowerShell 写 UTF-8 源文件**（Phase G 踩坑）：`Set-Content -Encoding utf8`（Windows PowerShell 5）会写 BOM 并把内容变成 mojibake，`edit` 就再也找不到 `old_string`。改源文件只用 `edit` / `write` / node 脚本；坏了就 `git checkout -- <file>` 回到 HEAD 再来，PowerShell 里 `Get-Content` 显示乱码往往只是控制台编码。
39. **headless 空闲时 `requestAnimationFrame` 不跑**（Phase G）：`IntersectionObserver` 回调若只 `schedule()` 到 rAF，无头静置页面里预算判断不会触发，`#/verify` 首屏一直是全 flat。`glass-budget.ts` 在 IO 回调里直接 `applyBudget()`（IO 回调本身按帧批），登记/注销才走 rAF 合并。探针在无头里测首屏时要先触发一次滚动/交互。
40. **headless SwiftShader 下「滚动 + backdrop-filter」每帧约 +14ms**（Phase G）：只要有 1 个可见模糊面（`blurredRects: button 44×28`）就会把 400 面长列表从 85 fps 拖到 45–50 fps；预算 0 + `.uh-glass--flat`（同时去 `box-shadow` / `transition` / `::before`）才回到 86.6 fps。所以弱端降级档（`cssBlurBudgetWeak`）为 0；真 GPU 与多玻璃 non-scroll 场景并不慢，保留 12。
41. **`.uh-glass--flat` 要 `!important`**：`.uh-glass` 的核心层规则与 `ui-glass.css` 的 `[data-material="glass"]` 规则特异性更高（0,3,0 级别），flat 态不加重写会被压掉、模糊还在。新增玻璃组件时 flat 规则用 `.uh-glass--flat` 的 `!important` 版本来兜，不要只写低特异性选择器。
42. **预算顺序抖动与 `#/verify`**：模糊面按登记顺序取前 N 个，滚动时进入视口的新面会挤掉旧面，存在确定性切换（§15.5 已知代价）。另外 baseline（有 webgl2）在 headless SwiftShader 下 long 仍是 4.2 fps（预算 12 保留，属软件光栅现象），不属于验收红线，别当回归。
43. **headful `--gpu` 窗口被遮挡 → 压测卡死（Phase I 修）**：Chrome 遮挡检测把 `document.visibilityState` 置 `hidden` → rAF 停摆 → bench Promise 不 resolve。已加 `--disable-features=CalculateNativeWinOcclusion` + 每轮 `Page.bringToFront` 等可见 + `window.__benchRun` 超时（超时轮记 `report.timeouts`）。再遇到长时间不出数，先查 `visibilityState`。
44. **headless SwiftShader 同配置跨时段 ±20–40%**：同一配置（预算 12 + simple）页面 `stats` 完全一致下 fps 可 5.1 → 6.0；跨会话相位对比不可靠，结论只在同会话 5 轮配对比较（§17.4）。单轮数值不进结论表。
45. **Phase G 的「弱端预算 0」依据已被 Phase I 取代**：0 是在 headless SwiftShader 下调出来的；真 GPU 参照（mem4/hw2/DPR2/CPU 4×）下预算 1 五轮达标（p95 14.0 / 掉帧 ≤0.78%）→ `cssBlurBudgetWeak = 1`。§15.3 / 坑 40 留作历史，不再作为阈值依据。
46. **`--budget` 只是 bench 页运行时改写**：`(GLASS_LIMITS as any).cssBlurBudget = cssBlurBudgetWeak = b`，不改源码；结论落地前必须真的改 `glass.ts` + `registry`（`check-registry` 会正则比对 `glass.ts: GLASS_LIMITS` 与 `registry limits`）。**Phase I 的临时产物（`scripts/.i-*.json`、`.i-*.mjs`、`.i-*.cjs`、`.i-*.log`、`apps/docs/bench-perf*`、`apps/docs/dist-bench-perf`、`%TEMP%\uihub-perf-*`）已清。**
47. **`#/motion` 原本就有（Phase J）**：`App.tsx` 的 `Motion()` 早就挂了 `#/motion`（动效 token 表）。动效库**没有另起路由**，而是把 `MotionGallery` 加到该页顶部、保留原 token 表与约定（避免两个 motion 路由/侧栏同名冲突）。
48. **抖音站内搜索页不支持 HEAD**：`www.douyin.com/search/<encoded>?type=user` 对 HEAD 恒返回 404（GET 200）。`scripts/check-links.mjs` 的策略是 HEAD 失败或不 <400 就 GET 兜底并记录方式分布；别看到 HEAD 404 就当死链。另：偶发 `fetch failed`，脚本已做 3 次退避重试（1.2s / 2.4s）。
49. **动效库的 reduced-motion 写法要「默认态即终态」**（Phase J）：`MotionGallery.tsx` 每条 CSS 把 `animation` / `transition` 只放在 `@media (prefers-reduced-motion: no-preference)` 块里，不写 `!important` 时长兜底；JS 参与的（磁吸 `mousemove`、滚动显现 `IntersectionObserver`、整页翻页叠页）先 `matchMedia("(prefers-reduced-motion: reduce)")` 判断直接跳过。注意 `ui.css` 的全局 reduce 兜底只压到 1ms 而不是「无动画」，`@keyframes` 若写在外面 reduce 下仍会闪一帧。
50. **`check-docs.mjs` 的断言挂在 `document` 属性上**（Phase J）：动效库卡片用 `data-motion-id` / `data-motion-stage`、元信息 `<dt>` 文本（何时用 / 别用 / reduced-motion / 来源）、友链用 `#links-groups` / `data-link-group` / `.links-card__name|__note`。改 DOM 结构时同步 `scripts/check-docs.mjs` 的断言，否则本地过、线上挂。

---

## 6. 下一步建议（给接手的人）

1. **先跑一遍验证**（`pnpm install && pnpm check && pnpm typecheck && pnpm build`，再 `pnpm dev` 开 http://localhost:5175）确认现状。
2. **液态玻璃按 `12-liquid-glass.md` §9 继续**：Phase A（§1.5 + §1.6）、Phase B（§1.7）、Phase C（§1.8）、Phase D（§1.9，压测 + 清点）、Phase E（§1.10，真 GPU 压测 + restore 复验）、Phase F（§1.11，弱端模拟档 + 边界声明）、Phase G（§1.12，CSS 玻璃表面数量预算）、Phase H（§1.13，混显独显对照）、Phase I（§1.14，数据质量加固 + 阈值重定 + 接入指南）**全部完成**，61/61 beta，线上为 Phase I 版本（线上 69 路由 0 失败）。剩余：`docs/design/12-liquid-glass.md` 记有名录的 DateReel / sweepPage / Badge 折射不做；真手机实测另开卡；Phase 3 迁移。`NOTICE` 与 `third_party/liquid-glass/LICENSE` 已在库。
3. **`_inventory-mtc.json` 仍未产出**（B 套 29 个 `Mtc*` 逐组件 props），是 Phase 3 迁移的硬前置。
4. 做 mtc 替换时严格按 `08-migration-mtc.md` 的 M0→M4，**先切片（sandbox 页群）再铺开**，每步留对照证据；不要一次全量替换。
5. commit/push 与 `pnpm deploy:pages` 必须等 nb master 拍板。

---

## 7. 关键文件路径清单（全在 `C:\coding\AAA_Project\ui-hub\`）

**根**
- `PROJECT_PLAN.md` · `AGENTS.md` · `TEAM.md` · `NOTICE` · `package.json` · `pnpm-workspace.yaml` · `tsconfig.base.json` · `.gitignore` · `third_party/liquid-glass/LICENSE`

**文档**
- `docs/HANDOFF.md`（本文）
- `docs/design/00-charter.md` · `01-inventory.md` · `02-tokens.md` · `03-theme.md` · `04-layers.md` · `05-api-conventions.md` · `06-registry-docs.md` · `07-naming-dialogue.md` · `08-migration-mtc.md` · `09-governance.md` · `10-style-references.md` · `11-motion.md` · `12-liquid-glass.md` · `13-glass-adoption.md`（接入指南：装包/引令牌/开 glass 变体/性能/降级/无障碍/MIT） · `_web-brief.md`

**tokens**
- `packages/tokens/tokens.json` · `packages/tokens/build.mjs` · `packages/tokens/package.json` · `packages/tokens/dist/{tokens.css,themes.css,manifest.json}`（生成物）

**core**
- `packages/core/src/{cn.ts,Slot.tsx,useControllableState.ts,spring.ts,glass.ts,glass-renderer.ts,glass-budget.ts,glass.css,index.ts}` · `packages/core/package.json`

**ui**
- `packages/ui/src/index.ts` · `packages/ui/src/{ui.css,ui-ext.css,ui-glass.css}` · `packages/ui/src/components/{Button.tsx,Input.tsx,Badge.tsx,Layout.tsx,Feedback.tsx,Dialog.tsx,FormControl.tsx,Avatar.tsx,Overlay.tsx,Toast.tsx,Command.tsx,Data.tsx,Nav.tsx,DropdownMenu.tsx,glass-material.ts,GlassTabBar.tsx,GlassSlideToConfirm.tsx,GlassActionButton.tsx}` · `packages/ui/package.json`

**patterns**
- `packages/patterns/src/{index.tsx,patterns.css,patterns-ext.css,shell.tsx,metrics.tsx,states.tsx}` · `packages/patterns/package.json`

**docs 站**
- `apps/docs/index.html` · `apps/docs/vite.config.ts` · `apps/docs/package.json` · `apps/docs/src/{main.tsx,App.tsx,demos.tsx,demos-extra.tsx,demos-glass.tsx,GlassLab.tsx,MotionGallery.tsx,LinksPage.tsx,links-data.ts,docs.css,ia.json}`

**脚本**
- `scripts/deploy-pages.mjs`（gh-pages 发布）· `scripts/check-docs.mjs`（CDP 路由验收）· `scripts/check-tokens.mjs` · `scripts/check-themes.mjs` · `scripts/check-layers.mjs` · `scripts/check-registry.mjs`（`pnpm check`）· `scripts/check-links.mjs`（`pnpm check:links`，友链查活链）· `scripts/perf-glass.mjs`（液态玻璃压测，`pnpm perf:glass`；`--gpu` 真 GPU + restore 复验，`--out` 写盘）
- `.agents/memory/reports/REQ-20270102-02-phase-e-glass.md`（Phase E 确认卡，§1.10 依据）
- `.agents/memory/reports/REQ-20270102-03-phase-f-weak-device.md`（Phase F 确认卡，§1.11 依据）
- `.agents/memory/reports/REQ-20270102-04-phase-g-blur-budget.md`（Phase G 确认卡，§1.12 依据）
- `.agents/memory/reports/REQ-20270102-05-phase-h-highperf-gpu.md`（Phase H 确认卡，§1.13 依据）
- `.agents/memory/reports/REQ-20270102-06-phase-i-data-quality.md`（Phase I 确认卡，§1.14 依据）
- `.agents/memory/reports/REQ-20270102-07-phase-j-motion-links.md`（Phase J 确认卡，§1.15 依据）

**注册表**
- `registry/components.json`（61 条，全 beta；含 `materialContract.glass` Phase A/B/C + `phaseG` 预算契约与 `limits.cssBlurBudget`/`cssBlurBudgetWeak`）

**被迁移对象（只读，Phase 3 才动）**
- `C:\coding\AAA_Project\math-teacher-clean\app-frontend\src\components\ui\`
- `C:\coding\AAA_Project\math-teacher-clean\app-frontend\src\mtc-design-system\`
- `C:\coding\AAA_Project\math-teacher-clean\app-frontend\src\design-system\`
- `C:\coding\AAA_Project\math-teacher-clean\app-style\`
- `C:\coding\AAA_Project\math-teacher-clean\app-admin\src\`（27 个 tsx，试点入口 `app-admin\src\admin\sandbox\SandboxPage.tsx`）
- `C:\coding\AAA_Project\math-teacher-clean\app-docs\`（零依赖静态站生成器 `src/generate.mjs`）

**未搬入任何东西**：已扫描 `C:\coding\AAA_Project\agent-fusion`，没有任何 ui-hub 的草稿/脚本/临时产物（只有 Paseo 数据库与日志里出现过 ui-hub 字样，不属于项目资产）。故本次交接**没有文件搬迁**。

---

## 8. 会话史（为什么是这样）

- 用户给两条抖音（AI 浏览器；UI 参考站）→ 先评估 Lightpanda（结论：暂不接入，触发条件写在 `~/.agents/learning/inbox.md`）。
- 用户指出真正要的是：**组件库 + 组件文档站 + 前端「语言」**，且**不只 MTC，要跨项目总站**，MTC 试点。
- 原计划用 Gemini 写 Phase 1：三次派单全失败（antigravity API key 免费额度 0 / 20 请求一天用完；opencode-go 模型未开通 403；thinking 参数 400）。用户说「你直接去帮我做」→ 本会话直接写完 Phase 1。
- 用户「按推荐来」→ 本会话建 workspace + 4 个包 + 文档站 + 6 套风格参照。
- 用户「可以，然后补吧，顺便把动效也融入进来」→ 补齐 33 个 draft 组件（57/57 beta）+ 动效 token/样式/文档 + `check-docs.mjs`，上云验收 64 路由 0 失败。
- 抖音液态玻璃研究落 `12-liquid-glass.md`；nb master 按序拍板三项 → Phase A tokens（`fe8385b`）→ core + 调试台 + MIT 署名（`0617e40`），上云 65 路由 0 失败。
- nb master 对 Phase B 确认卡（REQ-20270101-01 v2）回「可以」→ 第一梯队 8 个 `material="glass"` 变体 + 3 个独立玻璃组件，60/60 beta；`pnpm check/typecheck/build/check:docs` 全过（68 路由 0 失败）；按确认卡**不自动 deploy**，线上仍是 Phase A 版本。
- nb master 对 Phase C 确认卡（REQ-20270101-02 v2，口径「2再1」）放行 → `glass.brand` 第 9 键 + 第二梯队 6 个（Checkbox / Select / Search / Toast / ButtonGroup + 新 DropdownMenu），61/61 beta；`pnpm check/typecheck/build/check:docs` 全过（69 路由 0 失败）；按确认卡 commit/push 后 `pnpm deploy:pages` 上云并线上复验（见更新注记）。
- nb master 对 Phase D 确认卡（REQ-20270102-01 v2）回「继续」→ CDP 模拟低端机 + 200 项长列表压测（400 玻璃面只起 2 个 canvas；低端档全 css）+ 61 组件玻璃清单（15 玻璃 / 46 不纳入 / 0 漏 demo / 0 错配）；无红线超限 → 无代码修改，报告与清单进 `12-liquid-glass.md` 附录 A/B；按确认卡口径纯文档不 deploy。
- nb master 对「停还是开 Phase E」回「整」→ Phase E 确认卡（REQ-20270102-02 v1）CONFIRMED：`perf-glass.mjs` 加 `--gpu` 非 headless 真 GPU（Intel UHD · 144Hz）测得 gpu-css long 91–97 fps / p95 14ms / 掉帧 0%、multi 125–144 fps；修正 bench 漏引 tokens.css 与 restore 扩展获取顺序两个探针 bug 后，真 GPU 与 headless 的 `loseContext → restoreContext` 均恢复正常（`webglcontextrestored` → webgl 2 / css 17 / canvas 重建）；headless 修正后长列表 3–4 fps 说明 SwiftShader 不可用于 CSS 模糊评估；无 core 缺陷、无代码修改 → 纯文档/脚本不 deploy（gh-pages 仍 `2fa18cc`）。
- nb master 对三张观察项回「全开」→ 三张 CONFIRMED，按 H→F→G 执行：Phase H（`--force_high_performance_gpu` 生效到 GTX 1660 Ti，B 组 p95 8.1ms / 掉帧 0%，默认选卡不算问题，`3c51e95`）→ Phase F（弱端模拟三档 + 边界声明，`fbfd877`）→ Phase G（CSS 玻璃表面数量预算 `glass-budget.ts` + `.uh-glass--flat` + 弱端预算 0，lowend long 400 面从 4.1 fps 提到 86.6 fps / p95 20.8ms / 掉帧 1.57%，真 GPU 无回归；`aa6b1e5`，`pnpm deploy:pages` → gh-pages `f419080`，线上 69 路由 0 失败）。
- 2027-01-02 Phase I（REQ-20270102-06 v1 CONFIRMED，§1.14）：5 轮统计加固（真 GPU mem4 参照下 `cssBlurBudgetWeak` 0 → 1，预算 1 五轮 p95 14.0ms / 掉帧 ≤0.78%；2×2 归因 headless 样式 ≈55% / 预算 ≈45%、真 GPU 样式无影响；漂移 +24% 定为代码变化 ×1.94 + SwiftShader 跨会话 ±20–40% 波动）；新增接入指南 `13-glass-adoption.md`；修复 headful 遮挡卡死（`CalculateNativeWinOcclusion` + bringToFront + 超时）。
- 2027-01-02 Phase J（REQ-20270102-07 v2 CONFIRMED，§1.15）：nb master「抖音上的动效都偷过来呀…同时你也可以挂个友链过来」→ 拍板「抖音动效只用笔记归纳、友链独立页、8–12 条、闭源自写实现」；`#/motion` 顶部加 12 条动效库（玻璃 5 / 开源自写 5 / 抖音笔记 2）+ 新路由 `#/links`（5 组 57 条友链，底稿 `10-style-references.md` §5 + 抖音关注分组 8 位）；`scripts/check-links.mjs` 查活链 57 条 0 死链；`check-docs.mjs` 加 motion/links 断言（72 路由 0 failed）。
