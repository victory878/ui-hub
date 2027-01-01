import * as React from "react";
import {
  GLASS_LIMITS,
  SPRING_PRESETS,
  createSpring,
  decideGlass,
  estimateSettleTime,
  getGlassRenderer,
  readGlassTokens,
  useGlassEnvironment,
  type GlassSurfaceHandle,
  type GlassTokenValues,
  type SpringPreset,
} from "@ui-hub/core";
import { Badge, Button, Stack } from "@ui-hub/ui";

/**
 * 液态玻璃调试台（#/glass）：能力检测 + 降级决策 + 调试开关 + token 读数 + 弹簧三档 + WebGL2 演示。
 * 依据 docs/design/12-liquid-glass.md §6/§7/§9 Phase A。
 */

interface Overrides {
  reducedMotion: boolean;
  reducedTransparency: boolean;
  forcedColors: boolean;
  lowMemory: boolean;
  saveData: boolean;
  forceCss: boolean;
}

const NO_OVERRIDES: Overrides = {
  reducedMotion: false,
  reducedTransparency: false,
  forcedColors: false,
  lowMemory: false,
  saveData: false,
  forceCss: false,
};

const OVERRIDE_ROWS: Array<{ key: keyof Overrides; zh: string; hint: string }> = [
  { key: "reducedMotion", zh: "prefers-reduced-motion", hint: "弹簧退化为瞬时，只留 opacity" },
  { key: "reducedTransparency", zh: "prefers-reduced-transparency", hint: "关 backdrop-filter 与折射，换实心 surface" },
  { key: "forcedColors", zh: "forced-colors", hint: "系统色 + 1px 边框" },
  { key: "lowMemory", zh: "deviceMemory < 4", hint: "模拟低端设备，强制 CSS 回退" },
  { key: "saveData", zh: "saveData", hint: "省流模式，强制 CSS 回退" },
  { key: "forceCss", zh: "强制 CSS 回退", hint: "调试用：无条件走 CSS 兜底" },
];

const SPRING_ROWS: Array<{ preset: SpringPreset; zh: string; usage: string }> = [
  { preset: "snappy", zh: "snappy", usage: "按钮按压、Switch、Checkbox、清除钮" },
  { preset: "fluid", zh: "fluid", usage: "Slider 透镜张开、Select 拉伸、Tabs 指示块" },
  { preset: "heavy", zh: "heavy", usage: "Dialog 升起、SlideToConfirm 回弹、DateReel 吸附" },
];

const TOKEN_ROWS: Array<{ key: keyof GlassTokenValues; name: string; unit: string }> = [
  { key: "tint", name: "--uh-glass-tint", unit: "rgba" },
  { key: "frost", name: "--uh-glass-frost", unit: "px" },
  { key: "edge", name: "--uh-glass-edge", unit: "0–1" },
  { key: "refraction", name: "--uh-glass-refraction", unit: "0–0.3" },
  { key: "dispersion", name: "--uh-glass-dispersion", unit: "0–1" },
  { key: "highlight", name: "--uh-glass-highlight", unit: "0–1" },
  { key: "springStiffness", name: "--uh-glass-spring-stiffness", unit: "N/m" },
  { key: "springDamping", name: "--uh-glass-spring-damping", unit: "N·s/m" },
];

