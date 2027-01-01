# 05 · 组件 API 约定

> 目标：四套资产（shadcn / Mtc* / design-system / app-style）的 props 语义统一成一套可背下来的约定。

## 1. 公共 props（所有组件）

| prop | 类型 | 说明 |
|---|---|---|
| `className` | `string` | 最后合并（`cn(base, className)`）；只允许外部改布局外部距，不覆盖内部样式 |
| `style` | `CSSProperties` | 允许一次特例（改组件 token：`style={{ ['--uh-btn-radius']: '0' }}`） |
| `data-testid` | `string` | 透传到根节点 |
| `id` / `aria-*` / `role` | — | 透传；`aria-describedby` 等由组件自己补 |
| `ref` | React 19：普通 prop，转发到 DOM 节点；复合组件转发到「主交互节点」 | 不写 `forwardRef` 包装 |
| `children` | — | 复合组件必须有明确 slot，不给裸 children 当万能入口（除非文档写明） |

## 2. 枚举统一

| prop | 取值 | 用于 |
|---|---|---|
| `variant` | `solid`（默认） / `soft` / `outline` / `ghost` / `link` | 按钮、徽章、标签、Alert（可裁剪子集，文档写明） |
| `tone` | `neutral` / `brand` / `success` / `warning` / `danger` / `info` | Badge、Tag、StatusBadge、Alert、Toast、Progress |
| `size` | `sm` / `md`（默认） / `lg`；输入类 `sm / md / lg`；图标按钮另 `icon` | 所有带尺寸的 |
| `density` | 继承全局，不在组件 props（组件不接密度 prop） | — |
| `state` | 只读状态由 `data-state` 表达：`open/closed`、`checked/unchecked`、`on/off`；不在 props 里传 `state` | 受控用 `value/checked` |

**禁止**：`type`、`kind`、`color` 作为外观变体名（`input` 的 `type="email"` 是原生属性，保留）。
**禁止**：一个 props 吃两种语义（如 `variant` 既管颜色又管尺寸）。

## 3. 布尔/受控约定

| 模式 | 受控 | 非受控 | 回调 |
|---|---|---|---|
| 开关类 | `open` | `defaultOpen` | `onOpenChange(open)` |
| 选择类 | `value` | `defaultValue` | `onValueChange(value)` |
| 勾选类 | `checked` | `defaultChecked` | `onCheckedChange(checked)` |
| 输入类 | `value` | `defaultValue` | `onChange(event)`（原生事件，不改名） |

- 受控与非受控可二选一；二者同时传时**受控优先**，dev 下 `console.warn`。
- 内部统一用 `useControllableState`（`@ui-hub/core`）。
- 不可同时错过：`value` 无 `onChange` 时组件只读并 warn（dev）。

## 4. 组合与多态

