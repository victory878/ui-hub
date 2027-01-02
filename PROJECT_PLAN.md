# PROJECT_PLAN — ui-hub（前端总站）

**一句话定位**：跨项目前端资产的唯一真相源与集中管理站——组件规则先定好、各项目用主题变形、文档站即总站。

## 已实现（带证据）
- 2027-01-01：立项。目录 `C:\coding\AAA_Project\ui-hub`，`git init`；本文件 + `AGENTS.md` + `TEAM.md`。
- 2027-01-01：Paseo 工作区「前端总站 ui-hub」已建（local 隔离）。
- 2027-01-01：**Phase 1 设计包已产出**（由本工作区直接撰写，未用 Gemini——三次派单 quota/权限失败后改由己方落笔）：
  - `docs/design/00-charter.md` 立项与成功标准
  - `docs/design/01-inventory.md` mtc 四套资产盘点 + 重复项 + 问题清单
  - `docs/design/02-tokens.md` 三层令牌（primitive → semantic → component）
  - `docs/design/03-theme.md` 主题机制（token 覆盖，不改组件）
  - `docs/design/04-layers.md` 分层与目录结构
  - `docs/design/05-api-conventions.md` 组件 API 约定与冲突口径
  - `docs/design/06-registry-docs.md` 注册表 schema + 文档站 IA
  - `docs/design/07-naming-dialogue.md` UI 命名语言 `区域.组件.变体` + 对话句式 + `?inspect=1`
  - `docs/design/08-migration-mtc.md` mtc 迁移映射与 M0–M4 步骤
  - `docs/design/09-governance.md` 治理
  - `packages/tokens/tokens.json`（三主题：default / lumen / caliber）
  - `registry/components.json`（57 个组件条目）
  - `apps/docs/src/ia.json`（7 组导航 + 同义词表）
  - 校验：三个 JSON 解析通过；57 个 id 无重复、registry 与 ia 双向一致；`themeContract`/主题 overrides 键全在 semantic 中；zh 无重复。
  - `docs/design/_web-brief.md` 为网页版 Gemini 的粘贴用任务书（未用）。

- 2027-01-01：**Phase 2 首版可跑**（pnpm workspaces，自研 + @radix-ui/react-dialog，Vite 文档站，默认 lumen）：
  - `packages/tokens/`：`tokens.json`（74 semantic；主题扩到 **6 套参照** default / lumen / caliber / console / editorial / nocturne）+ `build.mjs` → `dist/tokens.css`（103 primitive）、`dist/themes.css`（6 theme 块 + 3 density 块）、`dist/manifest.json`。
  - `packages/core/`：`cn.ts`、`Slot.tsx`（asChild + mergeProps/mergeRefs/withDataAttributes）、`useControllableState.ts`。
  - `packages/ui/`：`Button.tsx`（Button / IconButton）、`Input.tsx`（Input / Textarea / Select / Field）、`Badge.tsx`（Badge / Tag / StatusBadge）、`Layout.tsx`（Surface / Card / Stack / Row / Divider）、`Feedback.tsx`（Spinner / Skeleton / Alert / EmptyState）、`Dialog.tsx`（Radix Dialog 封装）、`ui.css`。
  - `packages/patterns/`：`index.tsx`（PageHeader / FilterBar / FilterItem / Toolbar / DataTable<T> / BulkBar）、`patterns.css`。
  - `apps/docs/`：Vite React 站（端口 5175）——hash 路由 `#/`、`#/themes`（6 参照并排）、`#/tokens`、`#/lexicon`、`#/migrate`、`#/components/<slug>`（demo + props 表 + 源码路径）；顶栏主题/密度切换、侧栏来自 `ia.json`、标注模式 `?inspect=1`。21 个已实现组件有 demo。
  - `registry/components.json`：24 个组件标 beta 并指向源文件，其余 33 个 draft；`docs/design/10-style-references.md` 风格参照库（6 参照对比 + 找新参考流程 + 外部参照源）。
  - 验证：`pnpm install` ✔；`pnpm typecheck` ✔（0 error）；`pnpm build` ✔（vite 110 modules / css 24.77kB / js 337.34kB）。
- 2027-01-01：**上云（GitHub Pages）**：
  - GitHub 仓库 `victory878/ui-hub`（public）已建并推送 `master`（首提交 `66e4ba6`，52 文件）。
  - 站点：<https://victory878.github.io/ui-hub/>，由 `gh-pages` 分支（根目录 = `apps/docs/dist`）发布；Pages 源已切为 legacy + gh-pages。
  - 发布脚本 `scripts/deploy-pages.mjs`（`pnpm deploy:pages`）：构建 → 用临时 index 把 dist 写成单提交 → 强推 `gh-pages`。不用 GitHub Actions（gh CLI token 无 `workflow` scope）。
  - `apps/docs/vite.config.ts` 加 `base: "./"` 适配子路径；新增 `README.md`。
  - 验证：`https://victory878.github.io/ui-hub/` HTTP 200；`./assets/index-DJglKHFe.js`（337341B）与 `./assets/index-CmqmrE_u.css`（24770B）均 200；无头 Chrome 打开 `#/themes` 命中 lumen/caliber/console/editorial/nocturne 与 `data-slot="button"`。

