# ui-hub — 前端总站

跨项目**前端资产中枢**：设计令牌（tokens）→ 主题（themes）→ 组件库（ui）→ 页面模式（patterns）→ 文档总站（apps/docs）。
所有项目的前端组件以本仓为唯一真相源；项目里不再自建 `components/ui`。

- 在线文档站：**https://victory878.github.io/ui-hub/**（hash 路由，直接打开 `#/themes` 看 6 套主题并排）
- 本机：`pnpm install && pnpm dev` → http://localhost:5175

## 这里有什么

| 路径 | 内容 |
|---|---|
| `packages/tokens/` | 令牌唯一源 `tokens.json` + 生成器 `build.mjs`（106 primitive / 86 semantic，含 9 个 `glass.*`；6 套主题：default / lumen / caliber / console / editorial / nocturne） |
| `packages/core/` | `cn`、`Slot`（asChild + 属性合并）、`useControllableState`、液态玻璃（`glass.ts` / `glass-budget.ts` / `glass-renderer.ts` / `spring.ts` / `glass.css`） |
| `packages/ui/` | 组件库（61 个节点全 beta；15 个带 `material="glass"`） |
| `packages/patterns/` | 页面模式（PageHeader / FilterBar / Toolbar / DataTable / BulkBar 等） |
| `apps/docs/` | 文档总站（Vite + React，hash 路由；72 路由：61 组件 + 11 固定页含 `#/motion` 动效库与 `#/links` 友链） |
| `registry/components.json` | 组件注册表（61 条，全 beta；含 `materialContract.glass`） |
| `docs/design/00–13*.md` | 设计与治理文档（唯一正文；12 = 液态玻璃，13 = 玻璃接入指南） |
| `docs/HANDOFF.md` | 交接文档：现状、待办、决策、踩坑 |
| `PROJECT_PLAN.md` | 规划线：已实现 / 进行中 / 下一步 |

## 命令

```bash
pnpm install      # 安装（pnpm 12+，esbuild 构建批准写在 pnpm-workspace.yaml 的 allowBuilds）
pnpm dev          # 文档站 → http://localhost:5175
pnpm build        # 生成 tokens + 生产构建 apps/docs/dist
pnpm typecheck    # tsc --noEmit
```

## 约定（硬约束）

- 分层依赖只向下：`pages → patterns → ui → core → tokens`。
- 样式只引用 token 变量，不写死色值 / 像素。
- 项目差异用**主题文件覆盖 token** 表达，不改组件代码。
- 新增/修改组件先过 `registry/`，再写实现，再写 demo。

## 部署

- 仓库：<https://github.com/victory878/ui-hub>（public）
- 站点：<https://victory878.github.io/ui-hub/>，发布分支 `gh-pages`（根目录 = `apps/docs/dist` 内容）
- 发布命令：

```bash
pnpm deploy:pages   # 构建 → 用临时 index 把 apps/docs/dist 写成一个提交 → 强推 gh-pages
```

`apps/docs/vite.config.ts` 用相对 `base: "./"`，所以子路径部署可用；不用 GitHub Actions（当前 gh CLI token 没有 `workflow` scope，推不了 `.github/workflows/`）。
