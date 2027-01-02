# 13 · 液态玻璃采用指南（别的项目怎么用）

> 面向**外部消费方**：另一个仓库 / 另一个应用要拿 ui-hub 的液态玻璃（liquid glass）来用。
> 只讲「怎么装、怎么开、注意什么、怎么署名」。设计原理与实测数据在 `12-liquid-glass.md`（§13 Phase E、§15 Phase G、§17 Phase I 附录）。
> 本文不写 mtc 代码，也不改动本仓任何公开 API。

## 0. 一分钟版

1. 接入三个包：`@ui-hub/tokens`（CSS 变量）、`@ui-hub/core`（能力判定 / 预算 / 渲染器）、`@ui-hub/ui`（组件）。
2. 按顺序引 4~5 份 CSS：`tokens.css` → `themes.css` → `@ui-hub/core/glass.css` → `@ui-hub/ui/ui.css`（用 patterns 再引 `@ui-hub/patterns/patterns.css`）。
3. 给 `<html>` 挂 `data-uh-theme="<主题名>"`（6 套：`default` / `lumen` / `caliber` / `console` / `editorial` / `nocturne`）。
4. 组件传 `material="glass"`（不传 = `solid`，即原来的实底样式）。
5. 不要自己检测设备能力、不要自己写降级分支 —— 判定与预算都在 core 里，组件自动处理。

## 1. 装包

ui-hub 的包都是 `"private": true`、不在 npm 上，只能当**源码 workspace 包**消费（package.json 的 `exports` 直接指向 `src/*.ts(x)`，Vite 这类 bundler 直接吃 TS 源码，不需要先 build）。

**方式 A：pnpm workspace 子包（推荐）**

```jsonc
// 宿主仓库 package.json
{
  "dependencies": {
    "@ui-hub/tokens": "workspace:*",
    "@ui-hub/core": "workspace:*",
    "@ui-hub/ui": "workspace:*"
  }
}
```

```yaml
# 宿主 pnpm-workspace.yaml
packages:
  - "apps/*"
  - "../ui-hub/packages/*"     # 把 ui-hub 的三个包挂进本 workspace
```

**方式 B：`file:` 路径依赖（不想改 workspace 时）**

```jsonc
{ "dependencies": {
  "@ui-hub/tokens": "file:../ui-hub/packages/tokens",
  "@ui-hub/core": "file:../ui-hub/packages/core",
  "@ui-hub/ui": "file:../ui-hub/packages/ui"
} }
```

**依赖口径（别踩的三个坑）**

- 宿主自备 `react` / `react-dom`（19），版本要和 `@ui-hub/ui` 声明的 `react ^19` 一致，否则会拿到双 React（hooks 报错）。
- `@ui-hub/ui` 自己声明了 `@radix-ui/react-dialog` 与 `@ui-hub/core`，不用宿主再装；`@ui-hub/core` 只依赖 react。
- 不引 `@ui-sdk/*`，不引 tailwind；ui-hub 的样式全部是 `--uh-*` 变量，任何 CSS 体系都能共存。

## 2. 引 tokens 与主题

```ts
// 应用入口（顺序照抄 apps/docs/src/main.tsx）
import "@ui-hub/tokens/tokens.css";      // 基础变量（primitive + semantic）
import "@ui-hub/tokens/themes.css";      // 6 套主题覆盖
import "@ui-hub/core/glass.css";         // 玻璃基础类 .uh-glass / .uh-glass--flat
import "@ui-hub/ui/ui.css";              // 组件样式
import "@ui-hub/patterns/patterns.css";  // 只有用 patterns 才需要
```

> 直接 `import { Button } from "@ui-hub/ui"` 时，`packages/ui/src/index.ts` 也会副作用引入 `ui.css` / `ui-ext.css` / `@ui-hub/core/glass.css` / `ui-glass.css`；但为了确定性，**仍建议在入口显式引上面几份 CSS**。

- 主题：`document.documentElement.dataset.uhTheme = "lumen"`（等价于 HTML 上 `data-uh-theme="lumen"`）。
- 自建主题：不要改组件、不要改 tokens.json；在项目 CSS 里写
  `[data-uh-theme="mybrand"] { --uh-glass-tint: …; --uh-glass-frost: …; }`，覆盖 semantic 层即可。
- 玻璃相关的 9 个可调 token（改观感只改它们）：

