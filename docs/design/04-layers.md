# 04 · 分层、组件归属与目录结构

## 1. 五层单向依赖

```
pages / apps  →  patterns  →  ui  →  core  →  tokens
（项目）        （@ui-hub/patterns）（@ui-hub/ui）（@ui-hub/core）（@ui-hub/tokens）
```

| 层 | 包 | 放什么 | 典型 | 允许 import |
|---|---|---|---|---|
| tokens | `@ui-hub/tokens` | 变量 + 主题 CSS + JSON | `tokens.css`, `themes/*.css` | 无 |
| core | `@ui-hub/core` | 无样式工具 | `cn`, `useControllableState`, `Slot`, `Portal`, `FocusTrap`, `mergeRefs`, `useId`, `a11y helpers` | tokens（类型） |
| ui | `@ui-hub/ui` | **L1 原语**，无业务语义 | Button, Input, Select, Dialog, Tabs, Badge, Card … | core, tokens |
| patterns | `@ui-hub/patterns` | **L2 页面区模式**，可组合 ui，有 slot | PageHeader, FilterBar, DataTable, PageState, ReadoutStrip, BulkBar, Detail, Toc, AppShell … | ui, core, tokens |
| pages | 项目代码 | 业务页、数据、路由 | mtc `app-admin` 各 Panel | 全部 + 项目主题 |

**禁止反向**：ui 不 import patterns；core 不 import ui；任何层不 import 项目代码。
**禁止跨层捷径**：page 不得直接拼 `ui` 原语去冒充 pattern（允许，但同一页面区两次以上必须升 pattern）。

## 2. 判定一个组件归哪层

| 问题 | 是 → |
|---|---|
| 它带业务词（学生、课程、作业、线索…）？ | **不进 ui-hub**，留在项目 |
| 它只由 UI 语义构成、换项目也成立？ | ui |
| 它是一块页面区域 / 有多个 slot（title、actions、children）？ | patterns |
| 它是整页骨架（页头+筛选+表+批量条）？ | pattern 的 L3 template（Phase 2 后做：`QueuePage`、`DetailPage`） |
| 它只是布局（Stack/Row/Grid/Cluster）？ | core 的样式工具或 ui 的 `Stack` |

## 3. 目录结构（目标态）

```text
ui-hub/
├─ AGENTS.md  PROJECT_PLAN.md  TEAM.md  package.json  pnpm-workspace.yaml
├─ packages/
│  ├─ tokens/        @ui-hub/tokens
│  │   ├─ tokens.json            ← 唯一数据源
│  │   ├─ src/tokens.css         ← 生成物（默认主题 + primitive）
│  │   ├─ src/themes/{default,lumen,caliber}.css
│  │   └─ scripts/{build-tokens,check-themes}.mjs
│  ├─ core/          @ui-hub/core
│  ├─ ui/            @ui-hub/ui      src/<comp>/{Comp.tsx, comp.css, index.ts, Comp.demo.tsx, Comp.test.tsx}
│  └─ patterns/      @ui-hub/patterns 同构
├─ registry/components.json
├─ apps/docs/        Vite 文档站（demo 运行场 = 总站）
│  ├─ src/ia.json
│  └─ src/pages/<comp>.mdx | .tsx
├─ scripts/          check-layers.mjs  check-tokens.mjs  check-registry.mjs
└─ docs/design/      00–09（本包）
```

## 4. 组件目录内约定

```text
packages/ui/src/button/
├─ Button.tsx        实现（只 import core）
├─ button.css        只引用 var(--uh-…)
├─ Button.demo.tsx   文档站 demo（不进包发布）
├─ Button.test.tsx   vitest + @testing-library/react
└─ index.ts          export { Button } from './Button'
```

- 组件文件名 = PascalCase；CSS 文件名 = kebab-case；demo/test 不进 `dist`。
- 一个组件一个目录；变体是同文件内的 `data-variant` 分支（CSS），不拆组件。
- 导出走 barrel：`packages/ui/src/index.ts`（按字母序），`package.json` 的 `exports` 只给 `.`（整包）与 `./styles.css`。

## 5. 命名与导出

- 组件名 PascalCase：`PageHeader`、`DataTable`；文件名与之一致（`PageHeader.tsx`）。
- 子部件用属性/命名空间导出：`<Dialog.Root>` 不单出 `DialogRoot`；`Tabs.List / Tabs.Trigger / Tabs.Content`。
- 不前缀 `Mtc` / `Uh`（主题负责品牌差异，不靠名字）。`Mtc*` 全部废弃。
- 新组件命名不得与 ui-hub 已有 id 语义重叠（registry 查重）。

## 6. Lint / CI 卡口

| 脚本 | 做什么 |
|---|---|
| `scripts/check-layers.mjs` | 解析每个包 `src/**` 的 import：只准同层或向下；违者失败 |
| `scripts/check-tokens.mjs` | 组件 CSS 不得出现字面色值/像素；不得引用 primitive 层变量 |
| `scripts/check-registry.mjs` | `registry.components[].id` 必须有对应 `packages/{ui,patterns}/src/<id>`，且有 demo |
| `scripts/check-themes.mjs` | 每主题覆盖 `themeContract`；主题文件不含非赋值规则 |
| eslint `no-restricted-imports` | 项目代码不得 import `packages/*/src/**` 内部路径，只能走包名 |

## 7. 与 mtc 现状的分层对应

| mtc 资产 | → 层 |
|---|---|
| `components/ui/*`（18） | ui |
| `mtc-design-system/Mtc*`（29） | 通用件 → ui；页面区 → patterns |
| `design-system/primitives/*`（12） | patterns（PageHeader/FilterBar/EmptyState/StatCard…）；Field/toneClasses → ui/core |
| `app-style/*` | tokens + themes；CSS primitives 作为 css 参考；showcase → docs demo |
