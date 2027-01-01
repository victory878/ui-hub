import * as React from "react";
import { cn, withDataAttributes } from "@ui-hub/core";

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return <span data-slot="badge" {...withDataAttributes({ tone })} className={cn("uh-badge", className)} {...rest} />;
}

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
  removeLabel?: string;
}

export function Tag({ className, children, onRemove, removeLabel = "移除", ...rest }: TagProps) {
  return (
    <span data-slot="tag" className={cn("uh-tag", className)} {...rest}>
      {children}
      {onRemove ? (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer", padding: 0, lineHeight: 1 }}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function StatusBadge({ tone = "neutral", className, ...rest }: StatusBadgeProps) {
  return <span data-slot="status-badge" {...withDataAttributes({ tone })} className={cn("uh-status", className)} {...rest} />;
}
