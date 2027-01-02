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

## 5. 动效库（`#/motion`，REQ-20270102-07）

文档站 `#/motion` 顶部是 12 条可看、可抄、有出处的动效（`apps/docs/src/MotionGallery.tsx`，只放 docs 层，不进 `packages/ui` 公开 API）：

| id | 中文 | 组 | 来源 · 许可 |
|---|---|---|---|
| `press-swell` | 按压回弹 | 玻璃行为 | 本仓设计（`12-liquid-glass.md`）· MIT |
| `lens-travel` | 透镜滑块标签 | 玻璃行为 | 本仓 GlassTabBar 行为 · MIT |
| `slide-to-confirm` | 滑动确认 | 玻璃行为 | `@ui-hub/ui` · GlassSlideToConfirm · MIT |
| `unfold-popover` | 展开浮层 | 玻璃行为 | 本仓设计 · MIT |
| `sweep-page` | 整页波带翻页 | 玻璃行为 | View Transitions 思路 + 本仓自写 · MIT |
| `magnetic-button` | 磁吸按钮 | 开源同款自写 | 参考 Hover.dev / Aceternity UI 观感，本仓自写 |
| `beam-border` | 光束渐变边框 | 开源同款自写 | 参照 Magic UI Border Beam（MIT），本仓自写 |
| `scroll-reveal` | 滚动显现 | 开源同款自写 | 参照 AOS / Motion 观感，IntersectionObserver 自写 |
| `number-roll` | 数字滚动 | 开源同款自写 | 参照 Number Flow（MIT），本仓自写 |
| `type-split` | 文字逐字入场 | 开源同款自写 | 参照 SplitType / Motion 观感，本仓自写 |
| `num-tag-card` | 编号标签卡入场 | 抖音笔记 | REQ-20261229-06 笔记归纳，本仓自写（未取用视频素材） |
| `chapter-progress` | 章节进度条 | 抖音笔记 | REQ-20261229-06 笔记归纳，本仓自写（未取用视频素材） |

规则：

- **只用 token**：时长/曲线一律 `var(--uh-motion-duration-*)` / `var(--uh-motion-ease-*)`，错峰用乘法 `calc(var(--uh-motion-duration-fast) * 0.25 * var(--i))`，不写毫秒字面量。
- **条目必须四说明**：何时用 / 别用 / `prefers-reduced-motion` 下表现 / 来源 · 许可。
- **reduced-motion 兜底**：每条动画只写在 `@media (prefers-reduced-motion: no-preference)` 里，`reduce` 时默认态就是终态（全程不动）；需要 JS 参与的（磁吸、滚动显现、整页翻页）另在逻辑里判 `matchMedia` 直接跳过。
- **闭源/受版权保护的效果**：只照观感自己重写，不复制源码、图片、视频；来源写「灵感来源 + 链接」，开源条目在 `license` 里标 MIT 等；`#/links` 的开源动效库分组同样标 license。
- **验收**：`scripts/check-docs.mjs` 断言每条都有 live 舞台、非空源码、元信息四项齐全、舞台可见，条数 ≥ 8。
