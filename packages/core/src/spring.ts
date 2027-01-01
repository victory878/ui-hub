// spring.ts — 闭式解弹簧（无依赖、可离屏、可与 rAF / WebGL 同帧推进）
// 依据 docs/design/12-liquid-glass.md §3：三档质量（snappy / fluid / heavy），
// CSS 侧用既有 motion token 近似同步，不在组件里写死毫秒数。

export type SpringPreset = "snappy" | "fluid" | "heavy";

export interface SpringConfig {
  /** 质量（kg，相对单位） */
  mass: number;
  /** 刚度（N/m） */
  stiffness: number;
  /** 阻尼系数（N·s/m）；< 2√(k·m) 时欠阻尼、有回弹 */
  damping: number;
  /** 纯 CSS 场景下的近似缓动（token 引用或 cubic-bezier 字面量） */
  cssEase: string;
}

/**
 * 三档弹簧常数，与 docs/design/12-liquid-glass.md §3 表格逐项一致。
 * snappy：按钮按压 / Switch / Checkbox / 清除钮
 * fluid ：Slider 透镜张开 / Select 拉伸 / Tabs 指示块
 * heavy ：Dialog 升起 / SlideToConfirm 回弹 / DateReel 吸附
 */
export const SPRING_PRESETS: Record<SpringPreset, SpringConfig> = {
  snappy: { mass: 0.8, stiffness: 420, damping: 26, cssEase: "var(--uh-motion-ease-spring)" },
  fluid: { mass: 1.0, stiffness: 280, damping: 22, cssEase: "cubic-bezier(0.22, 1.25, 0.36, 1)" },
  heavy: { mass: 1.2, stiffness: 210, damping: 24, cssEase: "var(--uh-motion-ease)" },
};

export interface SpringState {
  value: number;
  velocity: number;
  /** 距起点的时间（ms） */
  t: number;
  settled: boolean;
}

export interface SpringSolverOptions {
  /** 初始速度（单位/秒） */
  velocity?: number;
  /** 时间源，默认 performance.now（无则 Date.now） */
  now?: () => number;
  /** 收敛阈值：位移（默认 0.001） */
  restDelta?: number;
  /** 收敛阈值：速度（默认 0.01） */
  restSpeed?: number;
}

export interface SpringSolver {
  readonly config: SpringConfig;
  readonly restDelta: number;
  readonly restSpeed: number;
  /** 当前目标值 */
  target(): number;
  /** 当前（或指定时刻）的值 */
  value(nowMs?: number): number;
  /** 当前（或指定时刻）的速度 */
  velocity(nowMs?: number): number;
  /** 按给定时间戳推进并返回状态；时间早于锚点按锚点处理 */
  step(nowMs: number): SpringState;
  /** 是否已收敛到目标 */
  isSettled(nowMs?: number): boolean;
  /** 改目标：从当前值/速度重新锚定（保留连续性） */
  setTarget(target: number, nowMs?: number): void;
  /** 瞬移：重置值与速度并重新锚定 */
  reset(value: number, nowMs?: number, velocity?: number): void;
  /** 以当前锚点估算收敛时间（ms），供测试与调度上限 */
  settleTime(): number;
  /** 自然频率 ω0 与阻尼比 ζ（用于调试面板） */
  characterize(): { omega0: number; zeta: number };
}

const defaultNow = (): number =>
  typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();

/**
 * 闭式解：给定初始位移 x0 = from - to、初始速度 v0（单位/秒），
 * 求 t 毫秒后的 { value, velocity }。欠阻尼 / 临界阻尼 / 过阻尼三段解析式。
 */
export function springAt(
  config: SpringConfig,
  from: number,
  to: number,
  velocity: number,
  tMs: number
): { value: number; velocity: number } {
  const { mass, stiffness, damping } = config;
  const k = Math.max(stiffness, 1e-6);
  const m = Math.max(mass, 1e-6);
  const c = damping;
  const t = Math.max(0, tMs) / 1000;
  const x0 = from - to;
  const v0 = velocity;

  if (t === 0) return { value: from, velocity: v0 };

  const w0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  if (zeta < 1 - 1e-6) {
    // 欠阻尼：e^{-ζω0t}(A cos ωd t + B sin ωd t)
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * w0 * t);
    const A = x0;
    const B = (v0 + zeta * w0 * x0) / wd;
    const cos = Math.cos(wd * t);
    const sin = Math.sin(wd * t);
    const x = decay * (A * cos + B * sin);
    const v = decay * (-zeta * w0 * (A * cos + B * sin) + wd * (-A * sin + B * cos));
    return { value: to + x, velocity: v };
  }

  if (zeta <= 1 + 1e-6) {
    // 临界阻尼：(A + B t) e^{-ω0 t}
    const decay = Math.exp(-w0 * t);
    const A = x0;
    const B = v0 + w0 * x0;
    const x = (A + B * t) * decay;
    const v = (B - w0 * (A + B * t)) * decay;
    return { value: to + x, velocity: v };
  }

  // 过阻尼：A e^{r1 t} + B e^{r2 t}
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -w0 * (zeta - s); // 衰减慢的根
  const r2 = -w0 * (zeta + s);
  const A = (v0 - x0 * r2) / (r1 - r2);
  const B = x0 - A;
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return { value: to + A * e1 + B * e2, velocity: A * r1 * e1 + B * r2 * e2 };
}

