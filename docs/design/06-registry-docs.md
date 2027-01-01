# 06 · 注册表（registry）与文档总站（apps/docs）

## 1. 注册表是唯一入口

`registry/components.json` 是组件清单的**唯一真相源**：中文名、所属层、变体、状态、源码路径、demo 页、用谁。文档站、搜索、命名语言、迁移映射全从它派生。

### 1.1 schema

```json
{
  "version": "0.1.0",
  "updatedAt": "2027-01-01",
  "components": [
    {
      "id": "button",
      "name": "Button",
      "zh": "按钮",
      "layer": "ui",
      "status": "stable",
      "since": "0.1.0",
      "variants": ["solid", "soft", "outline", "ghost", "link"],
      "tones": ["neutral", "brand", "danger"],
      "sizes": ["sm", "md", "lg"],
      "parts": ["root", "icon", "label", "spinner"],
      "tokens": ["--uh-btn-bg", "--uh-btn-h", "--uh-btn-radius"],
      "source": "packages/ui/src/button/Button.tsx",
      "demo": "/components/button",
      "usedBy": ["mtc/app-admin"],
      "replaces": ["mtc:app-frontend/src/components/ui/button.tsx", "mtc:app-frontend/src/mtc-design-system/MtcButton.tsx"],
      "owner": "ui-hub"
    }
  ]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | ✓ | kebab-case，全表唯一；= 目录名 = demo 路由段 = 搜索主键 |
| `name` | ✓ | PascalCase 导出名 |
| `zh` | ✓ | 中文名（UI 语言用，见 07）；一个组件只能有一个首选中文名 |
| `zhAliases` |  | 同义词（「全选框」「表格」「下拉」…），进搜索 |
| `layer` | ✓ | `ui` / `pattern` / `layout`（Shell 类） |
| `status` | ✓ | `draft` → `beta` → `stable`；`deprecated`（带 `deprecatedBy`） |
| `since` | ✓ | 首次进 registry 的版本 |
| `variants` / `tones` / `sizes` / `parts` |  | 枚举；`parts` 用 `data-slot` 名 |
| `tokens` |  | 可外部覆盖的组件 token |
| `source` | ✓ | 源码路径（仓库相对） |
| `demo` | ✓ | 文档站路由 |
| `usedBy` |  | 已知使用方（`项目/路径`） |
| `replaces` |  | 被它替代的旧实现（`mtc:<path>`），迁移/删除用 |
| `owner` | ✓ | 维护角色（默认 `ui-hub`） |

### 1.2 状态流转

`draft`（注册了、还没实现）→ `beta`（有实现 + demo，未上产品页）→ `stable`（在至少一个项目页面在用）→ `deprecated`（有 `deprecatedBy`，两个 minor 后删除）。
注册表内 `status=stable` 的条目必须同时满足 `scripts/check-registry.mjs` 的四条（文件存在、有 demo、有测试、有 `usedBy`）。

### 1.3 注册表是「先写规则再写实现」的卡口

任何组件先出现在 `registry/components.json`（`status: draft`），再写 `packages/…/src/<id>/`，再写 demo，再升 beta。没有 registry 条目 = 不允许新组件。

## 2. 文档总站 `apps/docs`（= 前端总站本体）

### 2.1 技术

Vite + React 19 + TS。样式：`@ui-hub/tokens` + 站点自己的 `docs.css`。
- 顶栏：站名「ui-hub 前端总站」、版本、主题切换（default / lumen / caliber）、密度切换（comfortable / compact）。
- 左栏：按分组列组件（来自 `registry/components.json`），带状态点（draft/beta/stable/deprecated）。
- 主区：组件页；`?inspect=1` 打开标注模式（见 07）。
- 顶部搜索：按 `id` / `name` / `zh` / `zhAliases` / `parts` / `tokens` 全字段模糊匹配（cmdk）。

### 2.2 分组（IA，见 `apps/docs/src/ia.json`）

| 组 | 中文 | 放什么 |
|---|---|---|
| `basics` | 基础 | Button, IconButton, Input, Textarea, Select, Checkbox, Switch, Radio, Segmented, Badge, Tag, Avatar |
| `layout` | 布局 | Stack, Row, Grid, Divider, Surface, Card, Section, Split, Panel |
| `data` | 数据 | DataTable, Kpi, StatCard, ReadoutStrip, StatusBadge, Progress, Skeleton, Tree, Timeline, Pagination |
| `feedback` | 反馈 | Dialog, ConfirmDialog, Drawer, Toast, Tooltip, Popover, Alert, EmptyState, PageState, Spinner |
| `navigation` | 导航 | Tabs, Sidebar, Topbar, Breadcrumb, Toc, Pagination 链接 |
| `patterns` | 模式 | AppShell, PageHeader, FilterBar, Toolbar, BulkBar, Detail, FormShell, Queue, WorkbenchPanel |
| `lexicon` | 词表 | UI 命名语言（07）、对话句式、`?inspect` 说明 |

> 一个组件只归一个组（`ia.json` 里唯一）；跨组出现在「相关」链接里，不重复列表。

### 2.3 每个组件页固定五段

1. **Demo**：可交互示例（`<Comp>.demo.tsx` 的默认例子 + 变体矩阵：variant × tone × size × state）。
   有状态切换器（默认 / hover 用 `:hover` 免做开关、disabled、loading、error）。
2. **代码**：可复制的 JSX 片段（与 demo 同源，脚本从 demo 提取，不手写第二份）。
3. **API**：Props 表（名字 / 类型 / 默认 / 说明）+ Events + `data-*` 锚点 + 可覆盖的 CSS token 表。
4. **谁在用**：`usedBy` 列表（项目 + 路径），点击可看 mtc 真实页面截图（Phase 3 补）。
5. **Token**：该组件读取的 semantic / component token 列表，可点去 token 页。

页头还带：`id`、`zh`、状态徽章、来源路径（`packages/ui/src/…`）、`since`、相关组件。

### 2.4 额外页面

| 路由 | 内容 |
|---|---|
| `/` | 总览：分组卡片、最近新增、状态统计（stable/beta/draft/deprecated 计数） |
| `/tokens` | 三张表：primitive / semantic / component；可切主题看同一条 token 的三种值 |
| `/themes` | 主题对比：同一按钮/表格在 default/lumen/caliber 并排 |
| `/lexicon` | 命名语言 + 句式（07）+ 全局词表 |
| `/migrate` | 迁移映射（mtc 四套 → ui-hub），来自 `01` / `08` |
| `/?inspect=1` | 全站标注模式 |

### 2.5 搜索同义词表（示例，放 `ia.json` 的 `synonyms`）

| 用户说 | 命中 |
|---|---|
| 表格 / 数据表 / list | data-table |
| 空状态 / 没数据 | empty-state |
| 页头 / 标题栏 / header | page-header |
| 筛选 / 过滤条 | filter-bar |
| 下拉 / 选择器 | select |
| 弹窗 / 模态框 / modal | dialog |
| 抽屉 / side panel | drawer |
| 提示 / toast / 消息 | toast |
| 统计 / 数字卡 / KPI | kpi, stat-card |
| 徽章 / 标签 / badge | badge, tag, status-badge |

同义词归 `zhAliases`（registry 每条）与 `ia.json.synonyms`（全局）两处，搜索合并。

## 3. 与 `app-docs` 的关系

- `app-docs`（mtc 的零依赖静态文档站）保留，管文字类文档。
- 组件文档**只**在 `apps/docs`；不两边写。
- `apps/docs` 允许静态导出（`vite build`）挂到同域名子路径 `/ui/`。