| token | 语义 | 建议范围 |
|---|---|---|
| `--uh-glass-tint` | 玻璃体着色 | 0.07–0.22 |
| `--uh-glass-frost` | CSS 降级时的模糊半径 | 8–16px |
| `--uh-glass-edge` | 边缘描边 / 内高光不透明度 | 0.30–0.50 |
| `--uh-glass-highlight` | 顶部镜面高光不透明度 | 0.25–0.50 |
| `--uh-glass-brand` | 玻璃上的品牌强调色（文字对比 ≥ 4.5） | 主题自带 |
| `--uh-glass-refraction` | WebGL 折射 UV 位移强度（JS 读） | 0–0.3 |
| `--uh-glass-dispersion` | 色散强度（JS 读） | 0–1 |
| `--uh-glass-spring-stiffness` | 弹簧刚度（JS 读） | 420 附近 |
| `--uh-glass-spring-damping` | 弹簧阻尼（JS 读） | 26 附近 |

## 3. 开 glass 变体

- 每个支持的组件都有 `material` 属性：`material="solid"`（默认）｜`material="glass"`。
  - 第一梯队：`Button` / `Slider` / `Tabs` / `Switch` / `Popover` / `Card` / `Dialog` / `Input`
  - 第二梯队：`Checkbox` / `Select` / `Toast` / `DropdownMenu`
  - 玻璃原生组件（没有 solid 版本）：`GlassTabBar`、`GlassSlideToConfirm`、`GlassActionButton`
- 用法：

```tsx
import { Card, Button } from "@ui-hub/ui";

<Card material="glass">…</Card>
<Button material="glass" tone="brand">查看</Button>
```

- 不要直接调 `registerGlassBlurSurface` / `GLASS_FLAT_CLASS` / `readGlassBlurSnapshot`（那是内部实现，组件已经接好）；要读状态用 `useGlassMaterial(...)` 返回的 `{ mode, reason, className, attrs }`。
- 能力判定对外只读一个口子：`import { decideGlass, effectiveGlassBlurBudget } from "@ui-hub/core"`（调试/埋点用；正常使用不需要）。
- 不要自己写 `if (supportWebgl) <GlassCard/> else <Card/>` —— 组件内部已经用 `decideGlass(env)` 选 `webgl` / `css`，超预算自动降级。

## 4. 性能注意

### 4.1 硬上限（`GLASS_LIMITS`，改不了、也不该在项目侧改）

| 限制 | 值 | 含义 |
|---|---|---|
| `maxConcurrent` | 2 | 同屏最多 2 个 WebGL 折射面 |
| `maxSide` | 480px | 单个折射面最长边 |
| `maxViewportRatio` | 0.25 | 折射面面积 ≤ 视口 25% |
| `dprCap` | 1.5 | 折射 canvas 的 DPR 上限 |
| `minDeviceMemory` | 4 | 低于此值判弱端 |
| `minHardwareConcurrency` | 4 | 低于此值判弱端 |
| `cssBlurBudget` | 12 | 强端同屏保留 `backdrop-filter` 的面数（其余加 `.uh-glass--flat`） |
| `cssBlurBudgetWeak` | 1 | 弱端（命中 `WEAK_FALLBACK_REASONS` 之一）的面数（Phase I 重定，真 GPU 参照 5 轮达标） |

- 超预算的玻璃面不是「消失」，而是自动落到 `.uh-glass--flat`：无 blur、无阴影、无过渡、无高光（内容照常可读）。
- 预算由 `effectiveGlassBlurBudget(reasons)` 决定，`IntersectionObserver` 按可见性实时重排，滚动进出视口自动让位。

### 4.2 给接入方的经验规则（有实测支撑）

- **长列表 / 表格不要每行都上玻璃**。400 个玻璃面同时在 DOM 里时，即便只留 1 个 blur，弱端帧率也会从 ~80 fps 掉到个位数（数字见 `12-liquid-glass.md` §15.3、§17）。列表用实体 `Card`，或者只在「首屏 / 当前选中项」上 glass。
- **不要给玻璃面套长时动画**（位移 / 缩放），每一帧都会触发 backdrop 重新合成。
- 同屏的折射面 ≤ 2 是本仓的硬上限，**不要绕过**（绕过 = 每帧多做 3 次纹理采样 + texSubImage2D，DPR 越高越贵）。
- 数字口径：本仓所有性能数字都是「本机 Windows + Chrome 121 + Intel UHD（ANGLE/D3D11）+ CDP 弱端模拟（deviceMemory 4 / hardwareConcurrency 2 / DPR 2 / CPU 4×）」，**不是真手机**。
- 要把玻璃当「装饰层」而不是「布局层」用：玻璃面盖在内容上，不承载布局；这样降级到 flat 时布局不会跳。

## 5. 降级说明（自动，无需应用代码）

`decideGlass(env)` 返回 `{ mode: "webgl" | "css", reasons }`：

