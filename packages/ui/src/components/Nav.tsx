import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */
interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  orientation: "horizontal" | "vertical";
  size: "sm" | "md";
  variant: "line" | "pill";
  material: GlassMaterialProp;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(component: string) {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error(`${component} must be used inside <Tabs>`);
  return ctx;
}

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "dir"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md";
  variant?: "line" | "pill";
  /** 材质：solid（默认）| glass（液态玻璃标签条，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  size = "md",
  variant = "line",
  material = "solid",
  className,
  children,
  ...rest
}: TabsProps) {
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
  });
  const baseId = React.useId();
  const ctx = React.useMemo(
    () => ({ value: current, setValue: setCurrent, baseId, orientation, size, variant, material }),
    [current, setCurrent, baseId, orientation, size, variant, material]
  );
  return (
    <div
      className={cn("uh-tabs", className)}
      data-slot="tabs"
      data-orientation={orientation}
      data-size={size}
      data-variant={variant}
      data-material={material !== "solid" ? material : undefined}
      {...rest}
    >
      <TabsContext.Provider value={ctx}>{children}</TabsContext.Provider>
    </div>
  );
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, children, ...rest },
  ref
) {
  const ctx = useTabsContext("TabsList");
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const glass = useGlassMaterial<HTMLDivElement>({
    material: ctx.material,
    radius: 999,
    active: ctx.orientation === "horizontal",
  });
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      glass.ref(node);
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref, glass.ref]
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ctx.orientation === "vertical" ? ["ArrowDown", "ArrowUp"] : ["ArrowLeft", "ArrowRight"];
    if (![...keys, "Home", "End"].includes(e.key)) return;
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? []);
    if (tabs.length === 0) return;
    const idx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Home") {
      e.preventDefault();
      tabs[0].focus();
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      tabs[tabs.length - 1].focus();
      return;
    }
    const forward = e.key === keys[1];
    const next = idx < 0 ? 0 : (idx + (forward ? 1 : -1) + tabs.length) % tabs.length;
    e.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  };

  return (
    <div
      ref={setRef}
      role="tablist"
      aria-orientation={ctx.orientation}
      className={cn("uh-tabs__list", glass.className, className)}
      data-slot="tabs-list"
      {...glass.attrs}
      onKeyDown={onKeyDown}
      {...rest}
    >
      {children}
    </div>
  );
});

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, className, children, onClick, ...rest },
  ref
) {
  const ctx = useTabsContext("TabsTrigger");
  const active = ctx.value === value;
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`${ctx.baseId}-trigger-${value}`}
      aria-selected={active}
      aria-controls={`${ctx.baseId}-content-${value}`}
      tabIndex={active ? 0 : -1}
      className={cn("uh-tabs__trigger", className)}
      data-slot="tabs-trigger"
      data-state={active ? "active" : "inactive"}
      data-value={value}
      onClick={(e) => {
        ctx.setValue(value);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
});

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  forceMount?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { value, forceMount = false, className, children, ...rest },
  ref
) {
  const ctx = useTabsContext("TabsContent");
  const active = ctx.value === value;
  if (!active && !forceMount) return null;
  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`${ctx.baseId}-content-${value}`}
      aria-labelledby={`${ctx.baseId}-trigger-${value}`}
      hidden={!active}
      className={cn("uh-tabs__content", className)}
      data-slot="tabs-content"
      data-state={active ? "active" : "inactive"}
      tabIndex={0}
      {...rest}
    >
      {children}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Breadcrumb                                                          */
/* ------------------------------------------------------------------ */
export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
  current?: boolean;
  id?: string;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  maxItems?: number;
  homeIcon?: React.ReactNode;
}

export function Breadcrumb({
  items,
  separator = "/",
  maxItems,
  homeIcon,
  className,
  ...rest
}: BreadcrumbProps) {
  let shown = items;
  let collapsed: BreadcrumbItem[] = [];
  if (maxItems && maxItems > 2 && items.length > maxItems) {
    collapsed = items.slice(1, items.length - (maxItems - 2));
    shown = [items[0], { label: "…", id: "__ellipsis", href: undefined }, ...items.slice(items.length - (maxItems - 2))];
  }
  return (
    <nav className={cn("uh-breadcrumb", className)} data-slot="breadcrumb" aria-label="面包屑" {...rest}>
      <ol className="uh-breadcrumb__list" data-slot="breadcrumb-list">
        {shown.map((item, i) => {
          const last = i === shown.length - 1;
          const isCurrent = item.current ?? last;
          const isEllipsis = item.id === "__ellipsis";
          const content = (
            <>
              {i === 0 && homeIcon ? (
                <span className="uh-breadcrumb__home" aria-hidden="true">
                  {homeIcon}
                </span>
              ) : null}
              <span className="uh-breadcrumb__label">{item.label}</span>
            </>
          );
          return (
            <React.Fragment key={item.id ?? (typeof item.label === "string" ? item.label : i)}>
              <li className="uh-breadcrumb__item" data-slot="breadcrumb-item" data-state={isCurrent ? "current" : "inactive"}>
                {!isCurrent && item.href && !isEllipsis ? (
                  <a className="uh-breadcrumb__link" href={item.href}>
                    {content}
                  </a>
                ) : (
                  <span className="uh-breadcrumb__current" aria-current={isCurrent ? "page" : undefined} title={isEllipsis && collapsed.length ? collapsed.map((c) => (typeof c.label === "string" ? c.label : "")).join(" / ") : undefined}>
                    {content}
                  </span>
                )}
              </li>
              {!last ? (
                <li className="uh-breadcrumb__sep" data-slot="breadcrumb-separator" aria-hidden="true">
                  {separator}
                </li>
              ) : null}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
