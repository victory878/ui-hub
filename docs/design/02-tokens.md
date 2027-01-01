# 02 · 令牌体系（tokens）

> 唯一源：`packages/tokens/tokens.json`（数据）+ `packages/tokens/src/tokens.css`（生成物）。
> 前缀统一 `--uh-`。分三层：**primitive → semantic → component**。组件样式只允许引用后两层。

## 1. 三层与命名规则

| 层 | 例 | 谁引用 | 规则 |
|---|---|---|---|
| primitive 原语 | `--uh-color-neutral-900`、`--uh-space-4` | **只有 semantic 层/themes** | 带色阶/尺寸阶梯；不得出现在组件 CSS |
| semantic 语义 | `--uh-bg-surface`、`--uh-fg-muted`、`--uh-brand`、`--uh-radius-control` | 组件 CSS、patterns、页面 | 描述用途不描述外观；可被主题覆盖 |
| component 组件 | `--uh-btn-bg`、`--uh-btn-h`、`--uh-btn-radius` | 仅该组件 CSS 自己 | 声明在组件 CSS 顶部，默认值= semantic |

命名：`--uh-<category>[-<modifier>…]`，全小写 kebab；状态用后缀 `-hover / -active / -focus / -disabled`；
尺寸档：`2xs, xs, sm, md, lg, xl, 2xl`；不得自造缩写（`fs`、`rad` 之类不进 token 名）。

## 2. primitive 清单（阶梯）

| 类别 | 档位 | 说明 |
|---|---|---|
| color | neutral 50–950；brand 50–900；success/warning/danger/info 各 50–700 | 原语色板，唯一来源 |
| space | 0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16 | 1 = 4px |
| radius | none, xs(2), sm(4), md(8), lg(12), xl(16), full(9999) | |
| font | sans / mono 字体栈；size xs(12) … 2xl(24)；weight 400/500/600/700；leading tight/normal/relaxed | |
| shadow | xs, sm, md, lg | 主题可整体改（lumen 软，caliber 硬） |
| motion | duration fast(120) / base(180) / slow(280) ms；ease standard / out / in-out | |
| z | base(0) / sticky(10) / dropdown(20) / overlay(30) / modal(40) / toast(50) / tooltip(60) | |
| size（控件高） | control-sm(28) / control-md(32) / control-lg(40)；icon-sm(28) / icon-md(32) / icon-lg(40) | 乘 `--uh-density-scale` |

## 3. semantic 清单（主题契约 `themeContract`）

主题**必须**给每一项赋值（`tokens.json → themeContract` 可机检）。

**底色 / 前景**
`--uh-bg-canvas` `--uh-bg-surface` `--uh-bg-subtle` `--uh-bg-muted` `--uh-bg-elevated` `--uh-bg-overlay`
`--uh-fg` `--uh-fg-muted` `--uh-fg-subtle` `--uh-fg-disabled` `--uh-fg-on-brand`

**边框 / 焦点**
`--uh-border` `--uh-border-strong` `--uh-border-subtle` `--uh-focus-ring`（色）

**意图色（每色 4 件套：色 / 底 / 边 / 前景）**
`--uh-brand` `-hover` `-soft` `-fg`；
`--uh-success` `-soft` `-border` `-fg` —— warning / danger / info 同构。

**形状与层次**
`--uh-radius-control` `--uh-radius-card` `--uh-radius-popover` `--uh-radius-pill`
`--uh-shadow-card` `--uh-shadow-popover` `--uh-shadow-none`
`--uh-border-width`（1px）

**字**
`--uh-font-sans` `--uh-font-mono` `--uh-text-xs|sm|md|lg|xl|2xl` `--uh-weight-normal|medium|semibold`
`--uh-leading-tight|normal`

**间距 / 密度**
`--uh-pad-control-x` `--uh-pad-control-y` `--uh-pad-card` `--uh-pad-section` `--uh-gap-inline` `--uh-gap-stack`
`--uh-control-h-sm|md|lg` `--uh-density-scale` `--uh-density`（语义名：comfortable / compact / spacious）

**动效**
`--uh-motion-duration`（= fast / base / slow）`--uh-motion-ease`

**层级**
`--uh-z-sticky|dropdown|overlay|modal|toast|tooltip`

## 4. 组件令牌（示例：Button）

组件 CSS 顶部自己声明，禁止外部改它来改风格（改主题）：

```css
.uh-btn {
  --uh-btn-h: var(--uh-control-h-md);
  --uh-btn-px: var(--uh-pad-control-x);
  --uh-btn-radius: var(--uh-radius-control);
  --uh-btn-bg: var(--uh-brand);
  --uh-btn-fg: var(--uh-fg-on-brand);
  --uh-btn-border: transparent;
  --uh-btn-weight: 500;
  --uh-btn-font-size: var(--uh-text-sm);
  height: var(--uh-btn-h); padding-inline: var(--uh-btn-px);
  border-radius: var(--uh-btn-radius); background: var(--uh-btn-bg); color: var(--uh-btn-fg);
  font-size: var(--uh-btn-font-size); font-weight: var(--uh-btn-weight);
}
```

变体只改组件令牌（`Button[variant="outline"] { --uh-btn-bg: transparent; --uh-btn-border: var(--uh-border-strong); }`），不出现字面色值。

## 5. 三套主题（本仓自带，对应 mtc 的 B2 / B1 + 自用）

| 主题 | 来源 | 性格 | 关键覆写 |
|---|---|---|---|
| `default` | 新建 | 中性、克制、密度中等 | 品牌蓝、radius-control 8、shadow 中性 |
| `lumen` | `app-style/themes/lumen.css`（B2 LUMEN） | 柔和、圆润、留白大 | radius-control 12、radius-card 16、软阴影、青绿 brand、密度 comfortable |
| `caliber` | app-style B1 CALIBER | 锐利、紧凑、工程感 | radius-control 2–4、硬边、密度 compact、等宽数字 |

`tokens.json → themes.<name>` 只写**语义层**的键（值为字面量或 `var(--uh-color-…)` 引用）。切换主题 = 给根节点加 `data-uh-theme="lumen"` / `"caliber"`（详见 `03-theme.md`）。

## 6. 密度

`--uh-density-scale`：comfortable 1 / compact 0.875 / spacious 1.125。
控件高、行高、内边距全部乘它：`--uh-control-h-lg: calc(var(--uh-size-40) * var(--uh-density-scale))`。
密度 ≠ 主题：同一主题可切密度；`data-uh-density="compact"` 单独设。

## 7. 验收与 lint

- `stylelint`：`declaration-value` 出现 `#`、`rgb(`、`hsl(`、`px` 字面量（`0` 与 `1px` 边框除外）→ 报错，要求改用 `var(--uh-*)`。
- `scripts/check-tokens.mjs`：① 每个主题必须满足 `themeContract`；② 组件 CSS 不得直接引用 `--uh-color-*-NNN`（primitive）；③ token 名唯一。
- 对比度：`scripts/contrast.mjs`（沿用 app-style）对 `fg/bg` 组合出 AA 报告。
