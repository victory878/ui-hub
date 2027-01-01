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
  /** 材质：solid（默认）| glass（液态玻璃；原生 select 只走 CSS 毛玻璃，不承载折射 canvas） */
  material?: GlassMaterialProp;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, children, material = "solid", ...rest },
  ref
) {
  const glass = useGlassMaterial<HTMLSelectElement>({ material, surface: false });
  return (
    <select
      ref={composeRefs<HTMLSelectElement>(ref, glass.ref)}
      data-slot="select"
      className={cn("uh-select", glass.className, className)}
      {...glass.attrs}
      {...rest}
    >
      {options?.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
      {children}
    </select>
  );
});

/* ------------------------------------------------------------------ */
/* Search（Search 走 Input 体系承载：Input type=search + 前置图标 + 清空）    */
/* ------------------------------------------------------------------ */
export interface SearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** 材质：solid（默认）| glass（透传给 Input，CSS 毛玻璃） */
  material?: GlassMaterialProp;
  /** 回车或清空时触发 */
  onSearch?: (value: string) => void;
  /** 清空按钮的可访问名称 */
  clearLabel?: string;
}

export const Search = React.forwardRef<HTMLInputElement, SearchProps>(function Search(
  { material = "solid", className, value, defaultValue, onChange, onSearch, clearLabel = "清空", onKeyDown, ...rest },
  ref
) {
  const innerRef = React.useRef<HTMLInputElement | null>(null);
  const [hasValue, setHasValue] = React.useState<boolean>(() =>
    value !== undefined ? String(value).length > 0 : defaultValue !== undefined ? String(defaultValue).length > 0 : false
  );
  React.useEffect(() => {
    if (value !== undefined) setHasValue(String(value).length > 0);
  }, [value]);

  const clear = () => {
    const el = innerRef.current;
    if (!el) return;
    el.value = "";
    setHasValue(false);
    onChange?.({ target: el, currentTarget: el } as React.ChangeEvent<HTMLInputElement>);
    onSearch?.("");
    el.focus();
  };

  return (
    <span
      className={cn("uh-search", className)}
      data-slot="search"
      data-material={material !== "solid" ? material : undefined}
      data-has-value={hasValue || undefined}
    >
      <span className="uh-search__icon" data-slot="search-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3 3" />
        </svg>
      </span>
      <Input
        ref={composeRefs<HTMLInputElement>(ref, innerRef)}
        type="search"
        material={material}
        data-slot="search-input"
        className="uh-search__input"
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => {
          setHasValue(e.target.value.length > 0);
          onChange?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter") onSearch?.(e.currentTarget.value);
        }}
        {...rest}
      />
      {hasValue ? (
        <button
          type="button"
          className="uh-search__clear"
          data-slot="search-clear"
          aria-label={clearLabel}
          onClick={clear}
        >
          ×
        </button>
      ) : null}
    </span>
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
