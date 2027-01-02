// glass.ts — 液态玻璃能力检测、降级决策、token 读取与媒体查询订阅
// 依据 docs/design/12-liquid-glass.md §6/§7：任一条不满足即走纯 CSS 回退。

import { useEffect, useState } from "react";

export type GlassMode = "webgl" | "css";

/** §6 性能红线（与 registry/components.json materialContract.glass.limits 保持一致） */
export const GLASS_LIMITS = {
  maxConcurrent: 2,
  maxSide: 480,
  maxViewportRatio: 0.25,
  dprCap: 1.5,
  minDeviceMemory: 4,
  minHardwareConcurrency: 4,
  /** Phase G：同一时刻允许 backdrop-filter 生效的可见 CSS 玻璃面数量上限（超出者加 .uh-glass--flat） */
  cssBlurBudget: 12,
  /** Phase I（§17）：真 GPU 参照下（mem4/hw2/DPR2/CPU 4×）预算 1 五轮全达标（p95 ≤14ms、掉帧 ≤0.78%）→ 1；
   *  Phase G 时的 0 只依据 headless SwiftShader 软件光栅，已作废 */
  cssBlurBudgetWeak: 1,
} as const;

export type GlassFallbackReason =
  | "no-webgl2"
  | "reduced-motion"
  | "reduced-transparency"
  | "low-device-memory"
  | "low-hardware-concurrency"
  | "save-data"
  | "webglcontextlost";

export interface GlassCapabilities {
  webgl2: boolean;
  reducedMotion: boolean;
  reducedTransparency: boolean;
  forcedColors: boolean;
  /** navigator.deviceMemory（GB，可能缺失 → null） */
  deviceMemory: number | null;
  hardwareConcurrency: number | null;
  saveData: boolean;
}

export interface GlassEnvironment extends GlassCapabilities {
  contextLost: boolean;
}

export interface GlassDecision {
  mode: GlassMode;
  reasons: GlassFallbackReason[];
}

export interface GlassTokenValues {
  tint: [number, number, number, number];
  frost: number;
  edge: number;
  refraction: number;
  dispersion: number;
  highlight: number;
  springStiffness: number;
  springDamping: number;
}

const MQ_REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const MQ_REDUCED_TRANSPARENCY = "(prefers-reduced-transparency: reduce)";
const MQ_FORCED_COLORS = "(forced-colors: active)";

const hasWindow = (): boolean => typeof window !== "undefined" && typeof document !== "undefined";

