# 03 · 主题机制（theme）

> 一句话：**主题 = 一份覆盖语义 token 的 CSS 文件**；换主题不改任何组件代码。

## 1. 事实

- 组件只认 semantic / component 变量（`02-tokens.md`）。
- 主题文件只写 semantic 变量的赋值，**不写选择器之外的样式**，不写组件类。
- 项目风格差异 → 项目自己的主题文件；组件库里的 `default / lumen / caliber` 只是随包自带的例子。

## 2. 文件形态

```css
/* packages/tokens/themes/lumen.css */
[data-uh-theme="lumen"] {
  --uh-bg-canvas: #f7f9fb;
  --uh-bg-surface: #ffffff;
  --uh-brand: #0f8f7a;
  --uh-brand-hover: #0c7566;
  --uh-radius-control: 12px;
  --uh-radius-card: 16px;
  --uh-shadow-card: 0 1px 2px rgb(15 23 42 / 0.06), 0 8px 24px rgb(15 23 42 / 0.08);
  --uh-control-h-md: 36px;
  --uh-density-scale: 1;
  /* …themeContract 全部键 */
}
```

`tokens.json` 的 `themes.lumen` 是同一份数据的机器可读形式；`src/tokens.css` 由脚本从 `tokens.json` 生成，主题文件也是生成物（不手改两份）。

## 3. 生效方式

```ts
// app 入口（只做一次）
import '@ui-hub/tokens/tokens.css';       // :root 默认主题（default）
import '@ui-hub/tokens/themes/lumen.css'; // 选一个基础主题（可选）
import './theme-mtc.css';                 // 项目自己的覆盖
```

```html
<html data-uh-theme="mtc" data-uh-density="comfortable">
```

**优先级（从低到高）**

1. `:root`（default 主题，`tokens.css` 自带）
2. `[data-uh-theme="<base>"]`（库自带主题，如 lumen / caliber）
3. `[data-uh-theme="<project>"]`（项目主题文件）
4. `[data-uh-density="compact|spacious"]`（密度，只能改 `--uh-density-scale` 及联动控件高）
5. 组件实例 `style="--uh-btn-radius: 0"`（一次性特例，评审时记录）

项目主题若想继承基础主题，直接写 `[data-uh-theme="mtc"] { … }`，只写要变的键，其余从 `:root` 继承。
若想「从 lumen 起改」：`<html data-uh-theme="mtc">` 且 `theme-mtc.css` 用 `@import` 或 `[data-uh-theme="mtc"]` 内先铺 lumen 的键（生成脚本支持 `extends: "lumen"`，会把 lumen 的键展开到 mtc 选择器里）。

## 4. 主题 JSON（meta 文件，项目侧）

```json
{
  "name": "mtc",
  "extends": "lumen",
  "overrides": {
    "--uh-brand": "#2f6fed",
    "--uh-radius-control": "10px"
  }
}
```

`ui-hub` 的生成脚本 `scripts/build-theme.mjs <meta.json>` 校验 `themeContract` → 输出 `theme-mtc.css`。
（Phase 2 才做脚本；Phase 1 先定格式。）

## 5. 约束（写进 lint / CI）

| 规则 | 说明 |
|---|---|
| 主题文件只能出现 token 赋值 | 出现 `display`/`padding`/类选择器 → 报错 |
| 每个主题必须覆盖 `themeContract` | 缺一个键 → CI 失败（`scripts/check-themes.mjs`） |
| 主题文件大小 ≤ 8 KB（压缩前） | 防止塞样式 |
| 组件 CSS 不得出现 `[data-uh-theme=…]` 分支 | 禁止「这个主题下组件长另一个样」的写法 |
| 项目主题文件名 `theme-<project>.css` | 归档规范 |

## 6. 与 mtc 的对应

- `app-style/themes/lumen.css` → `packages/tokens/themes/lumen.css`（键名改 `--app-*` → `--uh-*`，一份映射表在 `08-migration-mtc.md`）。
- CALIBER（B1）→ `themes/caliber.css`。
- mtc 最终用哪个：`theme-mtc.css extends lumen`（admin 侧），前台可另建 `theme-mtc-front.css extends default`。**这是「各项目可有不同风格」的落法。**