## 进行中
- **Phase J 动效库 + 友链页（2027-01-02，REQ-20270102-07）**：`#/motion` 顶部加 12 条动效库（`MotionGallery.tsx`：玻璃行为 5 / 开源同款自写 5 / 抖音笔记 2，全部 token 时长曲线 + reduced-motion 停终态 + 可看源码 + 来源许可）+ 新路由 `#/links`（`LinksPage.tsx` / `links-data.ts`：5 组 57 条：抖音 UI/UX 关注 8 / 开源动效库 16 / 设计灵感站 6 / 主题与设计系统参照 14 / 速查工具 13）；`scripts/check-links.mjs`（`pnpm check:links`）HEAD→GET 兜底查活链 57 条 0 死链；`check-docs.mjs` 加动效库与友链断言（72 路由 0 failed）。规则写入 `11-motion.md` §5 与 `10-style-references.md` §5.1。
- **正式交接已写**：`docs/HANDOFF.md`（自包含，含验证证据 / 待办 / 决策 / 已知问题 / 文件清单）。接手会话从 `docs/HANDOFF.md` + 本文件开始读。
- **液态玻璃**：**Phase A–I 全部完成**（A：tokens 九键 + 六主题覆盖 + 四 check + `packages/core` 弹簧闭式解 / WebGL2 渲染器 / 能力检测 / CSS 回退 + `#/glass` 调试台 + MIT 署名；B：第一梯队 8 个 `material="glass"` 变体 + 3 个独立玻璃组件 GlassTabBar / GlassSlideToConfirm / GlassActionButton，registry 60/60 beta；C：`glass.brand` 第 9 键 + 六主题逐主题覆盖（玻璃表层 ≥4.5:1）+ 第二梯队 6 个，registry 61/61 beta；D：CDP 模拟低端机 + 200 项长列表压测 + 61 组件清点（15 玻璃 / 46 不纳入 / 0 漏 demo / 0 错配）；E：真 GPU 非 headless 压测 + `restoreContext()` 复验通过 + 更正 Phase D 两处探针口径；F：弱端模拟三档 mem1/mem2/mem4 + 边界声明，见 §14 附录 D / HANDOFF §1.11；H：混显独显对照 `--force_high_performance_gpu`（flag 生效 → GTX 1660 Ti），默认选卡不算问题，见 §16 附录 F / HANDOFF §1.13；**G：CSS 玻璃表面数量预算** —— `GLASS_LIMITS.cssBlurBudget 12`、`glass-budget.ts`（IntersectionObserver 视口可见集、登记顺序、`.uh-glass--flat`）、`effectiveGlassBlurBudget`；headless lowend long 400 面 4.1 → **86.6 fps / p95 20.8ms / 掉帧 1.57%**，报告见 §15 附录 E / HANDOFF §1.12；**I：数据质量加固** —— 每工况 5 轮 median/min/max/std（`--rounds` / `--budget` / `--flat-style`）、真 GPU 参照（mem4/hw2/DPR2/CPU 4×）long 400 面预算 1 → **107.7 fps / p95 14.0ms / 掉帧 ≤0.78%（5/5 达标）** → `cssBlurBudgetWeak` 0 → **1**、2×2 归因（headless 样式 ≈55% / 预算 ≈45%，真 GPU 样式无影响）、漂移 +24% 解释、接入指南 `docs/design/13-glass-adoption.md`，报告见 §17 附录 G / HANDOFF §1.14）。
- Phase 2 收尾待办：`docs/design/_inventory-mtc.json`（B 套 29 个 Mtc* 逐组件 props，Phase 3 用）；docs 站只做过 preview + 无头 CDP 验收，没做 dev 长跑目检。
- Phase A/B/C 改动已提交推送（`fe8385b`、`0617e40`、`eae1078`、`bd5f0d8`），Phase C 收尾 `pnpm deploy:pages`（gh-pages `2fa18cc`）；Phase D（`6d58bea`、`a090f2b`）与 Phase E（`2ec6278`、`dd5c5fd`、`f759cae`）为纯文档/脚本，只 commit/push 不 deploy；Phase H `3c51e95`、Phase F `fbfd877` 亦不 deploy；**Phase G 有 core 改动 → commit/push 后 `pnpm deploy:pages` 并线上验收**（master `aa6b1e5`，gh-pages `f419080`）；**Phase I 改 core 阈值（`cssBlurBudgetWeak` → 1）→ 已 deploy**（master `12cd321`，gh-pages `6435c7c`，线上 69 路由 0 failed）。

## 下一步
- 动效库验收后扩量（首批 12 条；候选：磁力光标 / 折叠手风琴 / 分栏视差 / 玻璃拖拽排序），新条目按 `11-motion.md` §5 规则加。
- 友链维护：每轮新参考站入库后跑 `pnpm check:links`，死链改 `apps/docs/src/links-data.ts`。- 液态玻璃三张观察卡（nb master「全开」，均已 CONFIRMED 并完成：REQ-20270102-03 Phase F、REQ-20270102-05 Phase H、REQ-20270102-04 Phase G）。`docs/design/12-liquid-glass.md` 记有名录的 DateReel / sweepPage / Badge 折射不做；另开卡候选：真手机 / 低端真机实测、`#/verify` 滚动时模糊面切换的视觉抖动治理。
- `_inventory-mtc.json`（Phase 3 硬前置）。
- Phase 3 mtc 试点切片：先 `app-admin` 的 `sandbox` + workbench 两页群，再铺开（严格按 `08-migration-mtc.md` M0→M4）。
- Phase 4 删旧：mtc 内 `components/ui`、`mtc-design-system`、`design-system`、`app-style` 下线并记 deprecation 映射（打 tag `pre-uihub-delete`）。
- Phase 5 其它项目接入（ldr / music-study / 新项目模板）。

