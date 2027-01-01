import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */
export interface SidebarItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface SidebarGroup {
  id?: string;
  label?: React.ReactNode;
  items: SidebarItem[];
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  groups: SidebarGroup[];
  activeId?: string;
  onNavigate?: (id: string, item: SidebarItem) => void;
  brand?: React.ReactNode;
  footer?: React.ReactNode;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapseLabel?: string;
  expandLabel?: string;
}

export function Sidebar({
  groups,
  activeId,
  onNavigate,
  brand,
  footer,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  collapseLabel = "收起侧栏",
  expandLabel = "展开侧栏",
  className,
  ...rest
}: SidebarProps) {
  const [isCollapsed, setCollapsed] = useControllableState<boolean>({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const collapsible = onCollapsedChange != null || collapsed !== undefined;
  return (
    <aside
      className={cn("uh-sidebar", className)}
      data-slot="sidebar"
      data-collapsed={isCollapsed || undefined}
      {...rest}
    >
      <div className="uh-sidebar__header" data-slot="sidebar-header">
        {brand ? <div className="uh-sidebar__brand">{brand}</div> : null}
        {collapsible ? (
          <button
            type="button"
            className="uh-sidebar__collapse"
            data-slot="sidebar-collapse"
            aria-label={isCollapsed ? expandLabel : collapseLabel}
            aria-expanded={!isCollapsed}
            onClick={() => setCollapsed(!isCollapsed)}
          >
            {isCollapsed ? "»" : "«"}
          </button>
        ) : null}
      </div>
      <nav className="uh-sidebar__nav" data-slot="sidebar-nav" aria-label="侧边导航">
        {groups.map((group, gi) => (
          <div
            key={group.id ?? gi}
            className="uh-sidebar__group"
            data-slot="sidebar-group"
          >
            {group.label ? <div className="uh-sidebar__group-label">{group.label}</div> : null}
            <ul className="uh-sidebar__items">
              {group.items.map((item) => {
                const active = item.id === activeId;
                const cls = cn("uh-sidebar__item", className ? undefined : undefined);
                const content = (
                  <>
                    {item.icon ? (
                      <span className="uh-sidebar__icon" aria-hidden="true">
                        {item.icon}
                      </span>
                    ) : null}
                    {!isCollapsed ? <span className="uh-sidebar__label">{item.label}</span> : null}
                    {!isCollapsed && item.badge != null ? (
                      <span className="uh-sidebar__badge">{item.badge}</span>
                    ) : null}
                  </>
                );
                const attrs = {
                  className: cls,
                  "data-slot": "sidebar-item",
                  "data-state": active ? "active" : "inactive",
                  "data-disabled": item.disabled || undefined,
                  title: isCollapsed && typeof item.label === "string" ? item.label : undefined,
                } as const;
                return (
                  <li key={item.id}>
                    {item.href && !item.disabled ? (
                      <a
                        href={item.href}
                        {...attrs}
                        aria-current={active ? "page" : undefined}
                        onClick={(e) => {
                          if (onNavigate) {
                            e.preventDefault();
                            onNavigate(item.id, item);
                          }
                        }}
                      >
                        {content}
                      </a>
                    ) : (
                      <button
                        type="button"
                        {...attrs}
                        disabled={item.disabled}
                        aria-current={active ? "page" : undefined}
                        onClick={() => onNavigate?.(item.id, item)}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {footer ? (
        <div className="uh-sidebar__footer" data-slot="sidebar-footer">
          {footer}
        </div>
      ) : null}
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Topbar                                                              */
/* ------------------------------------------------------------------ */
export interface TopbarProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  user?: React.ReactNode;
  sticky?: boolean;
}

export function Topbar({
  title,
  breadcrumb,
  left,
  right,
  user,
  sticky = false,
  className,
  children,
  ...rest
}: TopbarProps) {
  const hasMain = title != null || breadcrumb != null || left != null || children != null;
  const hasSide = right != null || user != null;
  return (
    <header
      className={cn("uh-topbar", className)}
      data-slot="topbar"
      data-sticky={sticky || undefined}
      {...rest}
    >
      <div className="uh-topbar__main">
        {left ? (
          <div className="uh-topbar__left" data-slot="topbar-left">
            {left}
          </div>
        ) : null}
        <div className="uh-topbar__titles">
          {breadcrumb ? (
            <div className="uh-topbar__breadcrumb" data-slot="topbar-breadcrumb">
              {breadcrumb}
            </div>
          ) : null}
          {title != null ? (
            <div className="uh-topbar__title" data-slot="topbar-title">
              {title}
            </div>
          ) : null}
          {children}
        </div>
      </div>
      {hasSide ? (
        <div className="uh-topbar__side" data-slot="topbar-actions">
          {right}
          {user ? (
            <div className="uh-topbar__user" data-slot="topbar-user">
              {user}
            </div>
          ) : null}
        </div>
      ) : null}
      {!hasMain && !hasSide ? null : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* AppShell                                                            */
/* ------------------------------------------------------------------ */
export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar?: React.ReactNode;
  topbar?: React.ReactNode;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}

export function AppShell({ sidebar, topbar, aside, children, className, ...rest }: AppShellProps) {
  return (
    <div className={cn("uh-app-shell", className)} data-slot="app-shell" {...rest}>
      {sidebar ? (
        <div className="uh-app-shell__sidebar" data-slot="app-shell-sidebar">
          {sidebar}
        </div>
      ) : null}
      <div className="uh-app-shell__main">
        {topbar ? (
          <div className="uh-app-shell__topbar" data-slot="app-shell-topbar">
            {topbar}
          </div>
        ) : null}
        <div className="uh-app-shell__body">
          <main className="uh-app-shell__content" data-slot="app-shell-content">
            {children}
          </main>
          {aside ? (
            <aside className="uh-app-shell__aside" data-slot="app-shell-aside">
              {aside}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}