/** 一次采样即可判断是否收敛（发射/位移双阈值）。 */
export function isSpringSettled(
  config: SpringConfig,
  from: number,
  to: number,
  velocity: number,
  tMs: number,
  restDelta = 0.001,
  restSpeed = 0.01
): boolean {
  const s = springAt(config, from, to, velocity, tMs);
  return Math.abs(s.value - to) <= restDelta && Math.abs(s.velocity) <= restSpeed;
}

/**
 * 估算收敛时间（ms）：解析包络上界，不需要逐帧积分。
 * 对欠阻尼取 τ = 1/(ζω0)，对临界/过阻尼取 1/(ω0(ζ - √(ζ²-1)))，
 * 再用起始位移/速度的幅值求 ln 项；上限封顶 5000ms。
 */
export function estimateSettleTime(
  config: SpringConfig,
  from: number,
  to: number,
  velocity = 0,
  restDelta = 0.001,
  restSpeed = 0.01
): number {
  const { mass, stiffness, damping } = config;
  const k = Math.max(stiffness, 1e-6);
  const m = Math.max(mass, 1e-6);
  const w0 = Math.sqrt(k / m);
  const zeta = damping / (2 * Math.sqrt(k * m));
  const x0 = Math.abs(from - to);
  const v0 = Math.abs(velocity);
  const amp = Math.max(x0, v0 / Math.max(w0, 1e-6), restDelta);
  const floor = Math.max(restDelta, 1e-9);
  let tau: number;
  if (zeta < 1 - 1e-6) {
    tau = 1 / Math.max(zeta * w0, 1e-6);
  } else if (zeta <= 1 + 1e-6) {
    tau = 1 / Math.max(w0, 1e-6);
  } else {
    const slow = Math.max(w0 * (zeta - Math.sqrt(zeta * zeta - 1)), 1e-6);
    tau = 1 / slow;
  }
  const t = tau * Math.log(Math.max(amp / floor, 1e-6)) * 1.15;
  return Math.min(Math.max(t * 1000, 0), 5000);
}

/** 创建有状态的闭式解弹簧：内部只存锚点（value / velocity / time / target）。 */
export function createSpring(config: SpringConfig, initial = 0, options: SpringSolverOptions = {}): SpringSolver {
  const now = options.now ?? defaultNow;
  const restDelta = options.restDelta ?? 0.001;
  const restSpeed = options.restSpeed ?? 0.01;

  let anchorValue = initial;
  let anchorVelocity = options.velocity ?? 0;
  let anchorTime = now();
  let targetValue = initial;

  const sample = (nowMs?: number): SpringState => {
    const t = nowMs === undefined ? now() : nowMs;
    const dt = Math.max(0, t - anchorTime);
    const s = springAt(config, anchorValue, targetValue, anchorVelocity, dt);
    const settled = Math.abs(s.value - targetValue) <= restDelta && Math.abs(s.velocity) <= restSpeed;
    return { value: settled ? targetValue : s.value, velocity: settled ? 0 : s.velocity, t: dt, settled };
  };

  return {
    config,
    restDelta,
    restSpeed,
    target: () => targetValue,
    value: (nowMs) => sample(nowMs).value,
    velocity: (nowMs) => sample(nowMs).velocity,
    step: (nowMs) => sample(nowMs),
    isSettled: (nowMs) => sample(nowMs).settled,
    setTarget(next, nowMs) {
      const t = nowMs === undefined ? now() : nowMs;
      const cur = sample(t);
      anchorValue = cur.value;
      anchorVelocity = cur.velocity;
      anchorTime = t;
      targetValue = next;
    },
    reset(next, nowMs, velocity) {
      anchorValue = next;
      anchorVelocity = velocity ?? 0;
      anchorTime = nowMs === undefined ? now() : nowMs;
      targetValue = next;
    },
    settleTime: () => estimateSettleTime(config, anchorValue, targetValue, anchorVelocity, restDelta, restSpeed),
    characterize() {
      const w0 = Math.sqrt(Math.max(config.stiffness, 1e-6) / Math.max(config.mass, 1e-6));
      const zeta = config.damping / (2 * Math.sqrt(Math.max(config.stiffness, 1e-6) * Math.max(config.mass, 1e-6)));
      return { omega0: w0, zeta };
    },
  };
}

/** 解析 CSS 时间字符串（"180ms" / "0.18s"）→ ms；非法返回 0。 */
export function parseCssTime(input: string | null | undefined): number {
  if (!input) return 0;
  const m = /^(-?[\d.]+)\s*(ms|s)$/i.exec(input.trim());
  if (!m) return 0;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return 0;
  return m[2].toLowerCase() === "s" ? n * 1000 : n;
}