## 未来计划
- CLI：`ui-hub add <component>` / `ui-hub theme init`。
- 主题游乐场（token 调参 → 导出 theme 文件）。
- 视觉回归（每个组件 demo 截图快照）与草稿/稳定状态流转。
- UI 命名语言接进 Paseo 的 UI 对话（`?inspect` 标注模式）。

## 关键决策与边界
- 组件层用 React + TypeScript + CSS 变量（不锁 Tailwind 类名在组件公共 API 上）。
- 主题 = token 覆盖，不是组件变体分支。
- 文档站是「总站」本体：目录 + 可交互 demo + 注册表可视化。
- 项目不拥有组件实现；项目只拥有页面组合 + 主题文件。
- 分层：`pages → patterns → ui → core → tokens`，只向下。
- 边界：不承接业务数据逻辑；不接管 mtc 的页面路由。

## 真相源入口
- 交接文档：`docs/HANDOFF.md`
- 设计文档：`docs/design/00–13`（12 = 液态玻璃研究，13 = 玻璃接入指南）
- 组件注册表：`registry/components.json`
- 令牌：`packages/tokens/tokens.json`
- 文档站导航：`apps/docs/src/ia.json`
- 全局规则：`~/.agents/AGENTS.md`

## 更新日志
- 2027-01-01 立项，建仓、建 Paseo 工作区，派 Phase 1 设计（Gemini 三次派单失败：429 额度 0 / 403 模型未开 / 503 high demand）。
- 2027-01-01 改用网页版 Gemini 任务书 `docs/design/_web-brief.md`；用户改口「你直接去帮我做」后，本会话直接产出 Phase 1 全包（10 md + 3 JSON）并校验通过。
- 2027-01-01 nb master「按推荐来」：建 pnpm 工作区 + tokens 生成器 + core/ui/patterns 首版 + Vite 文档站；主题扩 6 套参照并写 `10-style-references.md`；typecheck/build 通过。
- 2027-01-01 nb master 指示后续工作全部落在 ui-hub 工作区；写 `docs/HANDOFF.md` 并同步本文件；已扫描 agent-fusion，无 ui-hub 残留草稿需搬迁（零搬迁）。
- 2027-01-01 nb master 指示上云：建 GitHub public 仓库 `victory878/ui-hub`、推送 `master`、发布 `gh-pages`、Pages 上线 <https://victory878.github.io/ui-hub/>；补 `README.md`、`scripts/deploy-pages.mjs`、`base: "./"`；交接子 agent `1f507fe0-…` 已归档。
- 2027-01-01 **液态玻璃 Phase A（tokens 底座）**：8 个 `glass.*` semantic + 六主题覆盖 + 四个 check 脚本（`pnpm check`）+ registry `materialContract.glass`；`pnpm tokens` → 106 primitive / 85 semantic；`pnpm check`、`typecheck`、`build`、`check:docs` 全过；已按 nb master 拍板提交推送（fe8385b）。
- 2027-01-01 **组件补齐 24 → 57（全部 beta）+ 动效融入**（nb master「可以，然后补吧，顺便把动效也融入进来」）：
  - ui 新增 `FormControl.tsx`（Checkbox / Switch / RadioGroup / Radio / Segmented / Slider / Progress）、`Avatar.tsx`（Avatar / AvatarGroup）、`Overlay.tsx`（Tooltip / Popover / Drawer / usePresence）、`Toast.tsx`（ToastProvider / Toaster / useToast）、`Command.tsx`、`Data.tsx`（Grid / Pagination / Tree / Timeline / SourceBadge）、`Nav.tsx`（Tabs* / Breadcrumb）；样式新文件 `packages/ui/src/ui-ext.css`（只用 `--uh-*`，含 keyframes 与 prefers-reduced-motion 兜底）。
  - patterns 新增 `shell.tsx`（Sidebar / Topbar / AppShell）、`metrics.tsx`（Kpi / StatCard / ReadoutStrip / Section / Toc）、`states.tsx`（PageState / ConfirmDialog / Detail / FormShell / Queue / WorkbenchPanel）+ `patterns-ext.css`，`index.tsx` re-export。
  - 动效：`packages/tokens/tokens.json` 增 `instant`/`xslow`、`ease.spring`，semantic 增 `motion.duration/fast/slow/xslow/ease`，新文档 `docs/design/11-motion.md`；修生成器自引用：font 改 `--uh-font-family-*`、z 改 `--uh-z-index-*`（原 `--uh-z-font-sans`/`--uh-z-sticky` 自引用会失效）；semantic 不再起与 primitive 同名的 motion 别名。
  - docs 站：`#/motion` 页、`#/verify` 验收页、首屏计数动态、`<ToastProvider>` 包根；33 个新 demo 在 `apps/docs/src/demos-extra.tsx` 合并进 `demos`。
  - `scripts/check-docs.mjs`（`pnpm check:docs`）：无头 Chrome + CDP 逐条验收 64 条路由。实测 `checked 64 routes (registry 57 components), 0 failed`；`pnpm typecheck` ✔；`pnpm build` ✔（css 82.09kB / js 401.80kB）。
  - registry：57 条全 `beta`，source 指向真实文件。
  - 上云：`master` `ec95e2c`；`pnpm deploy:pages` → `gh-pages 864a619`；线上 64 路由验收 0 失败。
