import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";
import type { Tone } from "./Badge";

/* ------------------------------------------------------------------ */
/* Grid                                                                */
/* ------------------------------------------------------------------ */
export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** fixed column count; ignored when minColWidth is set */
  cols?: number;
  /** auto-fit columns, e.g. "14rem" / "var(--uh-space-24)" */
  minColWidth?: string;
  /** space scale step (1..8) → var(--uh-space-N) */
  gap?: number;
}

export function Grid({ cols = 1, minColWidth, gap, className, style, ...rest }: GridProps) {
  return (
    <div
      className={cn("uh-grid", className)}
      data-slot="grid"
      style={
        {
          gridTemplateColumns: minColWidth
            ? `repeat(auto-fit, minmax(${minColWidth}, 1fr))`
            : `repeat(${cols}, minmax(0, 1fr))`,
          ...(gap != null ? { gap: `var(--uh-space-${gap})` } : null),
          ...style,
        } as React.CSSProperties
      }
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Pagination                                                          */
/* ------------------------------------------------------------------ */
export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
  siblingCount?: number;
  showInfo?: boolean;
  size?: "sm" | "md";
  prevLabel?: string;
  nextLabel?: string;
}

type PageSlot = number | "ellipsis-start" | "ellipsis-end";

function rangeOf(a: number, b: number) {
  const out: number[] = [];
  for (let i = a; i <= b; i++) out.push(i);
  return out;
}

function pageItems(page: number, pageCount: number, siblingCount: number): PageSlot[] {
  const totalNumbers = siblingCount * 2 + 5;
  if (pageCount <= totalNumbers) return rangeOf(1, pageCount);
  const leftSibling = Math.max(page - siblingCount, 1);
  const rightSibling = Math.min(page + siblingCount, pageCount);
  const showLeft = leftSibling > 2;
  const showRight = rightSibling < pageCount - 2;
  if (!showLeft && showRight) {
    const count = 3 + siblingCount * 2;
    return [...rangeOf(1, count), "ellipsis-end", pageCount];
  }
  if (showLeft && !showRight) {
    const count = 3 + siblingCount * 2;
    return [1, "ellipsis-start", ...rangeOf(pageCount - count + 1, pageCount)];
  }
  if (showLeft && showRight) {
    return [1, "ellipsis-start", ...rangeOf(leftSibling, rightSibling), "ellipsis-end", pageCount];
  }
  return rangeOf(1, pageCount);
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  showInfo = false,
  size = "md",
  prevLabel = "上一页",
  nextLabel = "下一页",
  className,
  ...rest
}: PaginationProps) {
  const safeCount = Math.max(1, pageCount);
  const safePage = Math.min(safeCount, Math.max(1, page));
  const items = pageItems(safePage, safeCount, siblingCount);
  const go = (next: number) => {
    const clamped = Math.min(safeCount, Math.max(1, next));
    if (clamped !== safePage) onPageChange?.(clamped);
  };
  return (
    <nav className={cn("uh-pagination", className)} data-slot="pagination" data-size={size} aria-label="分页" {...rest}>
      <button
        type="button"
        className="uh-btn uh-pagination__nav"
        data-variant="outline"
        data-size={size === "sm" ? "sm" : "md"}
        data-slot="pagination-prev"
        aria-label={prevLabel}
        disabled={safePage <= 1}
        onClick={() => go(safePage - 1)}
      >
        ‹
      </button>
      <span className="uh-pagination__pages" data-slot="pagination-pages">
        {items.map((it) =>
          typeof it === "number" ? (
            <button
              key={it}
              type="button"
              className="uh-pagination__page"
              data-slot="pagination-page"
              data-state={it === safePage ? "active" : "inactive"}
              aria-current={it === safePage ? "page" : undefined}
              onClick={() => go(it)}
            >
              {it}
            </button>
          ) : (
            <span key={it} className="uh-pagination__ellipsis" aria-hidden="true">
              …
            </span>
          )
        )}
      </span>
      <button
        type="button"
        className="uh-btn uh-pagination__nav"
        data-variant="outline"
        data-size={size === "sm" ? "sm" : "md"}
        data-slot="pagination-next"
        aria-label={nextLabel}
        disabled={safePage >= safeCount}
        onClick={() => go(safePage + 1)}
      >
        ›
      </button>
      {showInfo ? (
        <span className="uh-pagination__info" data-slot="pagination-info">
          第 {safePage} / {safeCount} 页
        </span>
      ) : null}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Tree                                                                */
/* ------------------------------------------------------------------ */
export interface TreeNode {
  id: string;
  label: React.ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface TreeProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  items: TreeNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string) => void;
  defaultExpandAll?: boolean;
}

function collectExpandable(nodes: TreeNode[], out: string[] = []) {
  nodes.forEach((n) => {
    if (n.children && n.children.length > 0) {
      out.push(n.id);
      collectExpandable(n.children, out);
    }
  });
  return out;
}

export function Tree({
  items,
  expanded,
  defaultExpanded,
  onExpandedChange,
  selected,
  defaultSelected,
  onSelect,
  defaultExpandAll = false,
  className,
  ...rest
}: TreeProps) {
  const expandable = React.useMemo(() => collectExpandable(items), [items]);
  const [expandedIds, setExpanded] = useControllableState<string[]>({
    value: expanded,
    defaultValue: defaultExpanded ?? (defaultExpandAll ? expandable : []),
    onChange: onExpandedChange,
  });
  const [innerSelected, setInnerSelected] = React.useState<string | null>(defaultSelected ?? null);
  const currentSelected = selected !== undefined ? selected : innerSelected;

  const toggle = (id: string) => {
    setExpanded(expandedIds.includes(id) ? expandedIds.filter((x) => x !== id) : [...expandedIds, id]);
  };
  const select = (id: string) => {
    setInnerSelected(id);
    onSelect?.(id);
  };

  const renderNodes = (nodes: TreeNode[], level: number): React.ReactNode =>
    nodes.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const open = hasChildren && expandedIds.includes(node.id);
      const isSelected = currentSelected === node.id;
      return (
        <li
          key={node.id}
          role="treeitem"
          aria-selected={isSelected}
          aria-expanded={hasChildren ? open : undefined}
          className="uh-tree__item"
          data-slot="tree-item"
          data-level={level}
          data-state={open ? "open" : "closed"}
          data-selected={isSelected || undefined}
          data-disabled={node.disabled || undefined}
        >
          <div
            className="uh-tree__row"
            style={{ paddingLeft: `calc(var(--uh-space-2) + ${level} * var(--uh-space-4))` }}
          >
            {hasChildren ? (
              <button
                type="button"
                className="uh-tree__toggle"
                data-slot="tree-toggle"
                data-state={open ? "open" : "closed"}
                aria-label={open ? "折叠" : "展开"}
                onClick={() => toggle(node.id)}
              >
                <span className="uh-tree__chevron" aria-hidden="true">
                  ▸
                </span>
              </button>
            ) : (
              <span className="uh-tree__spacer" aria-hidden="true" />
            )}
            <button
              type="button"
              className="uh-tree__label"
              data-slot="tree-label"
              disabled={node.disabled}
              title={typeof node.label === "string" ? node.label : undefined}
              onClick={() => select(node.id)}
            >
              {node.icon ? (
                <span className="uh-tree__icon" aria-hidden="true">
                  {node.icon}
                </span>
              ) : null}
              <span className="uh-tree__text">{node.label}</span>
            </button>
          </div>
          {hasChildren && open ? (
            <ul role="group" className="uh-tree__children" data-slot="tree-children">
              {renderNodes(node.children as TreeNode[], level + 1)}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <ul role="tree" className={cn("uh-tree", className)} data-slot="tree" {...rest}>
      {renderNodes(items, 0)}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */
export interface TimelineItem {
  id?: string;
  title: React.ReactNode;
  time?: React.ReactNode;
  description?: React.ReactNode;
  tone?: Tone;
  icon?: React.ReactNode;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
}

export function Timeline({ items, className, ...rest }: TimelineProps) {
  return (
    <ol className={cn("uh-timeline", className)} data-slot="timeline" {...rest}>
      {items.map((it, i) => (
        <li
          key={it.id ?? i}
          className="uh-timeline__item"
          data-slot="timeline-item"
          data-tone={it.tone ?? "neutral"}
          data-last={i === items.length - 1 || undefined}
        >
          <span className="uh-timeline__dot" data-slot="timeline-dot" aria-hidden="true">
            {it.icon ?? null}
          </span>
          <div className="uh-timeline__content" data-slot="timeline-content">
            <div className="uh-timeline__head">
              <span className="uh-timeline__title">{it.title}</span>
              {it.time != null ? <time className="uh-timeline__time">{it.time}</time> : null}
            </div>
            {it.description != null ? <div className="uh-timeline__desc">{it.description}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* SourceBadge                                                         */
/* ------------------------------------------------------------------ */
export type SourceKind = "handout" | "web" | "book" | "db" | "ai" | "sheet";

export interface SourceBadgeProps extends React.HTMLAttributes<HTMLElement> {
  source: SourceKind;
  label?: React.ReactNode;
  href?: string;
  tone?: Tone;
}

const SOURCE_LABELS: Record<SourceKind, string> = {
  handout: "讲义",
  web: "网页",
  book: "教材",
  db: "题库",
  ai: "AI",
  sheet: "表格",
};

const SOURCE_ICONS: Record<SourceKind, React.ReactNode> = {
  handout: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2h6l2.5 2.5V14H4z" />
      <path d="M6 6.5h4M6 9h4M6 11.5h2.5" />
    </svg>
  ),
  web: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8" cy="8" r="5.5" />
      <path d="M2.5 8h11M8 2.5c1.9 1.8 1.9 9.2 0 11M8 2.5c-1.9 1.8-1.9 9.2 0 11" />
    </svg>
  ),
  book: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M2.5 3.5c1.8-.8 3.5-.8 5.5 0 2-.8 3.7-.8 5.5 0v9c-1.8-.8-3.5-.8-5.5 0-2-.8-3.7-.8-5.5 0z" />
      <path d="M8 3.5v9" />
    </svg>
  ),
  db: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4">
      <ellipse cx="8" cy="4" rx="4.5" ry="1.8" />
      <path d="M3.5 4v8c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8V4" />
      <path d="M3.5 8c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8" />
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M8 1.8l1.5 3.6 3.9.4-2.9 2.6.8 3.8L8 10.3 4.7 12.2l.8-3.8L2.6 5.8l3.9-.4z" />
    </svg>
  ),
  sheet: (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2.5" y="3" width="11" height="10" rx="1.2" />
      <path d="M2.5 6.5h11M2.5 10h11M6.5 3v10" />
    </svg>
  ),
};

export function SourceBadge({ source, label, href, tone, className, ...rest }: SourceBadgeProps) {
  const content = (
    <>
      <span className="uh-source-badge__icon" data-slot="source-badge-icon" aria-hidden="true">
        {SOURCE_ICONS[source]}
      </span>
      <span className="uh-source-badge__label" data-slot="source-badge-label">
        {label ?? SOURCE_LABELS[source]}
      </span>
    </>
  );
  const attrs = {
    className: cn("uh-source-badge", className),
    "data-slot": "source-badge",
    "data-source": source,
    "data-tone": tone ?? source,
  } as const;
  return href ? (
    <a href={href} {...attrs} {...rest}>
      {content}
    </a>
  ) : (
    <span {...attrs} {...rest}>
      {content}
    </span>
  );
}
