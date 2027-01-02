export { cn } from "./cn";
export type { ClassValue } from "./cn";
export { Slot, withDataAttributes } from "./Slot";
export type { SlotProps } from "./Slot";
export { useControllableState, useControllableOpen } from "./useControllableState";

// 动效：弹簧闭式解（液态玻璃 Phase A）
export { SPRING_PRESETS, createSpring, springAt, estimateSettleTime, isSpringSettled, parseCssTime } from "./spring";
export type { SpringConfig, SpringPreset, SpringSolver, SpringSolverOptions, SpringState } from "./spring";

// 液态玻璃：能力检测 / token 读取 / 降级决策 / 上下文丢失订阅
export {
  GLASS_LIMITS,
  probeWebgl2,
  readGlassCapabilities,
  decideGlass,
  effectiveGlassBlurBudget,
  glassDpr,
  isGlassSurfaceWithinBudget,
  clampGlassParam,
  parseCssColor,
  readGlassTokens,
  subscribeGlassCapabilities,
  subscribeGlassContextLost,
  notifyGlassContextLost,
  isGlassContextLost,
  useGlassCapabilities,
  useGlassEnvironment,
} from "./glass";
export type {
  GlassMode,
  GlassFallbackReason,
  GlassCapabilities,
  GlassEnvironment,
  GlassDecision,
  GlassTokenValues,
  GlassEnvironmentState,
} from "./glass";

// 液态玻璃：CSS 玻璃面数量预算（Phase G，可见性与确定性排序）
export { GLASS_FLAT_CLASS, registerGlassBlurSurface, readGlassBlurSnapshot } from "./glass-budget";
export type { GlassBlurSnapshot } from "./glass-budget";

// 液态玻璃：WebGL2 单 context 渲染器 + 上下文池（同屏 ≤ 2 折射层）
export { GlassRenderer, getGlassRenderer, peekGlassRenderer, disposeGlassRenderer } from "./glass-renderer";
export type {
  GlassBackdropSource,
  GlassFallbackHandleReason,
  GlassRendererOptions,
  GlassSurfaceHandle,
  GlassSurfaceParams,
} from "./glass-renderer";
