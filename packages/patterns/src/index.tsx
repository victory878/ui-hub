import "./patterns.css";
import "./patterns-ext.css";
import * as React from "react";
import { cn, withDataAttributes } from "@ui-hub/core";
import { Button } from "@ui-hub/ui";

export * from "./shell";
export * from "./metrics";
export * from "./states";

/* ------------------------------------------------------------------ */
/* PageHeader                                                          */
/* ------------------------------------------------------------------ */
export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, eyebrow, icon, actions, className, ...rest }: PageHeaderProps) {
  return (
    <header data-slot="page-header" className={cn("uh-page-header", className)} {...rest}>
      <div className="uh-page-header__main">
        {eyebrow ? <div data-slot="page-header-eyebrow">{eyebrow}</div> : null}
        <div className="uh-page-header__row">
          {icon ? <span data-slot="page-header-icon" style={{ display: "inline-flex", color: "var(--uh-fg-muted)" }}>{icon}</span> : null}
          <h1 className="uh-page-header__title">{title}</h1>
        </div>
        {description ? <p className="uh-page-header__desc">{description}</p> : null}
      </div>
      {actions ? <div className="uh-page-header__actions" data-slot="page-header-actions">{actions}</div> : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* FilterBar                                                           */
/* ------------------------------------------------------------------ */
export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  onReset?: () => void;
  onSearch?: () => void;
}

export function FilterBar({ children, onReset, onSearch, className, ...rest }: FilterBarProps) {
  return (
    <div data-slot="filter-bar" className={cn("uh-filter-bar", className)} {...rest}>
      {children}
      {onReset || onSearch ? (
        <div className="uh-filter-bar__actions" data-slot="filter-bar-actions">
          {onReset ? <Button variant="ghost" size="sm" onClick={onReset}>重置</Button> : null}
          {onSearch ? <Button variant="solid" size="sm" onClick={onSearch}>查询</Button> : null}
        </div>
      ) : null}
    </div>
  );
}

export function FilterItem({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="uh-filter-bar__item" data-slot="filter-item">
      <span className="uh-filter-bar__label">{label}</span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */
export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  left?: React.ReactNode;
  right?: React.ReactNode;
}

export function Toolbar({ left, right, children, className, ...rest }: ToolbarProps) {
  return (
    <div data-slot="toolbar" className={cn("uh-toolbar", className)} {...rest}>
      <div className="uh-toolbar__left">{left ?? children}</div>
      {right ? <div className="uh-toolbar__right">{right}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DataTable                                                           */
/* ------------------------------------------------------------------ */
export interface DataTableColumn<T> {
  key: string;
  title: React.ReactNode;
  align?: "left" | "right";
  width?: number | string;
  render?: (row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> extends Omit<React.TableHTMLAttributes<HTMLTableElement>, "children"> {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  rowKey: keyof T | ((row: T, index: number) => React.Key);
  empty?: React.ReactNode;
  numeric?: boolean;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  rowKey,
  empty = "暂无数据",
  className,
  ...rest
}: DataTableProps<T>) {
  const keyOf = (row: T, i: number): React.Key =>
    typeof rowKey === "function" ? rowKey(row, i) : (row[rowKey] as React.Key);
  return (
    <div className="uh-dt-wrap" data-slot="data-table-wrap">
      <table data-slot="data-table" className={cn("uh-dt", className)} {...rest}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} data-align={c.align} style={{ width: c.width }}>
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="uh-dt__empty" colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={keyOf(row, i)}>
                {columns.map((c) => (
                  <td key={c.key} data-align={c.align} className={c.align === "right" ? "uh-dt__num" : undefined}>
                    {c.render ? c.render(row, i) : (row[c.key] as React.ReactNode)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* BulkBar                                                             */
/* ------------------------------------------------------------------ */
export interface BulkBarProps extends React.HTMLAttributes<HTMLDivElement> {
  count: number;
  actions?: React.ReactNode;
}

export function BulkBar({ count, actions, className, children, ...rest }: BulkBarProps) {
  return (
    <div data-slot="bulk-bar" className={cn("uh-bulk-bar", className)} {...rest}>
      <span>已选 {count} 项{children ? <> · {children}</> : null}</span>
      {actions ? <div style={{ display: "flex", gap: "var(--uh-gap-inline)" }}>{actions}</div> : null}
    </div>
  );
}