| reason | 触发条件 | 结果 |
|---|---|---|
| `no-webgl2` | 不支持 WebGL2 | 全量 CSS 毛玻璃 |
| `reduced-motion` | `prefers-reduced-motion: reduce` | 强制 CSS 模式（不做折射动画） |
| `reduced-transparency` | `prefers-reduced-transparency: reduce` | 实底（`--uh-bg-elevated`）、无 blur |
| `forced-colors` | 系统强制色（高对比模式） | `Canvas` / `CanvasText` 实底、无 blur |
| `low-device-memory` | `deviceMemory < 4` | CSS + 弱端预算 |
| `low-hardware-concurrency` | `hardwareConcurrency < 4` | CSS + 弱端预算 |
| `save-data` | `navigator.connection.saveData` | CSS + 弱端预算 |
| `webglcontextlost` | 运行中 context 丢失 | 当场回落 CSS，`.uh-glass--flat` 兜底；`restoreContext()` 后回到 WebGL |

- 三层兜底：**WebGL 折射 → CSS 毛玻璃（`.uh-glass`）→ 纯实底（`.uh-glass--flat`）**。
- 应用侧**不要**自己写降级分支，也不要根据 UA / 屏幕宽度自己判弱端 —— core 已经做了；自己加一套只会跟预算打架。
- 想要「永不上玻璃」的页面（例如打印页、极长表格页），把该页的组件写成 `material="solid"` 即可，不用改环境。

## 6. 无障碍

- `prefers-reduced-motion` → 强制 CSS 模式并压瞬时过渡（`--uh-motion-duration-instant`）。
- `prefers-reduced-transparency` → 玻璃面改成实底，无 blur。
- `forced-colors: active` → 实底 `Canvas` / 文字 `CanvasText` / 1px `CanvasText` 边框，隐藏 canvas 与高光伪元素；焦点环用 `Highlight`。
- 焦点环独立于玻璃高光：`.uh-glass:focus-visible` 用 `--uh-focus-ring`、`2px`、`outline-offset: 2px`；**不要**在应用里覆盖或去掉它。
- 文字对比：`--uh-glass-brand` 在玻璃表层 ≥ 4.5:1（本仓 `scripts/check-tokens.mjs` 对 6 套主题逐一校验）；自建主题改 tint/edge 后自己复核一次对比度。
- 玻璃只是**视觉层**：状态（选中/禁用/错误/必填）必须仍有文字、图标或 `aria-*` 语义，不能只靠 blur / 高光 / 颜色差表达。
- 输入类组件（`Input` / `Select` / `Checkbox` / `Switch` / `Slider`）的 `aria-label` / `label` 不要省。

## 7. MIT 署名

本仓的 §3 折射渲染器与弹簧动力学衍生自上游：

- 上游：**bilalgursen/liquid-glass**（MIT，Copyright (c) 2026 Bilal Abdullah Gürşen）
- 衍生文件：`packages/core/src/glass-renderer.ts`、`packages/core/src/spring.ts`
- 许可全文：`third_party/liquid-glass/LICENSE`；仓库根 `NOTICE` 有汇总

**接入方要做的**：把上游的 MIT 声明随产品分发出去 —— 在「开源许可 / 关于 / 第三方声明」页列出该版权行与许可文本（或整份保留 `NOTICE` 文件）。本仓自研部分（tokens、组件、CSS、预算调度）不因此受上游约束。

## 8. 不要做

- 不要把 `packages/ui/src/*.css` 拷贝到自己项目里改（丢掉预算 / 降级 / 主题一致性，下次升级对不上）。
- 不要在宿主项目里再造一份 `components/ui` 平行副本（ui-hub 是全项目前端组件唯一真相源）。
- 不要改 `GLASS_LIMITS` 的默认值去适配单个项目：要调观感改 token（§2），要改预算/上限回到 ui-hub 出决策。
- 不要给 glass 面加 `!important` 覆盖 `.uh-glass--flat` 的 `backdrop-filter: none`，会让降级失效。
- 不要在 `material="glass"` 的组件上再手写 `backdrop-filter` / `box-shadow`（双重合成，两套高光打架）。

## 9. 接入自检

- [ ] 4~5 份 CSS 都引了，顺序对（tokens → themes → glass.css → ui.css）
- [ ] `<html data-uh-theme="…">` 已挂，主题切换走 `document.documentElement.dataset.uhTheme`
- [ ] 至少一个组件 `material="glass"`，WebGL2 可用时渲染成 canvas，不支持时退成 `backdrop-filter`
- [ ] 系统开 `reduced-motion` / `reduced-transparency` / 高对比后页面仍可读、焦点环可见
- [ ] 长列表页没有每行玻璃
- [ ] `NOTICE` / MIT 声明已随产品署名
- [ ] 控制台无 WebGL context 泄漏（`webglcontextlost` 不应反复出现）
