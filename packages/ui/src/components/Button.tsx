import * as React from "react";
import { cn, Slot, withDataAttributes } from "@ui-hub/core";

export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
export type ButtonTone = "neutral" | "brand" | "danger";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: ButtonTone;
  loading?: boolean;
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "solid", size = "md", tone = "neutral", loading = false, asChild = false, className, children, disabled, ...rest },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  return (
    <Comp
      ref={ref}
      className={cn("uh-btn", className)}
      {...withDataAttributes({ slot: "button", variant, size, tone, state: loading ? "loading" : undefined })}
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