- 2027-01-01 **液态玻璃 Phase A（tokens 底座）**（需求确认官转派，依据 `docs/design/12-liquid-glass.md`）：
  - `packages/tokens/tokens.json` 增 8 个 `glass.*` semantic 键（tint / frost / edge / refraction / dispersion / highlight / spring.stiffness / spring.damping，均进 `themeContract`）；六主题按文档 §4 覆盖（default 空过载；console/editorial 折射归 0/低值；弹簧不进主题）。
  - 四个 check 脚本落盘：`scripts/check-tokens.mjs`（glass 键与范围 + 零硬编码色值 + 令牌可解析 + 无自引用）、`check-themes.mjs`（§4 逐项断言）、`check-layers.mjs`（分层方向 + 禁 `@ui-sdk`/tailwind）、`check-registry.mjs`（registry ↔ source ↔ demo ↔ ia.json + `materialContract.glass`）；`package.json` 加 `check:tokens/themes/layers/registry` 与 `check`。
  - 顺带修存量：`ui.css` 的 `#fff` → `var(--uh-fg-on-brand)`；两处不存在的 `--uh-space-2-5`/`--uh-space-7` 改用已定义令牌；registry 5 条 `source` 指向 `packages/patterns/src/index.tsx`；registry `version` 0.2.0 + `materialContract.glass`。
  - 验证：`pnpm tokens` → `106 primitive + 85 semantic, 5 theme blocks, 3 density blocks`；`pnpm check` 四项全过；`pnpm typecheck` 0 error；`pnpm build` css 82.76kB / js 402.47kB；`pnpm check:docs` 64 路由 0 失败。**已提交推送**（fe8385b）。

- 2027-01-01 **液态玻璃 Phase A 完成（core + 调试台 + MIT 署名）**（nb master 按序拍板三项，经需求确认官转派）：
  - 提交顺序：① `fe8385b` tokens 底座（glass 八键 + 六主题覆盖 + 四 check + 12-liquid-glass.md）；② 本提交 = `NOTICE` + `third_party/liquid-glass/LICENSE` + core + docs（合并为一笔）。
  - `packages/core` 新增：`src/spring.ts`（三档 snappy/fluid/heavy 闭式解 + 收敛估算 + CSS 近似缓动）、`src/glass.ts`（webgl2 / reduced-motion / reduced-transparency / forced-colors / deviceMemory / hardwareConcurrency / saveData / contextlost 能力检测，`GLASS_LIMITS`，`decideGlass`，`readGlassTokens`，`parseCssColor`）、`src/glass-renderer.ts`（单 WebGL2 context 单例 + 表面池 max 2 + 预算/气泡/480px/视口 25% 判定 + SDF 折射/色散/高光 shader + rAF 静止停）、`src/glass.css`（`.uh-glass` 纯 CSS 回退 + 三条无障碍媒体查询），`package.json` 增 `./glass.css` 导出。
  - docs 站：`#/glass` 调试台（能力表 / 8 令牌实测值 / 弹簧三档与试跑 / WebGL vs CSS 并排 / 6 个降级开关 / 降级说明 / MIT 署名回链）；`main.tsx` 引 `@ui-hub/core/glass.css`；`check-docs.mjs` 页表加 `glass`（共 65 路由）。
  - 校验增强：`check-registry` 断言 `materialContract.glass.core` 文件存在 + `spring.ts` 常数与 `glass.ts` GLASS_LIMITS 与 registry 一致；`check-tokens` CSS 零硬编码列表加入 `packages/core/src/glass.css`。
  - 实测：`pnpm check` 四项 OK（85 semantic / 6 主题 / 39 文件 79 条依赖 / 57 组件）；`pnpm typecheck` 0 error；`pnpm build` css 87.22kB / js 434.28kB；`pnpm check:docs` `checked 65 routes (registry 57 components), 0 failed`；CDP 探针 `#/glass`：默认 `webgl`、点 snappy 120ms 位移 0.9009 → 1.3s 收敛 1.0000、开「强制 CSS / reduced-motion」后 `css`，0 运行异常。已 `pnpm deploy:pages` → `gh-pages 7c0785c`，线上 65 路由验收 0 失败。

