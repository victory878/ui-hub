import * as React from "react";
import { cn, withDataAttributes } from "@ui-hub/core";

export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "flush" | "sunken";
  as?: React.ElementType;
}

export function Surface({ variant = "default", as: Comp = "div", className, ...rest }: SurfaceProps) {
  return <Comp data-slot="surface" {...withDataAttributes({ variant })} className={cn("uh-surface", className)} {...rest} />;
}

export interface CardProps extends SurfaceProps {
  padding?: "sm" | "md" | "lg" | "none";
}

export function Card({ padding = "md", style, className, ...rest }: CardProps) {
  const pad = padding === "none" ? 0 : padding === "sm" ? "var(--uh-pad-card)" : padding === "lg" ? "var(--uh-pad-section)" : "var(--uh-pad-card)";
  return <Surface data-slot="card" className={cn("uh-card", className)} style={{ padding: pad, ...style }} {...rest} />;
}

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: string | number;
  as?: React.ElementType;
}

export function Stack({ gap = 3, as: Comp = "div", style, className, ...rest }: StackProps) {
  return <Comp data-slot="stack" className={cn("uh-stack", className)} style={{ gap: `var(--uh-space-${gap})`, ...style }} {...rest} />;
}

export function Row({ gap = 2, as: Comp = "div", style, className, ...rest }: StackProps) {
  return <Comp data-slot="row" className={cn("uh-row", className)} style={{ gap: `var(--uh-space-${gap})`, ...style }} {...rest} />;
}

export function Divider({ className, style, ...rest }: React.HTMLAttributes<HTMLHRElement>) {
  return <hr data-slot="divider" className={cn("uh-divider", className)} {...rest} />;
}
