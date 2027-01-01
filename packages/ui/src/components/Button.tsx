import * as React from "react";
import { cn, Slot, withDataAttributes } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
export type ButtonTone = "neutral" | "brand" | "danger";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: ButtonTone;
  loading?: boolean;
  asChild?: boolean;
  /** 材质：solid（默认）| glass（液态玻璃，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "solid",
    size = "md",
    tone = "neutral",
    loading = false,
    asChild = false,
    material = "solid",
    className,
    children,
    disabled,
    ...rest
  },
  ref
) {
  const glass = useGlassMaterial<HTMLElement>({
    material,
    radius: size === "sm" ? 6 : size === "lg" ? 10 : size === "icon" ? 999 : 8,
  });
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  return (
    <Comp
      ref={composeRefs<HTMLElement>(ref as React.Ref<HTMLElement> | undefined, glass.ref)}
      className={cn("uh-btn", glass.className, className)}
      {...withDataAttributes({ slot: "button", variant, size, tone, state: loading ? "loading" : undefined })}
      {...glass.attrs}
      aria-busy={loading || undefined}
      disabled={disabled}
      {...rest}
    >
      {loading ? <span className="uh-spinner" aria-hidden="true" style={{ width: 14, height: 14 }} /> : null}
      {children}
    </Comp>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "size" | "children"> {
  /** required for a11y */
  label: string;
  children: React.ReactNode;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = "ghost", tone = "neutral", ...rest },
  ref
) {
  return (
    <Button ref={ref} variant={variant} tone={tone} size="icon" aria-label={label} title={label} {...rest} data-slot="icon-button" />
  );
});
