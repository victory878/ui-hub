# 11 · 动效（Motion）

> 动效只用 token，不写裸时长/缓动；所有动画都必须能被 `prefers-reduced-motion` 关掉。

## 1. Token

`packages/tokens/tokens.json` → `tiers.primitive.motion`（生成 `--uh-motion-duration-*` / `--uh-motion-ease-*`）与 semantic 别名：

| semantic 键 | CSS 变量 | 值 | 用途 |
|---|---|---|---|
| `motion.fast` | `--uh-motion-fast` | 120ms | hover / 颜色变化 / 小控件状态 |
| `motion.duration` | `--uh-motion-duration` | 180ms | 默认过渡（open/close、背景） |
| `motion.slow` | `--uh-motion-slow` | 280ms | 浮层入场、抽屉、进度条宽度 |
| `motion.xslow` | `--uh-motion-xslow` | 420ms | 大块区域 / 页面级淡入 |
| `motion.ease` | `--uh-motion-ease` | `cubic-bezier(0.2, 0, 0, 1)` | 标准缓动 |

primitive 另有 `instant: 0ms`、`ease.out`（入场减速）、`ease.in-out`、`ease.spring`（指示块 / 位移带轻微回弹）备用；它们直接以 `--uh-motion-duration-*` / `--uh-motion-ease-out` / `--uh-motion-ease-spring` 引用，不再在 semantic 里起同名别名（否则会与 primitive 变量撞名成自引用）。

## 2. 分层原则

- **ui / patterns 只做「状态过渡」和「入场动画」**，不做无限循环的装饰动画（Spinner / Skeleton / Progress indeterminate 除外）。
- 过渡写成 `transition: <prop> var(--uh-motion-duration) var(--uh-motion-ease)`，时长/缓动一律走变量。
- 浮层（Dialog / Drawer / Popover / Tooltip / Toast / Command）用 `data-state="open|closed"` 驱动 keyframes，关闭时保留 180ms 的 `usePresence` 退出帧。
- 列表错峰：`style={{ ["--uh-i"]: i }}` + `animation-delay: calc(var(--uh-i) * 40ms)`，只在入场用一次。
- 位移类动画只用 `transform` / `opacity`；不要动 `width/height/top/left`（抽屉与 grid-rows 折叠除外）。

## 3. 关键帧（`packages/ui/src/ui.css`）

`uh-fade-in` · `uh-fade-up` · `uh-scale-in` · `uh-slide-in-right` · `uh-slide-in-left` · `uh-slide-in-bottom` · `uh-toast-in` · `uh-toast-out` · `uh-shimmer` · `uh-spin` · `uh-progress-indeterminate` · `uh-pulse-dot`

## 4. 无障碍

`ui.css` 顶部统一兜底：

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

状态不允许只靠动效表达（例如 Progress 同时有 `aria-valuenow`，Switch 有 `aria-checked`）。
