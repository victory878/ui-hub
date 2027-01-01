import * as React from "react";
import { cn, Slot, useControllableOpen } from "@ui-hub/core";
import { useGlassMaterial, type GlassMaterialProp } from "./glass-material";

/** Keeps an overlay mounted for `ms` while its closing animation plays. */
export function usePresence(open: boolean, ms = 180) {
  const [mounted, setMounted] = React.useState(open);
  React.useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const t = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(t);
  }, [open, ms]);
  return mounted;
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */
export interface TooltipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "content"> {
  content: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  delay?: number;
  children: React.ReactNode;
}

export function Tooltip({ content, side = "top", delay = 120, children, className, ...rest }: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  const tipId = React.useId();

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <span
      className={cn("uh-tooltip", className)}
      data-slot="tooltip"
      data-state={open ? "open" : "closed"}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      {...rest}
    >
      <span className="uh-tooltip__trigger" data-slot="tooltip-trigger" aria-describedby={open ? tipId : undefined}>
        {children}
      </span>
      {open ? (
        <span role="tooltip" id={tipId} className="uh-tooltip__content" data-slot="tooltip-content" data-side={side}>
          {content}
        </span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Popover                                                             */
/* ------------------------------------------------------------------ */
export type PopoverSide = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface PopoverProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "content" | "title"> {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: PopoverSide;
  title?: React.ReactNode;
  /** 材质：solid（默认）| glass（液态玻璃浮层，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export function Popover({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom-start",
  title,
  material = "solid",
  className,
  style,
  ...rest
}: PopoverProps) {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const rootRef = React.useRef<HTMLSpanElement | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null);
  const mounted = usePresence(isOpen);
  const panelId = React.useId();
  const glass = useGlassMaterial<HTMLDivElement>({ material, radius: 14, active: mounted });
  const setPanelRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      glass.ref(node);
    },
    [glass.ref]
  );

  React.useLayoutEffect(() => {
    if (!isOpen) return;
    const place = () => {
      const el = triggerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const end = side.endsWith("end");
      const top = side.startsWith("bottom") ? r.bottom + 8 : r.top - 8;
      const left = end ? r.right : r.left;
      setPos({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [isOpen, side]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (rootRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  const triggerNode = React.isValidElement(trigger) ? (
    <Slot
      ref={triggerRef}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      onClick={() => setOpen(!isOpen)}
    >
      {trigger}
    </Slot>
  ) : (
    <button
      ref={triggerRef as React.Ref<HTMLButtonElement>}
      type="button"
      className="uh-btn"
      data-variant="outline"
      data-slot="popover-trigger"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={() => setOpen(!isOpen)}
    >
      {trigger}
    </button>
  );

  return (
    <span ref={rootRef} className={cn("uh-popover-root", className)} data-slot="popover" {...rest}>
      {triggerNode}
      {mounted ? (
        <div
          ref={setPanelRef}
          id={panelId}
          role="dialog"
          aria-label={typeof title === "string" ? title : undefined}
          className={cn("uh-popover", glass.className)}
          data-slot="popover-content"
          data-state={isOpen ? "open" : "closed"}
          data-side={side}
          {...glass.attrs}
          style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden", ...style }}
        >
          {title ? <div className="uh-popover__title">{title}</div> : null}
          {children}
        </div>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer                                                              */
/* ------------------------------------------------------------------ */
export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "right" | "left" | "bottom";
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  trigger?: React.ReactNode;
  className?: string;
  closeLabel?: string;
  dismissible?: boolean;
}

export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  side = "right",
  title,
  description,
  footer,
  children,
  trigger,
  className,
  closeLabel = "关闭",
  dismissible = true,
}: DrawerProps) {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const mounted = usePresence(isOpen, 200);
  const titleId = React.useId();
  const closeRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [isOpen, dismissible, setOpen]);

  const triggerNode = trigger == null ? null : React.isValidElement(trigger) ? (
    <Slot aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setOpen(true)}>
      {trigger}
    </Slot>
  ) : (
    <button type="button" className="uh-btn" data-variant="outline" data-slot="drawer-trigger" onClick={() => setOpen(true)}>
      {trigger}
    </button>
  );

  return (
    <span className="uh-drawer-root" data-slot="drawer" data-state={isOpen ? "open" : "closed"}>
      {triggerNode}
      {mounted ? (
        <>
          <div
            className="uh-drawer__overlay"
            data-slot="drawer-overlay"
            data-state={isOpen ? "open" : "closed"}
            onClick={() => {
              if (dismissible) setOpen(false);
            }}
          />
          <div
            className={cn("uh-drawer__content", className)}
            data-slot="drawer-content"
            data-state={isOpen ? "open" : "closed"}
            data-side={side}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title != null ? titleId : undefined}
          >
            <header className="uh-drawer__header" data-slot="drawer-header">
              <div className="uh-drawer__heading">
                {title != null ? <div id={titleId} className="uh-drawer__title" data-slot="drawer-title">{title}</div> : null}
                {description != null ? <div className="uh-drawer__desc" data-slot="drawer-description">{description}</div> : null}
              </div>
              <button
                ref={closeRef}
                type="button"
                className="uh-btn uh-drawer__close"
                data-variant="ghost"
                data-size="icon"
                data-slot="drawer-close"
                aria-label={closeLabel}
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="uh-drawer__body" data-slot="drawer-body">{children}</div>
            {footer != null ? <footer className="uh-drawer__footer" data-slot="drawer-footer">{footer}</footer> : null}
          </div>
        </>
      ) : null}
    </span>
  );
}
