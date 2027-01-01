import * as React from "react";
import { cn, Slot, useControllableOpen } from "@ui-hub/core";
import { useGlassMaterial, type GlassMaterialProp } from "./glass-material";
import { usePresence } from "./Overlay";

export interface DropdownMenuItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** 快捷键提示文案（仅展示，不注册全局快捷键） */
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  /** 提供 checked 时该项为 menuitemcheckbox（aria-checked） */
  checked?: boolean;
  /** 该项上方渲染分隔线 */
  separatorBefore?: boolean;
}

export interface DropdownMenuProps {
  items: DropdownMenuItem[];
  trigger: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (id: string) => void;
  align?: "start" | "end";
  /** 材质：solid（默认）| glass（液态玻璃浮层，自动降级 CSS） */
  material?: GlassMaterialProp;
  /** 菜单的可访问名称 */
  ariaLabel?: string;
  /** 选择后是否自动关闭，默认 true */
  closeOnSelect?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** 下拉菜单：role=menu / menuitem / menuitemcheckbox，全键盘可操作。 */
export function DropdownMenu({
  items,
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  onSelect,
  align = "start",
  material = "solid",
  ariaLabel,
  closeOnSelect = true,
  className,
  style,
}: DropdownMenuProps) {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const rootRef = React.useRef<HTMLSpanElement | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = React.useId();
  const mounted = usePresence(isOpen);
  const glass = useGlassMaterial<HTMLDivElement>({ material, radius: 14, active: mounted });
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(null);

  // 固定定位到触发器下方/上方，并在视口内夹紧
  React.useLayoutEffect(() => {
    if (!isOpen || !mounted) return;
    const place = () => {
      const t = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!t || !menu) return;
      const mw = menu.offsetWidth;
      const mh = menu.offsetHeight;
      const gap = Number.parseFloat(getComputedStyle(menu).getPropertyValue("--uh-space-1")) || 4;
      const margin = 8;
      let left = align === "end" ? t.right - mw : t.left;
      left = Math.max(margin, Math.min(left, window.innerWidth - mw - margin));
      let top = t.bottom + gap;
      if (top + mh > window.innerHeight - margin && t.top - gap - mh >= margin) {
        top = t.top - gap - mh;
      }
      setCoords({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [isOpen, mounted, align]);

  const setMenuRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      menuRef.current = node;
      glass.ref(node);
    },
    [glass.ref]
  );

  const enabledIndices = React.useCallback(
    () => items.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0),
    [items]
  );

  const focusAt = React.useCallback(
    (which: "first" | "last" | number) => {
      const idx = enabledIndices();
      if (!idx.length) {
        menuRef.current?.focus();
        return;
      }
      const target =
        which === "first" ? idx[0] : which === "last" ? idx[idx.length - 1] : idx.includes(which) ? which : idx[0];
      itemRefs.current[target]?.focus();
    },
    [enabledIndices]
  );

  // 打开后聚焦第一个可用项
  React.useEffect(() => {
    if (!isOpen || !mounted) return;
    const t = window.setTimeout(() => focusAt("first"), 0);
    return () => window.clearTimeout(t);
  }, [isOpen, mounted, focusAt]);

  // 外部点击 / Escape 关闭
  React.useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (rootRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus?.();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  const closeAndFocusTrigger = () => {
    setOpen(false);
    triggerRef.current?.focus?.();
  };

  const select = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    onSelect?.(item.id);
    if (closeOnSelect) closeAndFocusTrigger();
  };

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = enabledIndices();
    if (!idx.length) return;
    const active = itemRefs.current.findIndex((el) => el === document.activeElement);
    const pos = idx.indexOf(active);
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusAt(idx[pos < 0 ? 0 : (pos + 1) % idx.length]);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(idx[pos <= 0 ? idx[idx.length - 1] : idx[pos - 1]]);
        break;
      case "Home":
        e.preventDefault();
        focusAt("first");
        break;
      case "End":
        e.preventDefault();
        focusAt("last");
        break;
      case "Tab":
        setOpen(false);
        break;
      case " ":
      case "Enter":
        // 按钮自身会触发 click；阻止 page scroll
        if (e.key === " ") e.preventDefault();
        break;
      default:
        break;
    }
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const triggerNode = React.isValidElement(trigger) ? (
    <Slot
      ref={triggerRef}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={isOpen ? menuId : undefined}
      data-state={isOpen ? "open" : "closed"}
      onClick={() => setOpen(!isOpen)}
      onKeyDown={onTriggerKeyDown}
    >
      {trigger}
    </Slot>
  ) : (
    <button
      ref={triggerRef as React.Ref<HTMLButtonElement>}
      type="button"
      className="uh-btn"
      data-variant="outline"
      data-slot="dropdown-menu-trigger"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      aria-controls={isOpen ? menuId : undefined}
      data-state={isOpen ? "open" : "closed"}
      onClick={() => setOpen(!isOpen)}
      onKeyDown={onTriggerKeyDown}
    >
      {trigger}
    </button>
  );

  return (
    <span
      ref={rootRef}
      className={cn("uh-dropdown-menu", className)}
      data-slot="dropdown-menu"
      data-state={isOpen ? "open" : "closed"}
      data-material={material !== "solid" ? material : undefined}
      style={style}
    >
      <span className="uh-dropdown-menu__anchor" data-slot="dropdown-menu-trigger" data-state={isOpen ? "open" : "closed"}>
        {triggerNode}
      </span>
      {mounted ? (
        <div
          ref={setMenuRef}
          id={menuId}
          role="menu"
          aria-label={ariaLabel}
          aria-orientation="vertical"
          tabIndex={-1}
          className={cn("uh-dropdown-menu__menu", glass.className)}
          data-slot="dropdown-menu-menu"
          data-state={isOpen ? "open" : "closed"}
          data-align={align}
          {...glass.attrs}
          style={{ top: coords?.top ?? 0, left: coords?.left ?? 0 }}
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item, i) => (
            <React.Fragment key={item.id}>
              {item.separatorBefore ? (
                <div role="separator" className="uh-dropdown-menu__separator" data-slot="dropdown-menu-separator" />
              ) : null}
              <button
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role={item.checked !== undefined ? "menuitemcheckbox" : "menuitem"}
                aria-checked={item.checked !== undefined ? item.checked : undefined}
                tabIndex={-1}
                disabled={item.disabled}
                className="uh-dropdown-menu__item"
                data-slot="dropdown-menu-item"
                data-id={item.id}
                data-danger={item.danger || undefined}
                data-disabled={item.disabled || undefined}
                onClick={() => select(item)}
              >
                {item.checked !== undefined ? (
                  <span className="uh-dropdown-menu__check" aria-hidden="true">
                    {item.checked ? "✓" : ""}
                  </span>
                ) : null}
                {item.icon ? (
                  <span className="uh-dropdown-menu__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="uh-dropdown-menu__label">{item.label}</span>
                {item.shortcut ? (
                  <span className="uh-dropdown-menu__shortcut" aria-hidden="true">
                    {item.shortcut}
                  </span>
                ) : null}
              </button>
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </span>
  );
}
