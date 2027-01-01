import * as React from "react";
import { cn, withDataAttributes } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "flush" | "sunken";
  as?: React.ElementType;
}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(function Surface(
  { variant = "default", as: Comp = "div", className, ...rest },
  ref
) {
  return <Comp ref={ref} data-slot="surface" {...withDataAttributes({ variant })} className={cn("uh-surface", className)} {...rest} />;
});

export interface CardProps extends SurfaceProps {
  padding?: "sm" | "md" | "lg" | "none";
  /** 材质：solid（默认）| glass（液态玻璃，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { padding = "md", material = "solid", style, className, ...rest },
  ref
) {
  const pad = padding === "none" ? 0 : padding === "sm" ? "var(--uh-pad-card)" : padding === "lg" ? "var(--uh-pad-section)" : "var(--uh-pad-card)";
  const glass = useGlassMaterial<HTMLDivElement>({ material, radius: 16 });
  return (
    <Surface
      {...rest}
      ref={composeRefs<HTMLDivElement>(ref, glass.ref)}
      data-slot="card"
      className={cn("uh-card", glass.className, className)}
      style={{ padding: pad, ...style }}
      {...glass.attrs}
    />
  );
});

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