- `asChild?: boolean` → 用 `Slot` 把自己的 props 合并到子元素（Radix 风格）。用于按钮作链接、`Dialog.Trigger asChild`。
- 不给 `component={...}` / `as={...}` 这类多态 props（避免泛型爆炸）。
- 复合组件命名空间导出：
  `Dialog`（Root）, `Dialog.Trigger`, `Dialog.Content`, `Dialog.Header`, `Dialog.Title`, `Dialog.Description`, `Dialog.Footer`, `Dialog.Close`；
  `Tabs`（Root）, `Tabs.List`, `Tabs.Trigger`, `Tabs.Content`；
  `Select`（Root）, `Select.Trigger`, `Select.Content`, `Select.Item`, `Select.Value`；
  `DataTable`（Root）`, `DataTable.Toolbar`, `DataTable.Header`, `DataTable.Body`, `DataTable.Pagination`, `DataTable.Empty`。
- 状态由根节点 `data-state` 往下用 CSS 继承（不传 context prop）。

## 5. DOM 锚点（样式 + 测试）

每个根节点输出：

```html
<button data-slot="button" data-variant="solid" data-size="md" data-loading="false" class="uh-btn">
```

| 属性 | 值 |
|---|---|
| `data-slot` | 部件名，kebab：`button`, `dialog-content`, `page-header`, `data-table-row` |
| `data-variant` / `data-tone` / `data-size` | 枚举原值 |
| `data-state` | `open` / `closed` / `checked` / `unchecked` |
| `data-disabled` | `=""`（hint 属性不用 `disabled` 在非原生元素上） |

测试选择器一律 `getByRole` 优先，其次 `[data-slot="…"]`；禁止用 class 当选择器。

## 6. 可访问性底线

- 原生元素优先：能 `<button>` 不 `<div role="button">`；能 `<input>` 不 `<div contenteditable>`。
- 表单件必须 `label` 关联（`Field` 组件代劳）；错误态 `aria-invalid` + `aria-describedby` 指到错误文案。
- 弹层：Radix 原语负责 focus trap / `aria-modal` / Esc / 点外关；自写弹层不许上线。
- 图标按钮必须有 `aria-label` 或 `title`；图标加 `aria-hidden="true"`。
- 状态不只用颜色：Badge 带文案、StatusBadge 带 `data-tone` + 文案/图标。
- 键盘：所有交互件可 Tab 到达；可见焦点环 = `--uh-focus-ring`，用 `:focus-visible`。

## 7. 样式归属

- 组件 CSS 文件放组件目录；**不写 Tailwind 类名到组件实现里**（`className` 透传是给消费者的口子）。
- 变体分支用 `[data-variant="outline"]` / `[data-size="sm"]` 选择器，不用 JS 切 class 字符串。
- 组件内所有值来自 `var(--uh-*)`；组件令牌可在组件 CSS 顶部声明（`02-tokens.md` 第 4 节）。
- `cn` 只做 class 合并（clsx + tailwind-merge 不引入——组件不依赖 tailwind-merge；`cn` = clsx-like 拼接 + 去重）。

## 8. 四套资产 → 统一口径对照（冲突项）

| 冲突点 | shadcn（A） | Mtc*（B） | design-system（C） | 统一 |
|---|---|---|---|---|
| 按钮外观 prop | `variant`: default/secondary/outline/ghost/link/destructive | 待盘点确认 | — | `variant: solid/soft/outline/ghost/link` + `tone: danger` |
| 危险按钮 | `variant="destructive"` | — | — | `<Button variant="solid" tone="danger">`（或 `variant="destructive"` 别名，文档只推前者） |
| 尺寸 | `size`: default/sm/lg/icon | — | — | `size: sm/md/lg`（`icon` 由 `IconButton` 承担） |
| 颜色语义 | 无统一 tone | 各组件自带 | `toneClasses` 字符串 | 统一 `tone` 枚举 |
| 状态徽章 | `<Badge>` 通用 | `MtcStatusBadge` | `StatusBadge` | `<StatusBadge tone="success">已发布</StatusBadge>`（读 `tone` 枚举） |
| 弹窗 | Radix `Dialog` | `MtcDialog` + `modalBehavior.ts` | — | `Dialog`（Radix 原语，行为脚本统一进 core） |
| 空状态 | — | `MtcEmptyState` | `EmptyState` | `EmptyState`（pattern）：`title, description, icon, action` |
| 页头 | — | `MtcPageHeader` | `PageHeader` | `PageHeader`（pattern）：`title, description, breadcrumb, actions, meta`（见 06） |
| 选中的 UI 类名 | Tailwind class 直接写在 JSX | `mtc-*` class | tone class | 只输出 `data-*` 与 `uh-*` 类（组件内部 CSS） |
| CSS 前缀 | shadcn HSL 变量 | `--mtc-*` | 复用 `--mtc-*` | `--uh-*` |

> 标「待盘点确认」的项（B 套逐组件 props）在 Phase 2 首轮盘点脚本里落成 `docs/design/_inventory-mtc.json`，本表按结果补。

## 9. 例子（签名示意，非实现）

```tsx
<Button variant="solid" tone="brand" size="md" loading={false} asChild>
  <a href="/students">学生管理</a>
</Button>

<StatusBadge tone="warning">待审核</StatusBadge>

<PageHeader
  title="测试沙箱"
  badge={<Badge tone="brand">模拟环境</Badge>}
  description="仅超级管理员"
  actions={<Button variant="outline" size="sm">重置</Button>}
/>
```