- 2027-01-01 **液态玻璃 Phase B（第一梯队材质 + 3 个独立组件）**（确认卡 REQ-20270101-01 v2 CONFIRMED，nb master 回「可以」；`.agents/memory/reports/REQ-20270101-01-phase-b-glass.md`）：
  - `packages/ui/src/components/glass-material.ts`（`useGlassMaterial` / `composeRefs`）；8 个组件加 `material="glass"`：`Button`（含 IconButton）、`Input`（css-only）、`Card`/`Surface`（改 forwardRef）、`DialogContent`、`Tabs`（横向 TabsList）、`Switch`（轨道）、`Slider`（`.uh-slider__field` + 玻璃垫层）、`Popover`（active=mounted）。
  - 新组件：`GlassTabBar.tsx`、`GlassSlideToConfirm.tsx`、`GlassActionButton.tsx`（先入 registry 再实现再 demo）。
  - 样式：`packages/ui/src/ui-glass.css`（640 行，全 `--uh-*`，三条 `prefers-reduced-transparency` / `forced-colors` / `prefers-reduced-motion` 兜底）；`packages/core/src/glass.css` 改 canvas `z-index:-2`、`::before` `z-index:-1`、删子元素定位规则、焦点环 `.uh-glass:focus-visible`。
  - registry：60 条全 beta（8 个 tier1 加 `materials:["solid","glass"]` + 3 个新组件），`materialContract.glass.phaseB`，`version 0.3.0`；`ia.json` 加 3 页；`check-registry` 组件数 57→60 + phaseB 断言 + `demos-glass.tsx` 扫描；`check-tokens` 列表加 `ui-glass.css`。
  - docs：`demos-glass.tsx` 11 个 demo + `.glass-demo-stage`；`ComponentPage` 加「液态玻璃材质」段（token 映射 + 降级说明 + 署名）。
  - 实测：`pnpm check` 四项 OK（85 semantic 含 8 glass / 6 主题 / 45 文件 103 依赖 / 60 组件 beta 60）；`pnpm typecheck` 0 error；`pnpm build` css 101.30kB（gzip 14.55）/ js 452.30kB（gzip 136.67）；`pnpm check:docs` `checked 68 routes (registry 60 components), 0 failed`；CDP 探针：`#/verify` 22 个玻璃面只建 2 个折射 canvas，button 7→2、action 5→2，input 0（css-only）；reduced-motion 全 css 0 canvas；reduced-transparency / forced-colors `backdrop-filter:none`；0 异常。
  - 对比度（token 实算）：`fg` 13.10–16.67，`fg-muted` 6.00–7.10，`brand` 3.85（lumen）–6.30（caliber）→ 遗留到 Phase C。
  - 按确认卡**未 deploy**；线上仍为 Phase A（`gh-pages 7c0785c`）。

- 2027-01-02 **液态玻璃 Phase C（`glass.brand` 1B + 第二梯队 6 个）**（确认卡 REQ-20270101-02 v2 CONFIRMED，`.agents/memory/reports/REQ-20270101-02-phase-c-glass.md`）：
  - `packages/tokens/tokens.json`：第 9 个 glass semantic `glass.brand`（默认 `#2563eb`）+ `themeContract`；六主题逐主题覆盖只调明度：default `#2563eb` / lumen `#0d7f6d`（4.70）/ caliber `#1d4ed8`（6.30）/ console `#1465e2`（4.70）/ editorial `#b45309`（4.73）/ nocturne `#5b8def`（4.79）。lumen/console 原 `brand`（#0f8f7a / #1f6feb）保持不动。
  - `scripts/check-tokens.mjs` 锁定九键 + 6 主题 ≥4.5：1 对比度 + 仅 `--uh-glass-brand`（玻璃 CSS 禁裸 `--uh-brand`）+ 非玻璃 CSS 禁 `--uh-glass-*` + TSX 禁按主题条件分支；`check-themes.mjs` 加 `glass.brand` 覆盖断言；`check-registry.mjs` 组件数 61 + phaseC 断言 + tier2 断言。
  - 第二梯队：`Checkbox` / `Select` / `Search`（承载在 `Input.tsx`）/ `Toast` / `ButtonGroup`（承载在 `Button.tsx`）加 `material="glass"`；**新增 `DropdownMenu`**（`packages/ui/src/components/DropdownMenu.tsx`，role=menu/menuitem/menuitemcheckbox，键盘循环 / Home / End / Esc / 外点关闭）。样式 `ui-glass.css` 追加 Phase C 规则（含 reduced-transparency / forced-colors 兜底）与 `ui-ext.css` 基础类。
  - docs：`demos-glass.tsx` 追加 checkbox / select / toast / dropdown-menu 及 button（ButtonGroup）与 input（Search）玻璃示例；`ia.json` 加 `dropdown-menu`（zh「下拉菜单」）；`ComponentPage` 玻璃说明段自动覆盖新材质组件。
  - 实测：`pnpm check` 四项 OK（86 semantic 含 9 glass / themeContract 86 / 6 份组件 CSS 零硬编码 · 6 主题覆盖 · 46 文件 109 依赖 / 61 组件 beta 61，ia 61 slug 对齐）；`pnpm typecheck` 0 error；`pnpm build` → 106 primitive + 86 semantic，135 modules，css 109.57kB（gzip 15.38）/ js 462.71kB（gzip 139.28）；`pnpm check:docs` → `checked 69 routes (registry 61 components), 0 failed`；CDP 探针：`#/verify` 61 demo / 38 玻璃面 / canvas 2（webgl 2 + css 36），reduced-motion 全 css 0 canvas，dropdown 打开后键盘循环 / Esc / 回焦通过，异常 0。
  - 对比度（六主题 × 玻璃表层合成背景）：default 4.98 / lumen 4.70 / caliber 6.30 / console 4.70 / editorial 4.73 / nocturne 4.79，全部 ≥4.5:1。
  - 已按确认卡 `git push`（`bd5f0d8`）+ `pnpm deploy:pages`（gh-pages `2fa18cc`）；线上 `https://victory878.github.io/ui-hub/` 复验 `checked 69 routes (registry 61 components), 0 failed`。注：GitHub Pages index 有 `max-age=600` 缓存，部署后若首轮验收打到旧 index，等 1–2 分钟或换 cache-bust 再跑。