function fmtToken(key: keyof GlassTokenValues, t: GlassTokenValues): string {
  const v = t[key];
  if (key === "tint") {
    const [r, g, b, a] = t.tint;
    return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a.toFixed(2)})`;
  }
  return typeof v === "number" ? String(Math.round(v * 1000) / 1000) : String(v);
}

/** 程序化背景：彩带 + 网格，供 shader 折射采样（真实场景应抓取背后 DOM，此处保持零依赖）。 */
function makeBackdropCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, "#6366f1");
  g.addColorStop(0.35, "#ec4899");
  g.addColorStop(0.7, "#f59e0b");
  g.addColorStop(1, "#10b981");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  for (let x = -height; x < width + height; x += 36) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(-0.55);
    ctx.fillRect(0, -height, 12, height * 3);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(15,23,42,0.35)";
  for (let y = 18; y < height; y += 42) {
    for (let x = 18; x < width; x += 42) ctx.fillRect(x, y, 10, 10);
  }
  return c;
}

export function GlassLab({ theme }: { theme: string }) {
  const env = useGlassEnvironment();
  const [ov, setOv] = React.useState<Overrides>(NO_OVERRIDES);

  const effective = React.useMemo(
    () => ({
      ...env,
      reducedMotion: env.reducedMotion || ov.reducedMotion,
      reducedTransparency: env.reducedTransparency || ov.reducedTransparency,
      forcedColors: env.forcedColors || ov.forcedColors,
      deviceMemory: ov.lowMemory ? 2 : env.deviceMemory,
      saveData: env.saveData || ov.saveData,
    }),
    [env, ov]
  );
  const decision = decideGlass(effective);
  const mode: "webgl" | "css" = ov.forceCss ? "css" : decision.mode;
  const reasons = ov.forceCss ? [...decision.reasons, "forced-by-debug"] : decision.reasons;

  React.useEffect(() => {
    document.documentElement.setAttribute("data-uh-glass-mode", mode);
  }, [mode]);

  // 主题切换后读真实 computed 值（等 App 的 data-uh-theme 生效）
  const [tokenVals, setTokenVals] = React.useState<GlassTokenValues>(() => readGlassTokens());
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setTokenVals(readGlassTokens()));
    return () => cancelAnimationFrame(id);
  }, [theme]);

  // ---- 弹簧三档 ----
  const [play, setPlay] = React.useState<{ preset: SpringPreset; value: number; t: number; settled: boolean; overshoot: number } | null>(null);
  const rafRef = React.useRef<number | null>(null);
  React.useEffect(() => () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); }, []);

  const playSpring = (preset: SpringPreset) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (effective.reducedMotion) {
      setPlay({ preset, value: 1, t: 0, settled: true, overshoot: 0 });
      return;
    }
    const config = SPRING_PRESETS[preset];
    const start = performance.now();
    const spring = createSpring(config, 0, { now: () => start });
    spring.setTarget(1, start);
    let peak = 1;
    const loop = (ts: number) => {
      const s = spring.step(ts);
      if (s.value > peak) peak = s.value;
      setPlay({ preset, value: s.value, t: ts - start, settled: s.settled, overshoot: Math.max(0, peak - 1) });
      if (!s.settled && ts - start < 4000) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const toggle = (key: keyof Overrides) => setOv((p) => ({ ...p, [key]: !p[key] }));

  const capRows: Array<[string, string, string]> = [
    ["webgl2", "WebGL2 上下文可用", env.webgl2 ? "true" : "false"],
    ["reducedMotion", "prefers-reduced-motion: reduce", effective.reducedMotion ? "true" : "false"],
    ["reducedTransparency", "prefers-reduced-transparency: reduce", effective.reducedTransparency ? "true" : "false"],
    ["forcedColors", "forced-colors: active", effective.forcedColors ? "true" : "false"],
    ["deviceMemory", "navigator.deviceMemory (GB)", effective.deviceMemory === null ? "未暴露" : `${effective.deviceMemory}`],
    ["hardwareConcurrency", "navigator.hardwareConcurrency", effective.hardwareConcurrency === null ? "未暴露" : `${effective.hardwareConcurrency}`],
    ["saveData", "connection.saveData", effective.saveData ? "true" : "false"],
    ["contextLost", "webglcontextlost", effective.contextLost ? "true" : "false"],
  ];

  return (
    <div className="glass-lab">
      <h1 className="docs-h1">液态玻璃 · Liquid Glass</h1>
      <p className="docs-sub">
        Phase A 底座：<code>--uh-glass-*</code> 八键、弹簧闭式解、WebGL2 单 context 渲染器、能力检测与纯 CSS 回退。
        设计与红线见 <code>docs/design/12-liquid-glass.md</code>。
      </p>

      <h2 className="docs-h2">1 · 能力检测与降级决策</h2>
      <div className="docs-meta" data-glass-decision={mode}>
        <Badge tone={mode === "webgl" ? "success" : "warning"}>当前模式：{mode === "webgl" ? "WebGL2 折射" : "CSS 回退"}</Badge>
        <Badge tone="neutral">原因：{reasons.length ? reasons.join(" · ") : "无"}</Badge>
        <Badge tone="neutral">DPR 上限 {GLASS_LIMITS.dprCap} · 同屏 ≤{GLASS_LIMITS.maxConcurrent} 层 · 单层 ≤{GLASS_LIMITS.maxSide}px / 视口 {Math.round(GLASS_LIMITS.maxViewportRatio * 100)}%</Badge>
      </div>
      <table className="docs-table">
        <thead>
          <tr><th>检测项</th><th>含义</th><th>实测 / 生效值</th></tr>
        </thead>
        <tbody>
          {capRows.map(([k, zh, v]) => (
            <tr key={k}><td><code>{k}</code></td><td>{zh}</td><td><code>{v}</code></td></tr>
          ))}
        </tbody>
      </table>

      <h2 className="docs-h2">2 · 调试开关（模拟性能 / 无障碍降级）</h2>
      <div className="glass-lab-toggles">
        {OVERRIDE_ROWS.map((r) => (
          <label key={r.key} className="glass-lab-toggle">
            <input type="checkbox" checked={ov[r.key]} onChange={() => toggle(r.key)} />
            <span>
              <code>{r.zh}</code>
              <em>{r.hint}</em>
            </span>
          </label>
        ))}
      </div>
      <div className="docs-row" style={{ marginTop: 10 }}>
        <Button variant="outline" size="sm" tone="neutral" onClick={() => setOv(NO_OVERRIDES)}>复位全部开关</Button>
        <span className="docs-muted">根元素当前 <code>data-uh-glass-mode=&quot;{mode}&quot;</code></span>
      </div>

      <h2 className="docs-h2">3 · 当前主题（{theme}）下的玻璃 token</h2>
      <table className="docs-table" data-glass-tokens={theme}>
        <thead>
          <tr><th>语义键</th><th>CSS 变量</th><th>当前值</th><th>单位 / 范围</th></tr>
        </thead>
        <tbody>
          {TOKEN_ROWS.map((r) => (
            <tr key={r.key}>
              <td><code>{r.name.replace("--uh-glass-", "")}</code></td>
              <td><code>{r.name}</code></td>
              <td><code>{fmtToken(r.key, tokenVals)}</code></td>
              <td className="docs-muted">{r.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="docs-muted">主题切换只覆盖这 8 个值；组件与 shader 一律读 computed 值，零硬编码。</p>

      <h2 className="docs-h2">4 · 弹簧三档（闭式解）</h2>
      <table className="docs-table">
        <thead>
          <tr><th>档位</th><th>mass</th><th>stiffness</th><th>damping</th><th>阻尼比 ζ</th><th>CSS 近似</th><th>收敛估算</th><th>适用</th><th /></tr>
        </thead>
        <tbody>
          {SPRING_ROWS.map(({ preset, zh, usage }) => {
            const c = SPRING_PRESETS[preset];
            const zeta = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
            const settle = estimateSettleTime(c, 0, 1, 0);
            return (
              <tr key={preset} data-spring-preset={preset} data-spring-settle-ms={Math.round(settle)}>
                <td><code>{zh}</code></td>
                <td>{c.mass}</td>
                <td>{c.stiffness}</td>
                <td>{c.damping}</td>
                <td>{zeta.toFixed(2)}</td>
                <td><code>{c.cssEase}</code></td>
                <td>{Math.round(settle)} ms</td>
                <td className="docs-muted">{usage}</td>
                <td><Button variant="soft" size="sm" tone="brand" onClick={() => playSpring(preset)}>试一下</Button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="glass-spring-track" data-spring-settled={play?.settled ? "true" : "false"} data-spring-preset={play?.preset ?? "none"} data-spring-value={play ? play.value.toFixed(4) : "0"}>
        <div className="glass-spring-dot" style={{ transform: `translateX(${(play?.value ?? 0) * 180}px)` }} />
      </div>
      <p className="docs-muted">
        {play
          ? `档位 ${play.preset} · 位移 ${play.value.toFixed(3)} · 用时 ${Math.round(play.t)} ms · 过冲 ${(play.overshoot * 100).toFixed(1)}% · ${play.settled ? "已收敛" : "进行中"}${effective.reducedMotion ? "（reduced-motion：瞬时到位）" : ""}`
          : "点任意一档的「试一下」看回落与过冲；reduced-motion 打开时瞬时到位。"}
      </p>

      <h2 className="docs-h2">5 · 玻璃面板：WebGL2 折射 vs 纯 CSS 回退</h2>
      <div className="glass-stage">
        <div className="glass-stage__stripes" aria-hidden="true" />
        <div className="glass-stage__content">
          <GlassSurfaceDemo mode={mode} tokens={tokenVals} />
          <div className="uh-glass glass-lab-css" data-glass-mode="css">
            <div className="glass-lab-css__body">
              <strong>纯 CSS 回退</strong>
              <span className="docs-muted">backdrop-filter 模糊 + 渐变高光 + 内描边（观感约 60–70%，兜底用）</span>
            </div>
          </div>
        </div>
      </div>

      <h2 className="docs-h2">6 · 三种降级模式（无报错检查）</h2>
      <div className="glass-fallback-grid">
        <div className="eq-card">
          <div className="glass-fallback-grid__h">reduced-motion</div>
          <p className="docs-muted">弹簧退化为瞬时（0ms），仅保留 ≤120ms 的 opacity；不位移不缩放不弹跳。</p>
          <Badge tone={effective.reducedMotion ? "warning" : "neutral"}>{effective.reducedMotion ? "生效中" : "未触发"}</Badge>
        </div>
        <div className="eq-card">
          <div className="glass-fallback-grid__h">reduced-transparency</div>
          <p className="docs-muted">关 backdrop-filter 与折射，背景换 <code>--uh-bg-elevated</code> 实心 surface。</p>
          <Badge tone={effective.reducedTransparency ? "warning" : "neutral"}>{effective.reducedTransparency ? "生效中" : "未触发"}</Badge>
        </div>
        <div className="eq-card">
          <div className="glass-fallback-grid__h">forced-colors</div>
          <p className="docs-muted">系统色 Canvas / CanvasText / Highlight，保留 1px 边框。</p>
          <Badge tone={effective.forcedColors ? "warning" : "neutral"}>{effective.forcedColors ? "生效中" : "未触发"}</Badge>
        </div>
        <div className="eq-card">
          <div className="glass-fallback-grid__h">webglcontextlost</div>
          <p className="docs-muted">上下文丢失时全部句柄降级 CSS 并通知订阅者；恢复后重编 shader、标脏重绘。</p>
          <Badge tone={effective.contextLost ? "warning" : "neutral"}>{effective.contextLost ? "已丢失" : "正常"}</Badge>
        </div>
      </div>

      <p className="glass-lab-credit">
        机制层参考 <a href="https://github.com/bilalgursen/liquid-glass" target="_blank" rel="noreferrer">bilalgursen/liquid-glass</a>（MIT）与
        <a href="https://liquidglass.onemorethink.dev" target="_blank" rel="noreferrer"> liquidglass.onemorethink.dev</a>；行为层与样式为 ui-hub 重写，署名见根目录 <code>NOTICE</code>。
      </p>
    </div>
  );
}

/** WebGL2 玻璃面：向单例渲染器申请句柄，挂 canvas、喂程序化背景、按按压弹簧驱动折射。 */
function GlassSurfaceDemo({ mode, tokens }: { mode: "webgl" | "css"; tokens: GlassTokenValues }) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const handleRef = React.useRef<GlassSurfaceHandle | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const [status, setStatus] = React.useState("未初始化");

  const params = React.useMemo(
    () => ({
      tint: tokens.tint,
      frost: tokens.frost,
      edge: tokens.edge,
      refraction: tokens.refraction,
      dispersion: tokens.dispersion,
      highlight: tokens.highlight,
    }),
    [tokens]
  );

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (mode !== "webgl") {
      setStatus("CSS 回退 · data-glass-mode=css");
      return;
    }
    const renderer = getGlassRenderer();
    if (!renderer) {
      setStatus("CSS 回退 · WebGL2 不可用");
      return;
    }
    const rect = host.getBoundingClientRect();
    const w = Math.round(Math.min(Math.max(rect.width || 320, 120), GLASS_LIMITS.maxSide));
    const h = Math.round(Math.min(Math.max(rect.height || 168, 96), GLASS_LIMITS.maxSide));
    const handle = renderer.acquire({ width: w, height: h, radius: 20, ...params });
    handleRef.current = handle;
    if (handle.canvas) host.appendChild(handle.canvas);
    handle.setBackdrop(makeBackdropCanvas(w, h));
    handle.render();
    setStatus(
      handle.mode === "webgl"
        ? `WebGL2 折射 ${w}×${h} · DPR ≤ ${GLASS_LIMITS.dprCap} · 单例 context`
        : `CSS 回退 · ${handle.fallbackReason ?? "unknown"}`
    );
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      handle.destroy();
      handleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  React.useEffect(() => {
    handleRef.current?.update(params);
  }, [params]);

  const pressGlass = () => {
    const handle = handleRef.current;
    if (!handle || handle.mode !== "webgl") return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const base = readGlassTokens();
    const config = { ...SPRING_PRESETS.snappy, stiffness: base.springStiffness, damping: base.springDamping };
    const start = performance.now();
    const spring = createSpring(config, 0, { now: () => start });
    spring.setTarget(1, start);
    handle.setAnimating(true);
    const loop = (ts: number) => {
      const s = spring.step(ts);
      handle.update({ refraction: base.refraction * (0.4 + 1.2 * s.value), radius: 20 + 6 * s.value });
      if (!s.settled && ts - start < 3000) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = null;
        handle.setAnimating(false);
        handle.update({ refraction: base.refraction, radius: 20 });
      }
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  return (
    <div className="glass-lab-webgl">
      <div ref={hostRef} className="uh-glass glass-lab-surface" data-glass-mode={mode}>
        <div className="glass-lab-surface__body">
          <strong>WebGL2 折射面</strong>
          <span className="docs-muted">圆角矩形 SDF · UV 折射 · 色散 · 顶部高光</span>
        </div>
      </div>
      <Stack gap={2}>
        <div className="docs-row">
          <Button variant="soft" size="sm" tone="brand" onClick={pressGlass}>按压鼓胀（snappy）</Button>
          <Badge tone={mode === "webgl" ? "info" : "neutral"}>{status}</Badge>
        </div>
        <span className="docs-muted">
          渲染器状态：{handleRef.current ? `mode=${handleRef.current.mode}` : "无句柄"} · 同屏上限 {GLASS_LIMITS.maxConcurrent} 层
        </span>
      </Stack>
    </div>
  );
}

export default GlassLab;
