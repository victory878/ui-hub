import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";
import { composeRefs, useGlassMaterial } from "./glass-material";

export interface GlassTabBarItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface GlassTabBarProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  items: GlassTabBarItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** 给读屏用的标签栏名称 */
  ariaLabel?: string;
  size?: "sm" | "md";
}

/**
 * GlassTabBar —— 液态玻璃底部/分区标签栏。
 * - 液态玻璃材质（WebGL2 折射；不可用时 .uh-glass 的 CSS 毛玻璃兜底）
 * - WAI-ARIA tablist + roving tabindex；选中态同时用 aria-selected、字重、色块三种静态线索表达，不只靠动效
 * - 玻璃表面尺寸受 GLASS_LIMITS 约束，超出时自动回退 CSS（data-glass-mode="css"）
 */
export const GlassTabBar = React.forwardRef<HTMLElement, GlassTabBarProps>(function GlassTabBar(
  { items, value, defaultValue, onValueChange, ariaLabel = "标签栏", size = "md", className, style, ...rest },
  ref
) {
  const firstEnabled = items.find((it) => !it.disabled)?.id;
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? firstEnabled ?? "",
    onChange: onValueChange,
  });
  const glass = useGlassMaterial<HTMLElement>({ material: "glass", radius: 999 });
  const listRef = React.useRef<HTMLElement | null>(null);
  const baseId = React.useId();

  const setRef = React.useMemo(
    () => composeRefs<HTMLElement>(ref as React.Ref<HTMLElement> | undefined, glass.ref),
    [ref, glass.ref]
  );

  const focusItem = (id: string) => {
    const el = listRef.current?.querySelector<HTMLButtonElement>(`[data-tab-id="${CSS.escape(id)}"]`);
    el?.focus();
  };

  const move = (from: number, dir: 1 | -1 | "first" | "last") => {
    const enabled = items.map((it, i) => ({ it, i })).filter(({ it }) => !it.disabled);
    if (enabled.length === 0) return;
    if (dir === "first") return enabled[0];
    if (dir === "last") return enabled[enabled.length - 1];
    const order = enabled.map(({ i }) => i);
    const pos = order.indexOf(from);
    const nextPos = pos < 0 ? 0 : (pos + dir + order.length) % order.length;
    return enabled[nextPos];
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const map: Record<string, 1 | -1 | "first" | "last"> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      Home: "first",
      End: "last",
    };
    const dir = map[e.key];
    if (!dir) return;
    const activeIndex = items.findIndex((it) => it.id === current);
    const target = move(activeIndex, dir);
    if (!target) return;
    e.preventDefault();
    setCurrent(target.it.id);
    focusItem(target.it.id);
  };

  return (
    <nav
      {...rest}
      ref={(n) => {
        listRef.current = n;
        setRef(n);
      }}
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      className={cn("uh-glass-tab-bar", glass.className, className)}
      data-slot="glass-tab-bar"
      data-size={size}
      {...glass.attrs}
      style={{ ["--uh-tabbar-count" as string]: Math.max(1, items.length), ...style }}
      onKeyDown={onKeyDown}
    >
      {items.map((it) => {
        const active = it.id === current;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${it.id}`}
            data-tab-id={it.id}
            data-slot="glass-tab-bar-item"
            data-state={active ? "active" : "inactive"}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={it.disabled}
            className="uh-glass-tab-bar__item"
            onClick={() => setCurrent(it.id)}
          >
            {it.icon != null ? (
              <span className="uh-glass-tab-bar__icon" aria-hidden="true">
                {it.icon}
              </span>
            ) : null}
            <span className="uh-glass-tab-bar__label">{it.label}</span>
            {it.badge != null ? (
              <span className="uh-glass-tab-bar__badge" aria-hidden="true">
                {it.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
});