- 2027-01-02 **液态玻璃 Phase D（压测 + 61 组件清点）**（确认卡 REQ-20270102-01 v2 CONFIRMED；nb master 口径：CDP 模拟低端机、纯文档不 deploy）：
  - 脚本 `scripts/perf-glass.mjs`（`pnpm perf:glass`）：自生成 bench 页 → vite 构建 → 无头 Chrome（SwiftShader）+ CDP 驱动（DPR / CPU 节流 / 覆盖 `deviceMemory`、`hardwareConcurrency`）→ 输出 JSON，跑完自动清理临时文件。
  - 压测（CDP 模拟，非真机）：baseline long（400 玻璃面）canvas 2 / webgl 2 + css 398 / fps 117.2 / p50 7.0 / p95 13.9 / max 20.9；baseline multi（19 面）canvas 2 / fps 144.2 / p50 6.9 / p95 7.0 / max 7.3；lowend（DRAM 3 / CPU 4× / mem 4 / hw 2）long 400 面全 css / canvas 0 / fps 141.4 / p50 6.9 / p95 7.0 / max 20.9；lowend multi 19 面全 css / canvas 0 / fps 144.2 / p50 6.9 / p95 7.0 / max 7.2；contextlost 全 61 上下文 lose → canvas 0 / 全 css / 无异常，restoreContext 在 headless 下未恢复（当时记为已知限制——**Phase E 更正为探针 bug**）。
  - 清点：61 组件中 15 个带 `material="glass"`（12 `solid+glass` + 3 独立玻璃组件），46 个不纳入；demo 缺 0；registry ↔ ia.json 对齐 0 错配。
  - 红线对照无超限 → 无代码修改；报告与清单落入 `docs/design/12-liquid-glass.md` 附录 A / 附录 B（§11 / §12）；HANDOFF 加 §1.9、坑 26–28。门槛实测：`pnpm check` 四项 OK、`pnpm typecheck` 0 error、`pnpm build` 135 modules（css 109.57kB / js 462.71kB）、`pnpm check:docs` 69 路由 0 failed。已提交推送 `6d58bea`（6 files, +625/-7）与 `a090f2b`（文档）；按确认卡口径纯文档不 deploy（gh-pages 仍 `2fa18cc`）。

- 2027-01-02 **液态玻璃 Phase E（真 GPU 压测 + restoreContext 复验）**（确认卡 REQ-20270102-02 v1 CONFIRMED；nb master 对「停还是开 Phase E」回「整」）：
  - `scripts/perf-glass.mjs` 增 `--gpu`（非 headless Chrome，真实 GPU，独立 `--user-data-dir`，不加 `--headless`/`--disable-gpu`）与 `--out`；bench 补引 `tokens.css`/`themes.css`；统计加掉帧率 / 尖刺 / `blurOnFirst` / `refreshHzEst`；restore 探针改为「lose 前保存 `WEBGL_lose_context` 扩展对象」。
  - 真 GPU（Intel UHD · ANGLE D3D11 · 144Hz · 窗口 1280×800，两轮）：gpu-css long fps 96.7 / 90.9（p50 7.1 / 13.8，p95 14.0，掉帧 0%）；gpu-css multi fps 125.3 / 144.3（max 333.4 / 7.3）；gpu-webgl long fps 97.4 / 99.2（canvas 2，webgl 2 + css 398，p95 14.0）；gpu-webgl multi fps 144.2 / 143.6（canvas 2，webgl 2 + css 17）。
  - 修正后 headless（SwiftShader，带 tokens.css）：baseline long 3.4 fps / p50 347.2ms / 掉帧 85.7%；lowend long 3.5 fps / p50 361.1ms / 掉帧 78.6%；multi 112–121 fps → 软件光栅不可用于评估 CSS 模糊。
  - `restoreContext()` 复验：真 GPU 与 headless 修正后均恢复（事件 `webglcontextlost → webglcontextrestored`，约 1.0s，19 面回 webgl 2 / css 17、canvas 重建 2、`available=true`）→ **无 core 缺陷、无代码修改**。更正 Phase D 两处口径：① restore 未恢复是探针 bug（丢失后 `getExtension` 返回 null）；② 附录 A 的 CSS 数字是「无模糊」口径（bench 漏引 tokens）。
  - 报告写入 `docs/design/12-liquid-glass.md` 附录 C（§13）、HANDOFF §1.10 + 坑 26/27 改写 + 29–32；门槛：`pnpm check` 四项 OK、`pnpm typecheck` 0 error、`pnpm build` 过、`pnpm check:docs` 69 路由 0 failed。提交 `2ec6278`（未 deploy，gh-pages 仍 `2fa18cc`）。
  - 后续收尾：`dd5c5fd`（记录提交 hash）、`f759cae`（修正 12-liquid-glass 附录顺序：§12 附录 B → §13 附录 C），未 deploy。