function safeMatchMedia(query: string): MediaQueryList | null {
  if (!hasWindow() || typeof window.matchMedia !== "function") return null;
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

/** 用一个临时 canvas 试探 webgl2 上下文并立刻释放（不保留 context）。 */
export function probeWebgl2(): boolean {
  if (!hasWindow()) return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface NavigatorExtras {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export function readGlassCapabilities(): GlassCapabilities {
  if (!hasWindow()) {
    return {
      webgl2: false,
      reducedMotion: false,
      reducedTransparency: false,
      forcedColors: false,
      deviceMemory: null,
      hardwareConcurrency: null,
      saveData: false,
    };
  }
  const nav = navigator as Navigator & NavigatorExtras;
  const memory = typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
  return {
    webgl2: probeWebgl2(),
    reducedMotion: safeMatchMedia(MQ_REDUCED_MOTION)?.matches ?? false,
    reducedTransparency: safeMatchMedia(MQ_REDUCED_TRANSPARENCY)?.matches ?? false,
    forcedColors: safeMatchMedia(MQ_FORCED_COLORS)?.matches ?? false,
    deviceMemory: memory,
    hardwareConcurrency: typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : null,
    saveData: Boolean(nav.connection?.saveData),
  };
}

/** 判定走 WebGL2 折射还是纯 CSS 回退；reasons 按固定顺序列出全部命中项。 */
export function decideGlass(env: GlassCapabilities | GlassEnvironment): GlassDecision {
  const reasons: GlassFallbackReason[] = [];
  if (!env.webgl2) reasons.push("no-webgl2");
  if (env.reducedMotion) reasons.push("reduced-motion");
  if (env.reducedTransparency) reasons.push("reduced-transparency");
  if (env.deviceMemory !== null && env.deviceMemory < GLASS_LIMITS.minDeviceMemory) reasons.push("low-device-memory");
  if (env.hardwareConcurrency !== null && env.hardwareConcurrency < GLASS_LIMITS.minHardwareConcurrency) {
    reasons.push("low-hardware-concurrency");
  }
  if (env.saveData) reasons.push("save-data");
  if ("contextLost" in env && env.contextLost) reasons.push("webglcontextlost");
  return { mode: reasons.length ? "css" : "webgl", reasons };
}

/** 弱端回退原因（能力检测层面就把玻璃逼进 CSS 的环境）：这类环境下 blur 预算取 GLASS_LIMITS.cssBlurBudgetWeak。 */
const WEAK_FALLBACK_REASONS: readonly GlassFallbackReason[] = [
  "no-webgl2",
  "low-device-memory",
  "low-hardware-concurrency",
  "save-data",
  "webglcontextlost",
];

/**
 * Phase G：按 decideGlass 的原因给出「同一时刻允许 backdrop-filter 生效的可见玻璃面数」。
 * 弱端回退环境 → cssBlurBudgetWeak；其余（含 reduced-motion 强机）→ cssBlurBudget。
 */
export function effectiveGlassBlurBudget(reasons: readonly GlassFallbackReason[] = []): number {
  return reasons.some((r) => WEAK_FALLBACK_REASONS.includes(r))
    ? GLASS_LIMITS.cssBlurBudgetWeak
    : GLASS_LIMITS.cssBlurBudget;
}

/** 玻璃 canvas 的 DPR 上限：min(devicePixelRatio, 1.5) */
export function glassDpr(): number {
  if (!hasWindow()) return 1;
  const raw = typeof window.devicePixelRatio === "number" ? window.devicePixelRatio : 1;
  return Math.max(1, Math.min(raw, GLASS_LIMITS.dprCap));
}

/** 单层玻璃面积预算：单边 ≤ 480 且面积 ≤ 视口 25%。 */
export function isGlassSurfaceWithinBudget(width: number, height: number): boolean {
  if (!(width > 0) || !(height > 0)) return false;
  if (width > GLASS_LIMITS.maxSide || height > GLASS_LIMITS.maxSide) return false;
  if (typeof window === "undefined") return true;
  const vw = window.innerWidth || 0;
  const vh = window.innerHeight || 0;
  if (vw <= 0 || vh <= 0) return true;
  return (width * height) / (vw * vh) <= GLASS_LIMITS.maxViewportRatio;
}

/** 按数值区间钳制 refraction/dispersion 等系数，防止主题覆盖写坏 shader。 */
export function clampGlassParam(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** 解析 CSS 颜色（rgba()/rgb()/#rgb/#rrggbb/#rrggbbaa）→ [r,g,b,a]（0..1 / 0..1 / 0..1 / 0..1）。 */
export function parseCssColor(input: string | null | undefined): [number, number, number, number] {
  if (!input) return [1, 1, 1, 0.12];
  const s = input.trim();
  const fn = /^rgba?\(([^)]+)\)$/i.exec(s);
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean);
    const num = (v: string, scale = 255): number => {
      if (v.endsWith("%")) return Math.min(1, Math.max(0, Number(v.slice(0, -1)) / 100)) * (scale === 1 ? 1 : scale);
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };
    const r = Math.min(255, Math.max(0, num(parts[0] ?? "0"))) / 255;
    const g = Math.min(255, Math.max(0, num(parts[1] ?? "0"))) / 255;
    const b = Math.min(255, Math.max(0, num(parts[2] ?? "0"))) / 255;
    const aRaw = parts[3] !== undefined ? num(parts[3], 1) : 1;
    return [r, g, b, Math.min(1, Math.max(0, aRaw))];
  }
  const hex = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (hex) {
    const h = hex[1];
    const parse = (chunk: string): number => parseInt(chunk, 16);
    if (h.length === 3 || h.length === 4) {
      const r = parse(h[0] + h[0]);
      const g = parse(h[1] + h[1]);
      const b = parse(h[2] + h[2]);
      const a = h.length === 4 ? parse(h[3] + h[3]) : 255;
      return [r / 255, g / 255, b / 255, a / 255];
    }
    if (h.length === 6 || h.length === 8) {
      const r = parse(h.slice(0, 2));
      const g = parse(h.slice(2, 4));
      const b = parse(h.slice(4, 6));
      const a = h.length === 8 ? parse(h.slice(6, 8)) : 255;
      return [r / 255, g / 255, b / 255, a / 255];
    }
  }
  return [1, 1, 1, 0.12];
}

function readNum(cs: CSSStyleDeclaration, name: string, fallback: number): number {
  const raw = cs.getPropertyValue(name).trim();
  if (!raw) return fallback;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 从 getComputedStyle 读取 8 个 `--uh-glass-*` 变量。
 * 主题切换后重新调用即可（可变属性的 computed 值会跟着 data-uh-theme 走）。
 */
export function readGlassTokens(el: Element | null = null): GlassTokenValues {
  const defaults: GlassTokenValues = {
    tint: [1, 1, 1, 0.12],
    frost: 12,
    edge: 0.35,
    refraction: 0.08,
    dispersion: 0.4,
    highlight: 0.5,
    springStiffness: 420,
    springDamping: 26,
  };
  if (typeof document === "undefined") return defaults;
  const target = el ?? document.documentElement;
  const cs = getComputedStyle(target);
  return {
    tint: parseCssColor(cs.getPropertyValue("--uh-glass-tint")),
    frost: readNum(cs, "--uh-glass-frost", defaults.frost),
    edge: clampGlassParam(readNum(cs, "--uh-glass-edge", defaults.edge), 0, 1),
    refraction: clampGlassParam(readNum(cs, "--uh-glass-refraction", defaults.refraction), 0, 0.3),
    dispersion: clampGlassParam(readNum(cs, "--uh-glass-dispersion", defaults.dispersion), 0, 1),
    highlight: clampGlassParam(readNum(cs, "--uh-glass-highlight", defaults.highlight), 0, 1),
    springStiffness: readNum(cs, "--uh-glass-spring-stiffness", defaults.springStiffness),
    springDamping: readNum(cs, "--uh-glass-spring-damping", defaults.springDamping),
  };
}

// ---------- 订阅：媒体查询 + 上下文丢失 ----------

type CapsListener = (caps: GlassCapabilities) => void;
type LostListener = (lost: boolean) => void;

const lostListeners = new Set<LostListener>();
let contextLostFlag = false;

/** 渲染器在 webglcontextlost / restored 时调用；组件不直接依赖 renderer。 */
export function notifyGlassContextLost(lost: boolean): void {
  if (contextLostFlag === lost) return;
  contextLostFlag = lost;
  for (const fn of [...lostListeners]) fn(lost);
}

export function isGlassContextLost(): boolean {
  return contextLostFlag;
}

export function subscribeGlassContextLost(listener: LostListener): () => void {
  lostListeners.add(listener);
  return () => {
    lostListeners.delete(listener);
  };
}

/** 订阅媒体查询变化（reduced-motion / reduced-transparency / forced-colors / saveData / resize）。 */
export function subscribeGlassCapabilities(listener: CapsListener): () => void {
  if (!hasWindow()) return () => {};
  let last = readGlassCapabilities();
  const emit = (): void => {
    const next = readGlassCapabilities();
    const changed =
      next.webgl2 !== last.webgl2 ||
      next.reducedMotion !== last.reducedMotion ||
      next.reducedTransparency !== last.reducedTransparency ||
      next.forcedColors !== last.forcedColors ||
      next.deviceMemory !== last.deviceMemory ||
      next.hardwareConcurrency !== last.hardwareConcurrency ||
      next.saveData !== last.saveData;
    last = next;
    if (changed) listener(next);
  };
  const cleanups: Array<() => void> = [];
  for (const q of [MQ_REDUCED_MOTION, MQ_REDUCED_TRANSPARENCY, MQ_FORCED_COLORS]) {
    const mql = safeMatchMedia(q);
    if (!mql) continue;
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", emit);
      cleanups.push(() => mql.removeEventListener("change", emit));
    } else if (typeof mql.addListener === "function") {
      mql.addListener(emit);
      cleanups.push(() => mql.removeListener(emit));
    }
  }
  const conn = (navigator as Navigator & NavigatorExtras).connection;
  if (conn && typeof (conn as unknown as EventTarget).addEventListener === "function") {
    (conn as unknown as EventTarget).addEventListener("change", emit);
    cleanups.push(() => (conn as unknown as EventTarget).removeEventListener("change", emit));
  }
  return () => {
    for (const c of cleanups) c();
  };
}

// ---------- React hooks ----------

export function useGlassCapabilities(): GlassCapabilities {
  const [caps, setCaps] = useState<GlassCapabilities>(() => readGlassCapabilities());
  useEffect(() => {
    const unsub = subscribeGlassCapabilities(setCaps);
    setCaps(readGlassCapabilities());
    return unsub;
  }, []);
  return caps;
}

export interface GlassEnvironmentState extends GlassEnvironment {
  decision: GlassDecision;
}

/** 能力 + 上下文状态合并后的环境：渲染器/组件按 `decision.mode` 决定走 webgl 还是 css。 */
export function useGlassEnvironment(): GlassEnvironmentState {
  const caps = useGlassCapabilities();
  const [lost, setLost] = useState<boolean>(() => isGlassContextLost());
  useEffect(() => subscribeGlassContextLost(setLost), []);
  const env: GlassEnvironment = { ...caps, contextLost: lost };
  return { ...env, decision: decideGlass(env) };
}
