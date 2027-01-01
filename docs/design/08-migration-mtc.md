# 08 · mtc 试点迁移方案

> 原则：**先并列、后替换、再删旧**。任一阶段可回滚。Phase 3 之前不动 mtc 一行。

## 1. 映射表（mtc 四套 → ui-hub）

### 1.1 A 套 `app-frontend/src/components/ui/`（18）

| mtc | ui-hub id | 层 | 处置 |
|---|---|---|---|
| button | `button` | ui | 改实现：去 Tailwind 类，改 `variant(solid/soft/outline/ghost/link)` + `tone` + `size` |
| input / textarea | `input` / `textarea` | ui | 同上 |
| select | `select` | ui | Radix 原语保留，API 统一（`value/onValueChange`） |
| checkbox / switch | `checkbox` / `switch` | ui | 同上 |
| dialog | `dialog` | ui | API 统一为 `Dialog.*` 命名空间 |
| sheet | `drawer` | ui | 更名：`sheet` → `drawer`（仓库内统一叫抽屉） |
| popover | `popover` | ui | 同名 |
| tabs | `tabs` | ui | `Tabs.*` |
| card | `card` | ui | 同名 |
| badge | `badge` | ui | 与 C 套 StatusBadge、D 套 badge 合并 |
| label | `label` | ui | 同 |
| separator | `divider` | ui | 更名：`separator` → `divider` |
| progress | `progress` | ui | 加 `tone` |
| slider | `slider` | ui | 同名 |
| sonner | `toast` | ui | 对外只暴露 `toast()` + `<Toaster/>`，不暴露 sonner 细节 |
| command | `command` | ui | 作为 docs 搜索与全局命令面板 |
| （无） | `icon-button` | ui | 新增（从 Button 的 `size=icon` 拆出） |

### 1.2 B 套 `app-frontend/src/mtc-design-system/`（29 个 Mtc*）

规则（不做逐条表，按命名归类）：

| Mtc* 模式 | → | 例 |
|---|---|---|
| 与 A 重复的通用件（MtcButton, MtcInput, MtcSelect, MtcDialog, MtcTabs, MtcCard, MtcBadge 类） | `ui` 同名 | MtcButton → button |
| 页面区（MtcPageHeader, MtcPageToolbar, MtcFilterBar, MtcDataTable, MtcPageState, MtcKpi, MtcEmptyState, MtcTree, MtcAlert…） | `patterns`（或 `ui`） | MtcDataTable → `data-table`（pattern） |
| 业务语义件（含 mtc 词：课程/学生/题目） | 留在 mtc，不进 ui-hub | — |
| 行为脚本 `modalBehavior.ts` | `core` 的 focus-trap/行为工具 | — |

> 完整 29 条 → 目标的 id 映射由 Phase 2 的盘点脚本产出 `docs/design/_inventory-mtc.json`（`getName()` 逐文件抽），补进本表再定。
> `Mtc` 前缀在迁移完成后一律不保留。

### 1.3 C 套 `app-frontend/src/design-system/`（12）

| mtc | ui-hub id | 层 |
|---|---|---|
| `PageHeader.tsx` | `page-header` | pattern |
| `FilterBar.tsx` | `filter-bar` | pattern |
| `EmptyState.tsx` | `empty-state` | pattern（新 `PageState` 的 empty 态共用） |
| `StatCard.tsx` | `stat-card` | pattern |
| `StatusBadge.tsx` | `status-badge` | ui |
| `Section.tsx` | `section` | pattern |
| `Surface.tsx` | `surface` | ui |
| `Tag.tsx` | `tag` | ui |
| `SourceBadge.tsx` | `source-badge`（并入 `status-badge` 的 `variant="source"` 或独立，待定） | ui |
| `WorkbenchPanel.tsx` | `workbench-panel` | pattern |
| `Field.tsx` | `field` | ui |
| `toneClasses.ts` | 删除，改用 `tone` prop | — |

### 1.4 D 套 `app-style/`（v0.2）

| mtc | ui-hub | 说明 |
|---|---|---|
| `tokens/` 7 组 | `packages/tokens/tokens.json` 语义层输入 | `--app-*` → `--uh-*` 逐键映射，见 1.5 |
| `themes/lumen.css` | `tonens/themes/lumen.css` 的蓝本 | 取色值/圆角/阴影 |
| B1 CALIBER | `themes/caliber.css` | 同上 |
| `primitives/*.css`（23） | `packages/ui` 各组件 CSS 的样式参考 | 不进包（仅参考） |
| `patterns/*.css`（14） | `packages/patterns` | 同上 |
| `showcase/v2` 12 页 | `apps/docs` demo 页的版式参考 | — |
| `docs/` 13 篇 | 保留为 `app-style/docs`，并挂到 `apps/docs` 的 `/migrate` 引用 | — |
| `scripts/contrast.mjs` | 移到 `packages/tokens/scripts/` | 复用 |

