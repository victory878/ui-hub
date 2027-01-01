import * as React from "react";
import { cn, withDataAttributes } from "@ui-hub/core";

export function Spinner({ size = 16, className, ...rest }: React.HTMLAttributes<HTMLSpanElement> & { size?: number }) {
  return <span data-slot="spinner" className={cn("uh-spinner", className)} style={{ width: size, height: size }} {...rest} />;
}

export function Skeleton({ width = "100%", height = 16, radius, className, style, ...rest }: React.HTMLAttributes<HTMLDivElement> & { width?: number | string; height?: number | string; radius?: string }) {
  return (
    <span
      data-slot="skeleton"
      className={cn("uh-skeleton", className)}
      style={{ width, height, borderRadius: radius, ...style }}
      {...rest}
    />
  );
}

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  title?: React.ReactNode;
}

export function Alert({ tone = "info", title, children, className, ...rest }: AlertProps) {
  return (
    <div role={tone === "danger" || tone === "warning" ? "alert" : "status"} data-slot="alert" {...withDataAttributes({ tone })} className={cn("uh-alert", className)} {...rest}>
      <div>
        {title ? <div className="uh-alert__title">{title}</div> : null}
        {children ? <div className="uh-alert__body">{children}</div> : null}
      </div>
    </div>
  );
}

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action, className, ...rest }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" className={cn("uh-empty", className)} {...rest}>
      {icon ? <div className="uh-empty__icon">{icon}</div> : null}
      <div className="uh-empty__title">{title}</div>
      {description ? <div className="uh-empty__desc">{description}</div> : null}
      {action ? <div style={{ marginTop: "var(--uh-space-2)" }}>{action}</div> : null}
    </div>
  );
}
