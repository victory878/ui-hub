import * as React from "react";
import { cn, Slot, useControllableOpen } from "@ui-hub/core";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  keywords?: string[];
  shortcut?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface CommandProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItem) => void;
  placeholder?: string;
  emptyText?: string;
  /** rendered as the trigger; when omitted the command list renders inline */
  trigger?: React.ReactNode;
  filter?: (item: CommandItem, query: string) => boolean;
}

const defaultFilter = (item: CommandItem, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [item.label, item.group ?? "", ...(item.keywords ?? [])].some((s) => s.toLowerCase().includes(q));
};

export function Command({
  items,
  open,
  defaultOpen,
  onOpenChange,
  onSelect,
  placeholder = "输入命令或搜索…",
  emptyText = "没有匹配的结果",
  trigger,
  filter = defaultFilter,
  className,
  ...rest
}: CommandProps) {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const [query, setQuery] = React.useState("");
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listId = React.useId();
  const hasTrigger = trigger != null;
  const visible = isOpen || !hasTrigger;

  const filtered = React.useMemo(
    () => items.filter((it) => filter(it, query)),
    [items, query, filter]
  );

  const groups = React.useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((it) => {
      const key = it.group ?? "";
      const bucket = map.get(key);
      if (bucket) bucket.push(it);
      else map.set(key, [it]);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const enabled = React.useMemo(() => filtered.filter((it) => !it.disabled), [filtered]);

  React.useEffect(() => {
    setActiveId((prev) => (prev && enabled.some((e) => e.id === prev) ? prev : enabled[0]?.id ?? null));
  }, [enabled]);

  React.useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [visible]);

  React.useEffect(() => {
    if (!isOpen || !hasTrigger) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isOpen, hasTrigger, setOpen]);

  const choose = (it: CommandItem) => {
    if (it.disabled) return;
    onSelect?.(it);
    if (hasTrigger) {
      setOpen(false);
      setQuery("");
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (enabled.length === 0) return;
      const idx = Math.max(0, enabled.findIndex((it) => it.id === activeId));
      const next = e.key === "ArrowDown" ? (idx + 1) % enabled.length : (idx - 1 + enabled.length) % enabled.length;
      const item = enabled[next];
      setActiveId(item.id);
      document.getElementById(`${listId}-${item.id}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      const it = enabled.find((x) => x.id === activeId);
      if (it) {
        e.preventDefault();
        choose(it);
      }
    } else if (e.key === "Escape") {
      if (hasTrigger) {
        e.preventDefault();
        setOpen(false);
      }
    }
  };

  const triggerNode =
    trigger == null ? null : React.isValidElement(trigger) ? (
      <Slot aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? listId : undefined} onClick={() => setOpen(!isOpen)}>
        {trigger}
      </Slot>
    ) : (
      <button
        type="button"
        className="uh-btn"
        data-variant="outline"
        data-slot="command-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setOpen(!isOpen)}
      >
        {trigger}
      </button>
    );

  return (
    <div
      ref={rootRef}
      className={cn("uh-command", className)}
      data-slot="command"
      data-mode={hasTrigger ? "popover" : "inline"}
      data-state={visible ? "open" : "closed"}
      {...rest}
    >
      {triggerNode}
      {visible ? (
        <div className="uh-command__panel" data-slot="command-panel">
          <div className="uh-command__input-wrap">
            <svg className="uh-command__search" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10.5 10.5 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              ref={inputRef}
              className="uh-command__input"
              data-slot="command-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              role="combobox"
              aria-expanded={visible}
              aria-controls={listId}
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <div className="uh-command__list" id={listId} role="listbox" data-slot="command-list">
            {groups.length === 0 ? (
              <div className="uh-command__empty" data-slot="command-empty" role="presentation">
                {emptyText}
              </div>
            ) : (
              groups.map(([group, list]) => (
                <div
                  key={group || "__root"}
                  className="uh-command__group"
                  data-slot="command-group"
                  role="group"
                  aria-label={group || undefined}
                >
                  {group ? <div className="uh-command__group-label">{group}</div> : null}
                  {list.map((it) => {
                    const active = activeId === it.id;
                    return (
                      <button
                        key={it.id}
                        id={`${listId}-${it.id}`}
                        type="button"
                        role="option"
                        aria-selected={active}
                        disabled={it.disabled}
                        className="uh-command__item"
                        data-slot="command-item"
                        data-active={active || undefined}
                        data-disabled={it.disabled || undefined}
                        onMouseMove={() => {
                          if (!it.disabled && activeId !== it.id) setActiveId(it.id);
                        }}
                        onClick={() => choose(it)}
                      >
                        {it.icon ? (
                          <span className="uh-command__item-icon" aria-hidden="true">
                            {it.icon}
                          </span>
                        ) : null}
                        <span className="uh-command__item-label">{it.label}</span>
                        {it.shortcut ? <kbd className="uh-command__kbd">{it.shortcut}</kbd> : null}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