- 2027-01-02 **液态玻璃 Phase H（混显独显对照）**（确认卡 REQ-20270102-05 v1 CONFIRMED；nb master 对三张观察项回「全开」）：
  - `scripts/perf-glass.mjs` 增 `--chrome-flag <flag>`（可重复 / `=` 写法，仅透传 `--gpu` 实例），报告顶层加 `extraFlags`；默认不变。
  - A 组默认（重跑）：`ANGLE (Intel, Intel(R) UHD Graphics (0x00009BC4) Direct3D11)`；B 组 `--force_high_performance_gpu`：`ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti (0x00002191) Direct3D11)` → **flag 生效，确实换到独显**。两组同窗口 1280×800、DPR 1、独立 profile、无 `--disable-gpu`。
  - 实测（第一轮）：A `gpu-css long` 96.5 fps / p50 7.0 / p95 14.0 / max 34.8 / 掉帧 0.52%；A `gpu-css multi` 144.1 / 6.9 / 7.0 / 8.1 / 0%；A `gpu-webgl long` 108.8 / 7.0 / 14.0 / 14.0 / 0%；A `gpu-webgl multi` 142.9 / 6.9 / 7.0 / 27.7 / 0%。B 四档 p95 均 8.1 / 掉帧 0%（fps 124.7 / 124.6 / 124.6 / 123.8，p50 均 8.0 ≈ 125Hz 节奏）。
  - 判据（B 比 A p95 差 >7ms 或掉帧率 ≥2×）不成立 → **默认选卡对 CSS 玻璃无实质影响**，不另开修复卡；fps 跨卡不可横比，看 p95/掉帧率。
  - 报告写入 `docs/design/12-liquid-glass.md` §16 附录 F、HANDOFF §1.13 + 坑 33–35、`PROJECT_PLAN.md`。纯脚本/文档，**不 deploy**（无产品代码改动）。

- 2027-01-02 **液态玻璃 Phase F（弱端模拟档 + 已测/未测边界声明）**（确认卡 REQ-20270102-03 v1 CONFIRMED）：
  - `scripts/perf-glass.mjs` 增 `--tiers mem1,mem2,mem4`（mem1=mem 1/hw 2/DPR 2/CPU 6×、mem2=2/2/2/4×、mem4=4/2/2/4×；换档先 removeScriptToEvaluateOnNewDocument），支持 headless 与 `--gpu` 对照；无真机（本机无 adb/Android SDK），不装组件、不改 core/tokens。
  - headless（SwiftShader）：三档 long 3.3 / 3.3 / 3.5 fps，p50 354.2 / 347.2 / 326.5，p95 395.8 / 368.1 / 347.1，掉帧 85.71 / 85.71 / 86.67%；multi 85.8 / 102.0 / 112.7 fps，p95 7.0，掉帧 1.40 / 0.78 / 0.71%；全部 css、canvas 0。
  - 真 GPU（Intel UHD）：mem1 long 92.7 fps / p50 7.0 / p95 34.8 / max 48.6 / 掉帧 6.47%；mem2 106.6 / 7.0 / 20.8 / 34.8 / 0.70%；mem4 96.4 / 7.0 / 20.8 / 62.5 / 2.07%；multi 144.1 / 138.1 / 144.1 fps（掉帧 0 / 0.29 / 0%）；全部 css、canvas 0（hw=2 < 4 被 decideGlass 拦下）。
  - 边界声明：已测仅 CDP 模拟（headless ×3 + Intel UHD 真 GPU ×3，1280×800 DPR 2）；未测真手机（Android/iOS）、其他 GPU、Safari/Firefox、真实内存/核数压力、触屏滚动、竖屏、长时间运行；真机接入模板（adb / chrome://inspect）写进附录 D §14.6 不执行。
  - 报告写入 `docs/design/12-liquid-glass.md` §14 附录 D、HANDOFF §1.11 + 坑 36–37；纯脚本/文档，**不 deploy**。

- 2027-01-02 **液态玻璃 Phase G（CSS 玻璃表面数量预算）**（确认卡 REQ-20270102-04 v1 CONFIRMED）：
  - `packages/core/src/glass.ts`：`GLASS_LIMITS` 增 `cssBlurBudget 12` / `cssBlurBudgetWeak 0`；新增 `effectiveGlassBlurBudget(reasons)`（降级原因命中弱端键 → 0，否则 12）。
  - `packages/core/src/glass-budget.ts`（新）：`registerGlassBlurSurface(el, budget)`、`readGlassBlurSnapshot()`、`GLASS_FLAT_CLASS`；`IntersectionObserver` 可见集 + 登记顺序取前 N 个保留模糊，其余加 `.uh-glass--flat`（去 `backdrop-filter` / `box-shadow` / `transition` / `::before`）；IO 回调直接 `applyBudget()`（headless 空闲 rAF 不跑）。
  - `packages/ui/src/components/glass-material.ts` 的 CSS 面登记预算池；`registry` `limits`/`phaseG` 与 `check-registry` 断言同步；`perf-glass.mjs` 增 `flatCount/activeBlur/visibleActiveBlur/blurredRects` 与 `--only`。
  - 调参（headless lowend long 400 面）：预算 12 → 4.1 fps / p95 465.2 / 掉帧 88.24%；4 → 13.9 / 97.3 / 92.86%；2 → 36.2 / 55.5 / 39.04%；1 → 44.5–49.2 / 41.6–55.5 / 13.64–23.6%；**0（弱端默认）→ 86.6 fps / p50 13.8 / p95 20.8 / 掉帧 1.57%**（达标）。
  - 实测：lowend long 86.6 fps / p95 20.8ms / 掉帧 1.57%；lowend multi 144.2 fps；真 GPU gpu-css long p95 7.1 / 13.9 / 13.9ms，multi 掉帧 0 / 0.52 / 0%；`#/verify` 38 玻璃面 / canvas 2 / 可见模糊 12 / 视口外模糊 0，确定性 `det0`/`det600` 均 true；reduced-motion 全 CSS（模糊 12 / flat 26），reduced-transparency 与 forced-colors `anyBlur=false`，异常 0。
  - 报告写入 `docs/design/12-liquid-glass.md` §15 附录 E、HANDOFF §1.12 + 坑 38–42；门槛 `pnpm check` 四项 OK / typecheck 0 / build 过 / `check:docs` 69 路由 0 failed。**有 core 改动 → 已 deploy**（commit hash 与 gh-pages 见 HANDOFF）。

