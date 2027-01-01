# 07 · UI 命名语言与对话句式

> 目标：用户**说得出部位**，AI/开发**落得到文件行**。三层：`区域.组件.变体`。

## 1. 三层语法

```
区域.组件.变体 / 部位
Shell.Sidebar.Item
Region.PageHeader.title
Region.DataTable.Header.cell
Region.FilterBar.field[2]
Comp.Button.solid.md
```

- **区域**：页面大区（`Shell` / `Region` / `Comp`），固定 3 个。
- **组件**：registry 的 `name`（PascalCase）。
- **部位/变体**：`data-slot` 名 + `data-variant` / `data-tone` / `data-size` 值。
- 下标 `[n]` 表示同类第 n 个（1 起）；`field[2]` = 筛选条第 2 个控件。

## 2. 词表

### 2.1 区域

| 区域词 | 含义 | 根选择器 / 锚 |
|---|---|---|
| `Shell` | 应用外壳 | `AppShell`（`.uh-shell`） |
| `Region` | 页面内一块区域 | `PageHeader` / `FilterBar` / `DataTable` / `ReadoutStrip` / `BulkBar` / `Detail` / `Toc` / `Section` / `Toolbar` / `PageState` |
| `Comp` | 单个组件 | 其余全部组件 |

### 2.2 Shell.*（布局类）

| 名字 | 中文 | 实现 |
|---|---|---|
| `Shell.Sidebar` | 侧栏 | `Sidebar` |
| `Shell.Sidebar.Item` | 侧栏条目 | `Sidebar.Item`（`data-slot="sidebar-item"`） |
| `Shell.Sidebar.Group` | 侧栏分组 | `Sidebar.Group` |
| `Shell.Topbar` | 顶栏 | `Topbar` |
| `Shell.Topbar.Title` | 顶栏标题 | `Topbar.Title` |
| `Shell.Topbar.Actions` | 顶栏操作区 | `Topbar.Actions` |
| `Shell.Content` | 内容区 | `AppShell.Content`（`.uh-shell-content`） |

### 2.3 Region.*（页面区模式）

| 名字 | 中文 | 主要部位（`data-slot`） |
|---|---|---|
| `Region.PageHeader` | 页头 | `title` `description` `badge` `breadcrumb` `actions` `meta` |
| `Region.FilterBar` | 筛选条 | `field` `search` `select` `date` `reset` `apply` `extra` |
| `Region.Toolbar` | 工具栏 | `start` `end` `actions` |
| `Region.DataTable` | 数据表 | `header` `row` `cell` `toolbar` `pagination` `empty` `bulk` |
| `Region.PageState` | 页状态 | `loading` `error` `empty` `forbidden` |
| `Region.ReadoutStrip` | 读数列（统计条） | `item` `label` `value` `delta` |
| `Region.BulkBar` | 批量操作条 | `count` `actions` `clear` |
| `Region.Detail` | 详情栏 | `header` `body` `footer` `meta` |
| `Region.Toc` | 页内目录 | `item` `level` |
| `Region.Section` | 分节 | `header` `body` `footer` |

### 2.4 Comp.*（L1 原语，中文名见 registry `zh`）

Button 按钮 · IconButton 图标按钮 · Input 输入框 · Textarea 多行输入 · Select 下拉选择 · Checkbox 复选框 · Switch 开关 · Radio 单选 · Segmented 分段控制 · Tabs 标签页 · Badge 徽章 · Tag 标签 · StatusBadge 状态徽章 · Avatar 头像 · Card 卡片 · Surface 面板 · Section 分节 · Dialog 对话框 · ConfirmDialog 确认框 · Drawer 抽屉 · Toast 轻提示 · Tooltip 提示气泡 · Popover 气泡卡 · Alert 提示条 · Progress 进度条 · Skeleton 骨架屏 · Spinner 加载图标 · Tree 树 · Timeline 时间线 · EmptyState 空状态 · PageState 页状态 · Pagination 分页 · Field 表单项 · FormRow 表单行 · Stack 竖排 · Row 横排 · Grid 网格 · Divider 分割线

### 2.5 变体词（可拼在最后一段）

`solid` 实心 · `soft` 浅底 · `outline` 描边 · `ghost` 幽灵 · `link` 链接 ·
`sm/md/lg` 小/中/大 · `icon` 图标 ·
`neutral/brand/success/warning/danger/info` 中性/品牌/成功/警告/危险/信息 ·
`open/closed` 开/关 · `loading` 加载中 · `disabled` 禁用 · `invalid` 无效 · `active` 选中

### 2.6 部位词（data-slot，通用）

`root` 根 · `header` 头 · `title` 标题 · `description` 描述 · `actions` 操作区 · `body` 主体 · `footer` 尾 · `icon` 图标 · `label` 文案 · `trigger` 触发器 · `content` 内容 · `item` 条目 · `indicator` 指示器 · `empty` 空态 · `error` 错误态 · `pagination` 分页

## 3. 对话句式（用户对 AI 说）

| 句式 | 例子 | AI 动作 |
|---|---|---|
| `[区域.组件.部位] → 改成 [什么]` | `Region.PageHeader.actions → 加一个"导出"按钮` | 找 `PageHeader` 的 actions slot，改页面组合 |
| `只动 X，别碰 Y` | `只动 Region.FilterBar.field[2] 的宽度，别碰其他筛选条` | 限定改动范围（声明 diff 边界） |
| `给我看 X 的 demo` | `给我看 DataTable 的 demo` | 给 `/components/data-table` 截图/链接 |
| `打开标注模式` | — | 开 `?inspect=1` |
| `为什么是 X 不是 Y` | `为什么是 StatusBadge 不是 Badge` | 查 registry `zh`，答规则（06 第 1 节） |
| `还有谁在用 X` | `还有谁在用 PageHeader` | 列 registry `usedBy` |
| `X 换个主题看看` | `DataTable 换 caliber 看` | 切 `data-uh-theme="caliber"` 截图 |

**不接受的含糊说法**（AI 要回问一句具体是哪）：`这个头`、`那个按钮`、`上面那块`。回问 ≤ 1 句，给 2–3 个候选 `区域.组件.部位` 让用户点。

## 4. `?inspect=1` 标注模式

在任何 ui-hub 组件页面（以及 mtc 接入后的 app 页面）URL 加 `?inspect=1`：

- 鼠标悬停任意 `data-slot` 元素 → 浮层标签显示三行：
  1. 中文名 + 语法名：`页头 · Region.PageHeader`
  2. `data-slot` + 变体：`slot=header · variant=default`
  3. 源码路径：`packages/patterns/src/page-header/PageHeader.tsx:14`（开发态读 sourcemap；生产不显示路径）
- 点击 → 复制 `Region.PageHeader` 到剪贴板，可直接贴给 AI。
- 快捷键 `Alt+Shift+I` 开关。
- 实现：`@ui-hub/core` 的 `InspectOverlay`（只在 `?inspect=1` 时挂载，非默认依赖）。
- 组件根节点必须带 `data-slot` — 这是 inspect 能工作的前提，写进 lint（`check-registry` 检查 demo 根元素有 `data-slot`）。

## 5. 与「命名唯一」的关系

- 每个组件在 registry 有且只有一个 `zh`；别名只进 `zhAliases`，不进正式称呼。
- 区域词（Shell / Region / Comp）固定，不许造新词。
- 新组件命名冲突时以 registry 为准；`PageHeader` 不再叫「头部」「标题栏」，统一「页头」。