### 1.5 token 改名（示例，逐键规则）

| app-style（`--app-*`） | ui-hub（`--uh-*`） |
|---|---|
| `--app-color-bg` | `--uh-bg-canvas` |
| `--app-color-surface` | `--uh-bg-surface` |
| `--app-color-text` | `--uh-fg` |
| `--app-color-text-muted` | `--uh-fg-muted` |
| `--app-color-border` | `--uh-border` |
| `--app-color-accent` | `--uh-brand` |
| `--app-radius-*` | `--uh-radius-*` |
| `--app-space-*` | `--uh-space-*` |
| `--app-font-*` | `--uh-font-*` / `--uh-text-*` |
| `--src mtc:*` | 原 `--mtc-*` 逐键按语义（非按名）映射，在盘点脚本里产表 |

## 2. 迁移步骤（M0–M4）

| 步 | 做什么 | 验收 | 可回滚 |
|---|---|---|---|
| **M0** 基线 | 在 mtc 跑 e2e smoke + 关键页截图（admin 16 项 + sandbox） | 基线记录存档 | — |
| **M1** 接入不替换 | app-admin 装 `@ui-hub/tokens`；`index.css` 顶层 `import`；只给 `html` 加 `data-uh-theme="mtc"`（`theme-mtc.css` extends lumen）；组件仍走旧四套 | 页面与 M0 像素无差（或差在允许清单内） | 去 import 即可 |
| **M2** 切片替换 | 只改 `app-admin` 的 **sandbox + workbench** 两页群：A 套组件改从 `@ui-hub/ui` import；C 套 `PageHeader/FilterBar/EmptyState/StatusBadge` 改 `@ui-hub/patterns` | 这 2 页 e2e 绿；截图 diff 在容忍度内 | 逐文件 revert |
| **M3** 其余 admin | 其余 Panel 逐个换；每换一批跑一次 e2e | 全 admin e2e 绿 | 按批 revert |
| **M4** 删旧 | 删 `components/ui`、`mtc-design-system`、`design-system`、`app-style`；`@/components/ui` 路径改为 `@ui-hub/ui`（grep 必须 0 命中） | `grep -r "components/ui\|mtc-design-system\|design-system/\|--mtc-\|--app-"` 只剩迁移映射文档 | git tag `pre-uihub-delete` 可回 |

> 前台 `app-frontend` 的页面迁移在 Phase 4 之后单独立项（本方案只覆盖 admin 试点）。

## 3. 视觉对照（防回归）

- 每替换一个组件：`apps/docs` 同组件 demo + mtc 页面截图并排（人工看一次）。
- 颜色/间距差：以 token 映射表为准，若 mtc 旧值不在 `theme-mtc` 覆盖内 → 补覆写，不改组件。
- 严禁为了「像旧版」在页面里写 `style={{...}}` 特例；只能写进 `theme-mtc.css` 或 registry 提案。

## 4. 验收口径（M4 完成时）

| 项 | 判定 |
|---|---|
| mtc 前端 import `@ui-hub/*` 的组件文件 | 100% 覆盖 admin 27 tsx 里用到 UI 的 |
| 四套目录 | 不存在 |
| 硬编码色值（`#xxx` / `rgb(` / `hsl(`）在 mtc 前端 TSX/CSS | 0（旧 showcase 除外） |
| e2e smoke | 全绿 |
| 文档站 | 所有 admin 用到的组件在 `apps/docs` 都有页 |
| 用户可指认 | 用 `Region.*` 能说出 admin 任意一块区域的名称 |

## 5. 风险与对策

| 风险 | 对策 |
|---|---|
| 替换后视觉漂移 | 截图对照 + `theme-mtc` 覆写；不靠页面 style 硬补 |
| 组件 API 与旧 props 不同 | M2 前先出一张 `_inventory-mtc.json` compress 旧 props → 新 props 对照 |
| mtc 页面里业务逻辑与组件耦合 | 替换时只换 import + props 名，逻辑不动 |
| 有人绕过 ui-hub 自建组件 | lint：mtc 里新 `components/ui` 路径禁止；registry 外的新组件 PR 拒绝 |