- 2027-01-02 **Phase J 动效库 + 友链页**（确认卡 REQ-20270102-07 v2 CONFIRMED；nb master「抖音上的动效都偷过来呀，还有各种项目以及各种网站上的，同时你也可以挂个友链过来」+「按推荐即可，对于闭源保护的，我们可以自己针对性修改」）：
  - `apps/docs/src/MotionGallery.tsx`（新）：12 条 `Entry`（玻璃行为 press-swell / lens-travel / slide-to-confirm / unfold-popover / sweep-page；开源同款自写 magnetic-button / beam-border / scroll-reveal / number-roll / type-split；抖音笔记 num-tag-card / chapter-progress）。每条 = id + live 预览（重播）+ 何时用/别用/reduced-motion/来源·许可 + 可展开源码（CSS + JSX）；CSS `.mg-*` 命名空间经 `<style>` 注入，动画只在 `@media (prefers-reduced-motion: no-preference)`，时长曲线全走 `--uh-motion-duration-*` / `--uh-motion-ease-*`。
  - `apps/docs/src/links-data.ts`（新）：5 组 57 条友链（抖音 8 / 开源动效库 16 / 设计灵感站 6 / 主题与设计系统参照 14 / 速查工具 13）；底稿 `10-style-references.md` §5 + REQ-20261229-06 抖音关注分组 8 位（挂站内搜索 `?type=user`）。
  - `apps/docs/src/LinksPage.tsx`（新）+ `App.tsx` 加 `links` 路由 / `EXTRA` 侧栏项；`#/motion` 页保留原 token 表，顶部插 `MotionGallery`。
  - `scripts/check-links.mjs`（新，`pnpm check:links`）：直接 import `links-data.ts`，HEAD → GET 兜底，并发 3、重试 3 次；实测 57 条 0 死链（HEAD 49 + HEAD→GET 8）。
  - `scripts/check-docs.mjs`：固定路由加 `links`，新增动效库断言（≥8 条、舞台/源码/四项元信息）与友链断言（≥4 组、https 链接、名称+一句话）。
  - 文档：`11-motion.md` §5（动效库清单与规则）、`10-style-references.md` §5.1（友链页规则）。
  - 门槛：`pnpm check` 四项 OK · `pnpm typecheck` 0 · `pnpm build` 过（139 modules，css 112.62kB / js 502.60kB）· `pnpm check:docs` 72 路由 0 failed · `pnpm check:links` 57 条 0 死链。
  - 提交 `690156d`（已 push）；`pnpm deploy:pages` → gh-pages `9b1b350`；线上 check-docs 72 路由 0 failed（links: 5 组 / 57 条）。

- 2027-01-02 **液态玻璃 Phase I（数据质量加固 + 阈值重定 + 接入指南）**（确认卡 REQ-20270102-06 v1 CONFIRMED）：
  - `scripts/perf-glass.mjs`：`--rounds` / `--budget` / `--flat-style` / `--scenarios` 参数透传，`summaries` 输出 median/min/max/std；`--gpu` 实例加 `--disable-features=CalculateNativeWinOcclusion` + 每轮等可见 + `window.__benchRun` 超时（修 headful 遮挡卡死）。
  - 真 GPU 参照（mem4/hw2/DPR2/CPU 4×，long 400 面，5 轮中位）：预算 12 → 44.0 fps / p95 34.7 / 掉帧 5.88%；4 → 65.7 / 21.0 / 1.59%；2 → 60.6 / 27.8 / 3.33%；**1 → 107.7 [96.4,117.9] / 14.0 [13.9,14.0] / 0 [0,0.78]%（5/5 达标）**；0 → 131.2 / 13.8 / 0.19%。
  - 2×2 归因：headless mem4 样式单独 ×7.8、预算单独 ×1.86、合计 ×14.4（对数分解 样式 ≈55% / 预算 ≈45%，强交互）；真 GPU 样式无影响、预算 1→0 +22~30% fps。
  - 漂移（Phase E 3.4 → Phase G 4.2，+24%）：同会话配对 3.1 → 6.0（×1.94 = 代码变化）；同配置跨时段 5.1 → 6.0（SwiftShader ±20–40%）；结论只在同会话比较。
  - 阈值：`GLASS_LIMITS.cssBlurBudgetWeak` **0 → 1**（`packages/core/src/glass.ts`、`registry/components.json` limits + `phaseG.budgetWeak`、`glass-material.ts` 注释）；新增 `docs/design/13-glass-adoption.md`。
  - 报告写入 `docs/design/12-liquid-glass.md` §17 附录 G、HANDOFF §1.14 + 坑 43–46。**有 core 阈值改动 → 已 deploy**（master `12cd321`，gh-pages `6435c7c`，线上 69 路由 0 failed）。
