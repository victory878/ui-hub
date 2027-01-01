import * as React from "react";
import { cn } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** 材质：solid（默认）| glass（液态玻璃；void 元素只走 CSS 毛玻璃，不承载折射 canvas） */
  material?: GlassMaterialProp;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, material = "solid", ...rest }, ref) {
    const glass = useGlassMaterial<HTMLInputElement>({ material, surface: false });
    return (
      <input
        ref={composeRefs<HTMLInputElement>(ref, glass.ref)}
        data-slot="input"
        className={cn("uh-input", glass.className, className)}
        {...glass.attrs}
        {...rest}
      />
    );
  }
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...rest }, ref) {
    return <textarea ref={ref} data-slot="textarea" className={cn("uh-textarea", className)} {...rest} />;
  }
);

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: Array<{ value: string; label: string; disabled?: boolean }>;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, children, ...rest },
  ref
) {
  return (
    <select ref={ref} data-slot="select" className={cn("uh-select", className)} {...rest}>
      {options?.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
      {children}
    </select>
  );
});

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

/** form row: label + control + hint/error */
export function Field({ label, htmlFor, hint, error, required, children }: FieldProps) {
  return (
    <div data-slot="field" style={{ display: "flex", flexDirection: "column", gap: "var(--uh-space-1-5, 6px)" }}>
      <label htmlFor={htmlFor} style={{ fontSize: "var(--uh-text-sm)", fontWeight: "var(--uh-weight-medium)", color: "var(--uh-fg)" }}>
        {label}
        {required ? <span style={{ color: "var(--uh-danger)", marginLeft: 2 }}>*</span> : null}
      </label>
      {children}
      {error ? (
        <span style={{ fontSize: "var(--uh-text-xs)", color: "var(--uh-danger-fg)" }}>{error}</span>
      ) : hint ? (
        <span style={{ fontSize: "var(--uh-text-xs)", color: "var(--uh-fg-subtle)" }}>{hint}</span>
      ) : null}
    </div>
  );
}
