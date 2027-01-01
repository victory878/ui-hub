import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";
import { Progress, Surface } from "@ui-hub/ui";
import type { Tone } from "@ui-hub/ui";

/* ------------------------------------------------------------------ */
/* shared delta type                                                   */
/* ------------------------------------------------------------------ */
export interface MetricDelta {
  value: React.ReactNode;
  direction?: "up" | "down" | "flat";
  tone?: Tone;
  label?: React.ReactNode;
}

const DELTA_ARROW: Record<NonNullable<MetricDelta["direction"]>, string> = {
  up: "▲",
  down: "▼",
  flat: "■",
};

function DeltaLine({ delta }: { delta: MetricDelta }) {
  const direction = delta.direction ?? "flat";
  return (
    <span
      className="uh-delta"
      data-slot="delta"
      data-direction={direction}
      data-tone={delta.tone ?? "neutral"}
    >
      <span className="uh-delta__arrow" aria-hidden="true">
        {DELTA_ARROW[direction]}
      </span>
      <span className="uh-delta__value">{delta.value}</span>
      {delta.label != null ? <span className="uh-delta__label">{delta.label}</span> : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Kpi                                                                 */
/* ------------------------------------------------------------------ */
export interface KpiProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  delta?: MetricDelta;
  icon?: React.ReactNode;
  hint?: React.ReactNode;
  tone?: Tone;
  /** 0..100 — renders a thin progress bar at the bottom */
  progress?: number;
}

export function Kpi({
  label,
  value,
  unit,
  delta,
  icon,
  hint,
  tone = "neutral",
  progress,
  className,
  ...rest
}: KpiProps) {
  return (
    <div className={cn("uh-kpi", className)} data-slot="kpi" data-tone={tone} {...rest}>
      <div className="uh-kpi__head">
        <span className="uh-kpi__label" data-slot="kpi-label">
          {label}
        </span>
        {icon ? (
          <span className="uh-kpi__icon" data-slot="kpi-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="uh-kpi__value-row">
        <span className="uh-kpi__value" data-slot="kpi-value">
          {value}
        </span>
        {unit != null ? <span className="uh-kpi__unit">{unit}</span> : null}
      </div>
      {delta ? <DeltaLine delta={delta} /> : null}
      {progress != null ? (
        <Progress value={progress} size="sm" tone={tone} aria-hidden="true" />
      ) : null}
      {hint != null ? <div className="uh-kpi__hint">{hint}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* StatCard                                                            */
/* ------------------------------------------------------------------ */
export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  value?: React.ReactNode;
  caption?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  trend?: React.ReactNode;
  actions?: React.ReactNode;
}

export function StatCard({
  title,
  value,
  caption,
  icon,
  tone = "neutral",
  trend,
  actions,
  children,
  className,
  ...rest
}: StatCardProps) {
  return (
    <Surface
      className={cn("uh-stat-card", className)}
      data-slot="stat-card"
      data-tone={tone}
      variant="flush"
      {...rest}
    >
      <div className="uh-stat-card__head">
        <span className="uh-stat-card__title" data-slot="stat-card-title">
          {title}
        </span>
        {icon ? (
          <span className="uh-stat-card__icon" data-slot="stat-card-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      {value != null ? (
        <div className="uh-stat-card__value" data-slot="stat-card-value">
          {value}
        </div>
      ) : null}
      {trend != null || caption != null ? (
        <div className="uh-stat-card__meta">
          {trend != null ? <span className="uh-stat-card__trend">{trend}</span> : null}
          {caption != null ? (
            <span className="uh-stat-card__hint" data-slot="stat-card-hint">
              {caption}
            </span>
          ) : null}
        </div>
      ) : null}
      {children ? <div className="uh-stat-card__body">{children}</div> : null}
      {actions ? <div className="uh-stat-card__actions">{actions}</div> : null}
    </Surface>
  );
}

/* ------------------------------------------------------------------ */
/* ReadoutStrip                                                        */
/* ------------------------------------------------------------------ */
export interface ReadoutItem {
  label: React.ReactNode;
  value: React.ReactNode;
  unit?: React.ReactNode;
  hint?: React.ReactNode;
  delta?: MetricDelta;
  tone?: Tone;
}

export interface ReadoutStripProps extends React.HTMLAttributes<HTMLDivElement> {
  items: ReadoutItem[];
  /** fixed columns; omit for auto-fit */
  columns?: number;
}

export function ReadoutStrip({ items, columns, className, style, ...rest }: ReadoutStripProps) {
  return (
    <div
      className={cn("uh-readout-strip", className)}
      data-slot="readout-strip"
      style={{
        ...(columns
          ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
          : { gridTemplateColumns: `repeat(auto-fit, minmax(var(--uh-space-16), 1fr))` }),
        ...style,
      }}
      {...rest}
    >
      {items.map((item, i) => (
        <div
          key={i}
          className="uh-readout"
          data-slot="readout"
          data-tone={item.tone ?? "neutral"}
        >
          <div className="uh-readout__label" data-slot="readout-label">
            {item.label}
          </div>
          <div className="uh-readout__value-row">
            <span className="uh-readout__value" data-slot="readout-value">
              {item.value}
            </span>
            {item.unit != null ? <span className="uh-readout__unit">{item.unit}</span> : null}
          </div>
          {item.delta ? <DeltaLine delta={item.delta} /> : null}
          {item.hint != null ? <div className="uh-readout__hint">{item.hint}</div> : null}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export interface SectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
}

export function Section({
  title,
  description,
  actions,
  eyebrow,
  children,
  className,
  ...rest
}: SectionProps) {
  return (
    <section className={cn("uh-section", className)} data-slot="section" {...rest}>
      {title != null || description != null || actions != null ? (
        <header className="uh-section__header" data-slot="section-header">
          <div className="uh-section__heading">
            {eyebrow ? <div className="uh-section__eyebrow">{eyebrow}</div> : null}
            {title != null ? <h2 className="uh-section__title">{title}</h2> : null}
            {description != null ? <p className="uh-section__desc">{description}</p> : null}
          </div>
          {actions ? <div className="uh-section__actions">{actions}</div> : null}
        </header>
      ) : null}
      <div className="uh-section__body" data-slot="section-body">
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Toc                                                                 */
/* ------------------------------------------------------------------ */
export interface TocItem {
  id: string;
  label: React.ReactNode;
  /** 1 = top level, 2+ indented */
  level?: number;
}

export interface TocProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "onSelect"> {
  items: TocItem[];
  activeId?: string;
  defaultActiveId?: string;
  title?: React.ReactNode;
  onSelect?: (id: string) => void;
}

export function Toc({
  items,
  activeId,
  defaultActiveId,
  title = "目录",
  onSelect,
  className,
  ...rest
}: TocProps) {
  const [current, setCurrent] = useControllableState<string>({
    value: activeId,
    defaultValue: defaultActiveId ?? items[0]?.id ?? "",
    onChange: onSelect,
  });
  return (
    <nav className={cn("uh-toc", className)} data-slot="toc" aria-label={typeof title === "string" ? title : "目录"} {...rest}>
      {title ? <div className="uh-toc__title">{title}</div> : null}
      <ul className="uh-toc__list">
        {items.map((item) => {
          const level = Math.max(1, item.level ?? 1);
          const active = item.id === current;
          return (
            <li key={item.id} className="uh-toc__item" data-slot="toc-item" data-level={level}>
              <button
                type="button"
                className="uh-toc__link"
                data-state={active ? "active" : "inactive"}
                aria-current={active ? "location" : undefined}
                style={{ paddingLeft: `calc(var(--uh-space-2) + ${level - 1} * var(--uh-space-3))` }}
                onClick={() => {
                  setCurrent(item.id);
                  document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
