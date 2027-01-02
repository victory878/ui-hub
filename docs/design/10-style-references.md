# 10 · 风格参照库（Style References）

> 约定：**新项目先从这里挑一份参照开跑**；六份都不合口味，再走「找参考 → 定新参照」的流程（见 §4）。
> 参照 = 一份 `tokens.json` 里的 theme 覆盖（只改 semantic，不改组件代码）。docs 站 `/themes` 页会把 6 套并排渲染同一组组件，肉眼对比直接看那里。

## 1. 六份参照一览

| # | id | 气质 | 对标来源 | 底色 / 主色 | 圆角（控件/卡） | 密度（控件高 md） | 卡片内边距 | 适合 | 不适合 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `default` | 中性、无主张的基础版 | 无（语义基线） | `#ffffff` / 蓝（primitive 默认） | 8px / 12px | 32px | — | 不想挑风格时的兜底；组件验收基准 | 想让人记住的产品 |
| 2 | `lumen` | 柔圆、青绿、留白足 | Vercel 系仪表 + Element Plus 亲和感 | `#f7f9fb` / `#0f8f7a` | 12px / 16px | 36px | 20px | 面向老师/学生/家长的教育端、久看不累的中后台 | 高密度数据墙 |
| 3 | `caliber` | 锐利、冷蓝、几乎无圆角 | Linear / GitHub Primer 的理性味 | `#f6f7f9` / `#1d4ed8` | 2px / 4px | 32px | 12px | 运维台、权限/审计/配置类「规矩重」的页面 | 面向学生的产品页 |
| 4 | `console` | 细线、灰蓝、小而密 | Grafana / Datadog / Ant Design 数据台 | `#eef1f5` / `#1f6feb` | 3px / 4px | 30px（sm 26 / lg 36） | 12px | 监控、列表面、指标墙、一屏看得下的数据 | 阅读型内容、营销页 |
| 5 | `editorial` | 暖纸、琥珀、字大行距宽 | Notion / Stripe 文档 / 教材排版 | `#faf7f1` / `#b45309` | 6px / 10px | 36px（行距 1.65） | 24px | 讲义、文档、备课、内容型页面、长文阅读 | 网格很密的表 |
| 6 | `nocturne` | 暗色、深蓝灰、高对比 | Vercel Dark / Raycast / Supabase 暗色 | `#0b0f14` / `#5b8def` | 8px / 12px | 32px | 16px | 大屏常驻、夜间值守、IDE 旁工作台 | 打印 / 投影亮场 |

> 深色另外要修的一套：`nocturne` 同时覆盖了 `success/warning/danger/info` 及其 soft/border/fg 五件套——别的浅色主题不动它们。

## 2. 每份参照动了哪些 token（关键差异，写入 tokens.json 原文）

- **lumen**：`bg.canvas #f7f9fb`，`brand #0f8f7a`，`brand.hover #0c7566`，`brand.soft #e6f6f2`，`focus.ring #1aa38c`，`radius.control 12px`，`radius.card 16px`，`radius.popover 12px`，`pad.card 20px`，`pad.section 28px`，`control.h.md 36px`，`border #dfe7ee`，`fg #0f1f2e`，`fg.muted #52606f`。
- **caliber**：`bg.canvas #f6f7f9`，`brand #1d4ed8`，`brand.soft #e8efff`，`focus.ring #2563eb`，`radius.control 2px`，`radius.card 4px`，`shadow.card 0 0 0 1px rgb(17 24 39 / 0.06)`（用描边代替投影），`pad.card 12px`，`pad.section 16px`，`border #d1d5db`，`border.strong #9ca3af`。
- **console**：`bg.canvas #eef1f5`，`brand #1f6feb`，`radius.control 3px`，`radius.card 4px`，`shadow.card 0 1px 0 rgb(15 23 42 / 0.06)`，`pad.card 12px`，`pad.section 16px`，**`control.h.sm 26px` / `md 30px` / `lg 36px`**，`border #cfd8e3`，`border.strong #9fb0c3`。
- **editorial**：`bg.canvas #faf7f1`，`bg.surface #fffdf8`，`bg.subtle #f3eee4`，`brand #b45309`，`brand.soft #fdf1e3`，`radius.control 6px`，`radius.card 10px`，`pad.card 24px`，`pad.section 32px`，`control.h.md 36px`，**`leading.normal 1.65`**，`border #e4dccd`，`fg #2a2118`。
- **nocturne**：`bg.canvas #0b0f14`，`bg.surface #121822`，`bg.subtle #18202b`，`fg #e6edf3`，`fg.muted #9fb0c0`，`brand #5b8def`，`brand.soft #16233a`，`brand.fg #06101f`，`border #243040`，`border.strong #35465a`，`radius.control 8px`，`radius.card 12px`，`shadow.popover 0 12px 32px rgb(0 0 0 / 0.5)` + 全套 status 色（`success #34d399`…）。

## 3. 怎么用一份参照

