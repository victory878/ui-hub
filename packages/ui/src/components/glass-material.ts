import * as React from "react";
import {
  effectiveGlassBlurBudget,
  getGlassRenderer,
  readGlassTokens,
  registerGlassBlurSurface,
  useGlassEnvironment,
  type GlassMode,
  type GlassSurfaceHandle,
} from "@ui-hub/core";

/** 组件材质：solid = 标准表面；glass = 液态玻璃（WebGL2 折射，不可用时自动回退纯 CSS）。 */
export type GlassMaterialProp = "solid" | "glass";

/** 合并多个 ref（兼容 callback ref 与 RefObject）。 */
export function composeRefs<T>(...refs: Array<React.Ref<T> | undefined | null>): React.RefCallback<T> {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}

export interface GlassMaterialOptions {
  /** material 属性；非 glass 时 hook 完全不工作 */
  material?: GlassMaterialProp;
  /** CSS 圆角 px（传给 shader 的 SDF，用于圆角折射带） */
  radius?: number;
  /** false = 只做 CSS 毛玻璃（void 元素 / 无法承载 canvas 的控件，如 <input>） */
  surface?: boolean;
  /** 弹层关闭动画期间可传 false 提前释放折射层名额 */
  active?: boolean;
}

export interface GlassMaterialState<T extends HTMLElement = HTMLElement> {
  ref: React.RefCallback<T>;
  node: T | null;
  mode: GlassMode;
  /** 当前为何走 css（null = webgl 正常 / 未启用） */
  reason: string | null;
  /** 启用 glass 时附加到组件 className 上的片段 */
  className: string;
  /** 启用 glass 时附加到组件的 data-* 属性：data-material / data-glass-mode */
  attrs: Record<string, string>;
}

const THEME_ATTRIBUTES = ["data-uh-theme", "data-uh-density"];

/**
 * 液态玻璃材质 hook：
 * - 读取共享环境（webgl2 / reduced-motion / reduced-transparency / forced-colors / deviceMemory / saveData / contextlost）
 * - 满足条件时向单例 GlassRenderer 申请表面（受 GLASS_LIMITS 约束：≤2 层、≤480、≤视口 25%、DPR ≤1.5）
 * - 任何一条不满足或渲染器拒绝（budget / size）→ 返回 css 模式，由 .uh-glass 的 backdrop-filter 兜底
 * - 主题 / 密度切换时重新读取 --uh-glass-* 令牌；尺寸变化时重新申请表面
 */
export function useGlassMaterial<T extends HTMLElement = HTMLElement>(
  options: GlassMaterialOptions = {}
): GlassMaterialState<T> {
  const { material = "solid", radius = 16, surface = true, active = true } = options;
  const env = useGlassEnvironment();
  const [node, setNode] = React.useState<T | null>(null);
  const [mode, setMode] = React.useState<GlassMode>("css");
  const [reason, setReason] = React.useState<string | null>(null);
  const [themeTick, setThemeTick] = React.useState(0);
  const [sizeTick, setSizeTick] = React.useState(0);
  const sizeRef = React.useRef("");

  const ref = React.useCallback<React.RefCallback<T>>((n) => setNode(n), []);

  const isGlass = material === "glass";
  const enabled = isGlass && active;

  /* 主题 / 密度切换 → 重读令牌 */
  React.useEffect(() => {
    if (!isGlass) return;
    const obs = new MutationObserver(() => setThemeTick((t) => t + 1));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: THEME_ATTRIBUTES });
    return () => obs.disconnect();
  }, [isGlass]);

  /* 尺寸变化 → 重新申请表面（只对真实尺寸变化做出反应，避免 RO 初次回调造成循环） */
  React.useEffect(() => {
    if (!node || !isGlass) return;
    sizeRef.current = "";
    let frame = 0;
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.borderBoxSize?.[0];
      const w = Math.round(box ? box.inlineSize : node.offsetWidth);
      const h = Math.round(box ? box.blockSize : node.offsetHeight);
      const key = `${w}x${h}`;
      if (sizeRef.current === "") {
        sizeRef.current = key;
        return;
      }
      if (sizeRef.current === key) return;
      sizeRef.current = key;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setSizeTick((t) => t + 1));
    });
    ro.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [node, isGlass]);

  const decisionKey = `${env.decision.mode}|${env.decision.reasons.join(",")}`;

  /* Phase G：弱端回退环境（能力检测判 css）预算收紧为 cssBlurBudgetWeak（Phase I 重定为 1），其余 cssBlurBudget(12) */
  const blurBudget = effectiveGlassBlurBudget(env.decision.reasons);

  React.useEffect(() => {
    if (!enabled) {
      setMode("css");
      setReason(null);
      return;
    }
    if (!surface) {
      setMode("css");
      setReason("css-only");
      return;
    }
    if (env.decision.mode !== "webgl") {
      setMode("css");
      setReason(env.decision.reasons[0] ?? "no-webgl2");
      return;
    }
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      setMode("css");
      setReason("zero-size");
      return;
    }

    const renderer = getGlassRenderer();
    if (!renderer) {
      setMode("css");
      setReason("no-webgl2");
      return;
    }

    const tokens = readGlassTokens(node);
    const handle: GlassSurfaceHandle = renderer.acquire({
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      radius: Math.max(0, Math.min(radius, rect.width / 2, rect.height / 2)),
      tint: tokens.tint,
      frost: tokens.frost,
      edge: tokens.edge,
      refraction: tokens.refraction,
      dispersion: tokens.dispersion,
      highlight: tokens.highlight,
    });

    const canvas = handle.canvas;
    if (handle.mode === "webgl" && canvas) {
      canvas.classList.add("uh-glass__canvas");
      canvas.setAttribute("data-glass-canvas", "");
      canvas.setAttribute("aria-hidden", "true");
      node.appendChild(canvas);
      setMode("webgl");
      setReason(null);
    } else {
      if (canvas && canvas.parentNode === node) node.removeChild(canvas);
      setMode("css");
      setReason(handle.fallbackReason ?? "no-webgl2");
    }

    return () => {
      if (canvas && canvas.parentNode === node) node.removeChild(canvas);
      handle.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, surface, decisionKey, node, radius, themeTick, sizeTick]);

  /* Phase G：CSS 模式的玻璃面登记进全站数量预算，超预算由 core 加 .uh-glass--flat（组件不感知预算） */
  React.useEffect(() => {
    if (!isGlass || !node || mode !== "css") return;
    return registerGlassBlurSurface(node, blurBudget);
  }, [isGlass, node, mode, blurBudget]);

  return {
    ref,
    node,
    mode,
    reason,
    className: isGlass ? "uh-glass" : "",
    attrs: isGlass ? { "data-material": "glass", "data-glass-mode": mode } : {},
  };
}
