// glass-budget.ts — CSS 玻璃面数量预算（液态玻璃 Phase G）
// 依据 docs/design/12-liquid-glass.md §15：同一时刻只有预算内（GLASS_LIMITS.cssBlurBudget，
// 弱端回退环境由 effectiveGlassBlurBudget 收紧到 cssBlurBudgetWeak）的「视口内可见」CSS 玻璃面
// 保留 backdrop-filter，其余加 .uh-glass--flat 退化为 tint 半透明。
//
// 约束：
//  - 判断发生在渲染期（IntersectionObserver 的可见性），不在 React render 里数 DOM；
//  - 全站共享一个 IntersectionObserver，不引入新的全局监听风暴；
//  - 结果确定：可见集合按登记顺序（mount 顺序）排序取前 budget 个，同滚动位置结果一致；
//  - 滚出视口的表面自动松绑（不累计），滚入时由观察者重新裁决。

import { GLASS_LIMITS } from "./glass";

/** 超预算（或当前不可见）的玻璃面附加的类名：屏蔽 backdrop-filter，只留 tint 半透明 */
export const GLASS_FLAT_CLASS = "uh-glass--flat";

interface BudgetEntry {
  el: Element;
  /** 登记序号：确定性排序键（mount 顺序，跨刷新可复现） */
  order: number;
  visible: boolean;
  flat: boolean;
  /** 该表面所在环境的有效预算（弱端 0，其余 cssBlurBudget）；全局取所有登记项的最小值 */
  budget: number;
}

const entries = new Map<Element, BudgetEntry>();
let observer: IntersectionObserver | null = null;
let nextOrder = 0;
let frame = 0;

const hasWindow = (): boolean => typeof window !== "undefined";

function effectiveBudget(): number {
  let min = Number.POSITIVE_INFINITY;
  for (const entry of entries.values()) {
    if (entry.budget < min) min = entry.budget;
  }
  const raw = Number.isFinite(min) ? min : GLASS_LIMITS.cssBlurBudget;
  return Math.max(0, Math.floor(raw));
}

function setFlat(entry: BudgetEntry, flat: boolean): void {
  if (entry.flat === flat) return;
  entry.flat = flat;
  if (flat) entry.el.classList.add(GLASS_FLAT_CLASS);
  else entry.el.classList.remove(GLASS_FLAT_CLASS);
}

function applyBudget(): void {
  frame = 0;
  const budget = effectiveBudget();
  const visible: BudgetEntry[] = [];
  for (const entry of entries.values()) {
    if (entry.visible) visible.push(entry);
  }
  visible.sort((a, b) => a.order - b.order);
  const winners = new Set<BudgetEntry>();
  for (let i = 0; i < visible.length && i < budget; i++) winners.add(visible[i]);
  for (const entry of entries.values()) setFlat(entry, !winners.has(entry));
}

function schedule(): void {
  if (!hasWindow() || typeof window.requestAnimationFrame !== "function") {
    applyBudget();
    return;
  }
  if (frame) return;
  frame = window.requestAnimationFrame(applyBudget);
}

function getObserver(): IntersectionObserver | null {
  if (observer) return observer;
  if (typeof IntersectionObserver === "undefined") return null;
  observer = new IntersectionObserver(
    (records) => {
      let changed = false;
      for (const record of records) {
        const entry = entries.get(record.target);
        if (!entry) continue;
        if (entry.visible !== record.isIntersecting) {
          entry.visible = record.isIntersecting;
          changed = true;
        }
      }
      // IntersectionObserver 回调本身已按帧批处理，这里直接裁决，不再等下一次 rAF
      if (changed) applyBudget();
    },
    { root: null, rootMargin: "0px", threshold: 0 }
  );
  return observer;
}

/**
 * 把一个 CSS 模式的 `.uh-glass` 表面登记进预算；返回注销函数。
 * 没有任何 IntersectionObserver 的环境退化为「全部视为可见」，仍按登记顺序取前 budget 个。
 */
export function registerGlassBlurSurface(el: Element, budget: number = GLASS_LIMITS.cssBlurBudget): () => void {
  let entry = entries.get(el);
  if (entry) {
    // 重复登记（同一元素二次进入）不重置序号，保证确定性；预算变化时更新并重新裁决
    if (entry.budget !== budget) {
      entry.budget = budget;
      schedule();
    }
    return () => {
      unregister(el);
    };
  }
  entry = { el, order: nextOrder++, visible: false, flat: false, budget };
  entries.set(el, entry);
  const obs = getObserver();
  if (obs) obs.observe(el);
  else entry.visible = true;
  schedule();
  return () => {
    unregister(el);
  };
}

function unregister(el: Element): void {
  const entry = entries.get(el);
  if (!entry) return;
  entries.delete(el);
  observer?.unobserve(el);
  el.classList.remove(GLASS_FLAT_CLASS);
  if (entries.size === 0) {
    observer?.disconnect();
    observer = null;
    if (frame && hasWindow()) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  } else {
    schedule();
  }
}

export interface GlassBlurSnapshot {
  budget: number;
  total: number;
  visible: number;
  /** 可见且未被降级的表面数（保留 backdrop-filter 的候选） */
  blurred: number;
  /** 当前挂着 .uh-glass--flat 的表面数 */
  flat: number;
}

/** 预算现状快照（供调试/压测脚本读取，不参与渲染决策）。 */
export function readGlassBlurSnapshot(): GlassBlurSnapshot {
  let visible = 0;
  let blurred = 0;
  let flat = 0;
  for (const entry of entries.values()) {
    if (entry.visible) visible++;
    if (entry.visible && !entry.flat) blurred++;
    if (entry.flat) flat++;
  }
  return { budget: effectiveBudget(), total: entries.size, visible, blurred, flat };
}