```tsx
// 应用根节点：一份主题 + 一个密度，其他什么都不用改
<html data-uh-theme="console" data-uh-density="comfortable">

// 局部不想跟主题走（如暗色预览框）
<div data-uh-theme="nocturne">...</div>

// 项目自己的微调：项目主题 extends 参照，只写差异项
// packages/tokens/tokens.json → themes["mtc"] = { "extends": "lumen", "overrides": { "brand": "#..." } }
```

- **选型只看两列**：气质 + 适合；别逐条对 token。
- **一套产品只用一个参照**（同一主题 id），页面内不混两套。
- **密度与主题正交**：同一参照可选 `comfortable / compact / spacious` 三档。
- 项目品牌色 = 在选定参照上写 `extends` + 只覆盖 `brand.*`、`focus.ring` 这两三键，其余别动。

## 4. 六份都不合：走「找参考」流程

1. **找 3–5 张真参照**：抓真实产品的界面截图/URL 并记下来源（来源站 + 页面 + 日期）。
2. **抽 3 条特征**：一句话写清「像谁、不像谁」，例如「像 Stripe 的克制，但更暖；圆角 8，不用阴影」。
3. **从最接近的一份 `extends`**，只写差异 token（≤15 个键），在 `tokens.json` 的 `themes` 里加新 id。
4. `pnpm tokens` 重建 → 打开 docs 站 `/themes` 看并排对比，**先确认再定稿**。
5. 写进本文件第 1 节表格（加一行），并在 `registry` 里给「首个使用的项目」记到 `usedBy`。

## 5. 外部参照源清单（找参考时先翻这些，省得瞎找）

| 参照源 | 看什么 | 风格 |
|---|---|---|
| shadcn/ui Themes（themes.shadcn.com） | 同一套组件的多主题变体 | 任意色相 / 圆角 / 字体 |
| Element Plus（element-plus.org） | 中后台控件尺寸、密度 | 中性蓝、圆角 4 |
| Ant Design（ant.design） | 数据密集后台的表单/表格密度 | 中性蓝、圆角 6–8 |
| Linear / Vercel Geist / Raycast | 锐利、暗色、高对比 | 深色为主 |
| Notion / Stripe Docs | 文档、长文阅读 | 暖纸 / 克制排版 |
| Grafana / Datadog | 指标墙、监控面板 | 深灰或高对比，小字号 |
| GitHub Primer / Salesforce Lightning | 企业表单与权限台 | 中性灰蓝 |
| Radix Themes / Carbon / Polaris | 可访问性与 token 分层 | 中性可搭配 |
| Dribbble / Mobbin（搜索 "admin dashboard"） | 新面貌的灵感（抽特征，不照抄） | 任意 |

### 5.1 友链页（`#/links`，REQ-20270102-07）

- 文档站新增 `#/links`（`apps/docs/src/LinksPage.tsx`），数据唯一来源 `apps/docs/src/links-data.ts`：**5 组 57 条** —— 抖音 UI/UX 关注（8，抖音站内搜索直达，该站不支持 HEAD 只能 GET 兜底）/ 开源动效库（16）/ 设计灵感站（6）/ 主题与设计系统参照（14，即 §5 与 §1 的参照源外链）/ 速查工具（13）。
- 每条字段：名称、链接、一句话说明、分组；开源条目带 `license`。闭源/受版权保护的效果只在 `#/motion` 里自写实现，本页只放链接、不搬内容。
- 查活链：`pnpm check:links`（`scripts/check-links.mjs`）直接 import `links-data.ts`，先 HEAD、失败或 ≥400 再 GET 兜底，并发 3、每链接最多 3 次退避重试；有死链 exit 1。最近一次：**5 组 / 57 条，死链 0（HEAD 49，HEAD+GET 8）**。
- 验收：`scripts/check-docs.mjs` 断言 ≥4 组、每条有名称、一句话、`https://` 链接。

## 6. 当前的 6 份是否「够了」

- 中后台 / 教育端 / 文档 / 数据 / 暗色，五类常见场景已覆盖。
- 尚未覆盖、需要时再新做：
  - **品牌营销页**（强插画、大字号、非仪表盘）——现有 6 份都不适合；
  - **移动端 / 小程序**（触控尺寸 44px 起）——需要一套 `touch` 密度或单独参照；
  - **打印 / 导出讲义**——需要 `print` 变体（黑白、无阴影）。
- 遇到这三类，直接按 §4 流程新开一份参照，不要硬套。

## 7. 与组件库的边界

- 参照**只管 token**（色、圆角、尺寸、间距、行距、阴影），**不改组件结构、不改命名、不加 variant**。
- 组件新 variant 走 `09-governance.md` 的 8 步流程；`tone` 用 6 个语义色槽，不新造颜色名。
- 任何项目私改样式不走 `--uh-*` 而是写死色值 → `check-tokens` 报错。

---

*2027-01-01 · Phase 2 交付 · relates: 02-tokens.md / 03-theme.md / 06-registry-docs.md*
