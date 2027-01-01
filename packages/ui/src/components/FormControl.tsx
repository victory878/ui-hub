import * as React from "react";
import { cn, useControllableState } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export type ControlSize = "sm" | "md";
export type ProgressTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

/* ------------------------------------------------------------------ */
/* Checkbox                                                            */
/* ------------------------------------------------------------------ */
export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: ControlSize;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 材质：solid（默认）| glass（玻璃勾选框，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, size = "md", indeterminate = false, onCheckedChange, onChange, material = "solid", className, disabled, id, ...rest },
  ref
) {
  const innerRef = React.useRef<HTMLInputElement | null>(null);
  const glass = useGlassMaterial<HTMLSpanElement>({ material, radius: 8 });
  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
    },
    [ref]
  );

  React.useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const inputId = id ?? React.useId();
  return (
    <label
      className={cn("uh-checkbox", className)}
      data-slot="checkbox"
      data-size={size}
      data-disabled={disabled || undefined}
      data-indeterminate={indeterminate || undefined}
      data-material={material !== "solid" ? material : undefined}
      htmlFor={inputId}
    >
      <input
        ref={setRef}
        id={inputId}
        type="checkbox"
        className="uh-checkbox__input"
        data-slot="checkbox-input"
        disabled={disabled}
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...rest}
      />
      <span
        ref={glass.ref}
        className={cn("uh-checkbox__indicator", glass.className)}
        data-slot="checkbox-indicator"
        aria-hidden="true"
        {...glass.attrs}
      >
        {indeterminate ? (
          <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 6h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
        ) : (
          <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2.5 6.2 5 8.6l4.5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
        )}
      </span>
      {label || description ? (
        <span className="uh-checkbox__text" data-slot="checkbox-label">
          {label ? <span className="uh-checkbox__label">{label}</span> : null}
          {description ? <span className="uh-checkbox__desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  );
});

/* ------------------------------------------------------------------ */
/* Switch                                                              */
/* ------------------------------------------------------------------ */
export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: ControlSize;
  label?: React.ReactNode;
  /** 材质：solid（默认）| glass（玻璃轨道，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { checked, defaultChecked, onCheckedChange, size = "md", label, material = "solid", className, disabled, id, ...rest },
  ref
) {
  const [on, setOn] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked ?? false,
    onChange: onCheckedChange,
  });
  const inputId = id ?? React.useId();
  const glass = useGlassMaterial<HTMLSpanElement>({ material, radius: 999 });
  return (
    <label
      className={cn("uh-switch", className)}
      data-slot="switch"
      data-size={size}
      data-state={on ? "checked" : "unchecked"}
      data-disabled={disabled || undefined}
      data-material={material !== "solid" ? material : undefined}
      htmlFor={inputId}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        role="switch"
        className="uh-switch__input"
        data-slot="switch-input"
        checked={on}
        disabled={disabled}
        onChange={(e) => setOn(e.target.checked)}
        {...rest}
      />
      <span
        ref={glass.ref}
        className={cn("uh-switch__track", glass.className)}
        data-slot="switch-thumb"
        aria-hidden="true"
        {...glass.attrs}
      >
        <span className="uh-switch__thumb" />
      </span>
      {label ? <span className="uh-switch__label">{label}</span> : null}
    </label>
  );
});

/* ------------------------------------------------------------------ */
/* Radio / RadioGroup                                                  */
/* ------------------------------------------------------------------ */
interface RadioContextValue {
  name: string;
  value?: string;
  setValue: (v: string) => void;
  disabled?: boolean;
  size: ControlSize;
}
const RadioContext = React.createContext<RadioContextValue | null>(null);

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  orientation?: "vertical" | "horizontal";
  size?: ControlSize;
  disabled?: boolean;
  label?: string;
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  name,
  orientation = "vertical",
  size = "md",
  disabled,
  label,
  className,
  children,
  ...rest
}: RadioGroupProps) {
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const autoName = React.useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("uh-radio-group", className)}
      data-slot="radio-group"
      data-orientation={orientation}
      {...rest}
    >
      <RadioContext.Provider value={{ name: name ?? autoName, value: current, setValue: setCurrent, disabled, size }}>
        {children}
      </RadioContext.Provider>
    </div>
  );
}

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: ControlSize;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, description, size, className, disabled, id, onChange, ...rest },
  ref
) {
  const ctx = React.useContext(RadioContext);
  const inputId = id ?? React.useId();
  const sz = size ?? ctx?.size ?? "md";
  const isDisabled = disabled ?? ctx?.disabled ?? false;
  const checked = ctx ? ctx.value === value : rest.checked;
  return (
    <label
      className={cn("uh-radio", className)}
      data-slot="radio"
      data-size={sz}
      data-disabled={isDisabled || undefined}
      data-state={checked ? "checked" : "unchecked"}
      htmlFor={inputId}
    >
      <input
        ref={ref}
        id={inputId}
        type="radio"
        name={ctx?.name}
        value={value}
        className="uh-radio__input"
        data-slot="radio-input"
        checked={checked}
        disabled={isDisabled}
        onChange={(e) => {
          if (ctx) ctx.setValue(value);
          onChange?.(e);
        }}
        {...rest}
      />
      <span className="uh-radio__indicator" data-slot="radio-indicator" aria-hidden="true" />
      {label || description ? (
        <span className="uh-radio__text" data-slot="radio-label">
          {label ? <span className="uh-radio__label">{label}</span> : null}
          {description ? <span className="uh-radio__desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  );
});

/* ------------------------------------------------------------------ */
/* Segmented                                                           */
/* ------------------------------------------------------------------ */
export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: ControlSize;
  fullWidth?: boolean;
  label?: string;
}

export function Segmented({
  options,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  fullWidth = false,
  label,
  className,
  style,
  ...rest
}: SegmentedProps) {
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? options[0]?.value,
    onChange: onValueChange,
  });
  const index = Math.max(0, options.findIndex((o) => o.value === current));
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("uh-segmented", className)}
      data-slot="segmented"
      data-size={size}
      data-fullwidth={fullWidth || undefined}
      data-state={current ?? "none"}
      style={{ ["--uh-seg-count" as string]: options.length, ["--uh-seg-index" as string]: index, ...style }}
      {...rest}
    >
      <span className="uh-segmented__indicator" data-slot="segmented-indicator" aria-hidden="true" />
      {options.map((o) => {
        const active = o.value === current;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={o.disabled}
            className="uh-segmented__item"
            data-slot="segmented-item"
            data-state={active ? "checked" : "unchecked"}
            onClick={() => setCurrent(o.value)}
          >
            {o.icon ? <span aria-hidden="true" className="uh-segmented__icon">{o.icon}</span> : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Slider                                                              */
/* ------------------------------------------------------------------ */
export interface SliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  size?: ControlSize;
  /** 材质：solid（默认）| glass（玻璃轨道，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    showValue = false,
    size = "md",
    material = "solid",
    className,
    style,
    disabled,
    ...rest
  },
  ref
) {
  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
  });
  const safe = Math.min(max, Math.max(min, current));
  const pct = max === min ? 0 : ((safe - min) / (max - min)) * 100;
  const glass = useGlassMaterial<HTMLSpanElement>({ material, radius: 999 });
  return (
    <span
      className={cn("uh-slider", className)}
      data-slot="slider"
      data-size={size}
      data-disabled={disabled || undefined}
      data-material={material !== "solid" ? material : undefined}
    >
      <span className="uh-slider__field">
        {material === "glass" ? (
          <span
            ref={composeRefs<HTMLSpanElement>(glass.ref)}
            className={cn("uh-slider__glass", glass.className)}
            data-slot="slider-glass"
            aria-hidden="true"
            {...glass.attrs}
          />
        ) : null}
        <input
          ref={ref}
          type="range"
          className="uh-slider__input"
          data-slot="slider-input"
          min={min}
          max={max}
          step={step}
          value={safe}
          disabled={disabled}
          style={{ ["--uh-slider-pct" as string]: `${pct}%`, ...style }}
          onChange={(e) => setCurrent(Number(e.target.value))}
          {...rest}
        />
      </span>
      {showValue ? <output className="uh-slider__value" data-slot="slider-value">{safe}</output> : null}
    </span>
  );
});

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  tone?: ProgressTone;
  size?: ControlSize;
  indeterminate?: boolean;
  showValue?: boolean;
  label?: React.ReactNode;
}

export function Progress({
  value = 0,
  max = 100,
  tone = "brand",
  size = "md",
  indeterminate = false,
  showValue = false,
  label,
  className,
  ...rest
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, max === 0 ? 0 : (value / max) * 100));
  return (
    <div
      className={cn("uh-progress", className)}
      data-slot="progress"
      data-tone={tone}
      data-size={size}
      data-state={indeterminate ? "indeterminate" : "determinate"}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : Math.round(value)}
      aria-label={typeof label === "string" ? label : undefined}
      {...rest}
    >
      {label || showValue ? (
        <div className="uh-progress__meta">
          {label ? <span data-slot="progress-label">{label}</span> : null}
          {showValue ? <span className="uh-progress__value">{indeterminate ? "…" : `${Math.round(pct)}%`}</span> : null}
        </div>
      ) : null}
      <div className="uh-progress__track">
        <span
          className="uh-progress__indicator"
          data-slot="progress-indicator"
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
