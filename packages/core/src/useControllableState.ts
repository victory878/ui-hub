import * as React from "react";

/**
 * Controlled / uncontrolled state helper.
 * If `value` is provided the component is controlled and internal state is ignored.
 */
export function useControllableState<T>(opts: {
  value?: T;
  defaultValue?: T | (() => T);
  onChange?: (next: T) => void;
}) {
  const { value, defaultValue, onChange } = opts;
  const [inner, setInner] = React.useState<T>(() =>
    typeof defaultValue === "function" ? (defaultValue as () => T)() : (defaultValue as T)
  );
  const isControlled = value !== undefined;
  const current = isControlled ? (value as T) : inner;

  const set = React.useCallback(
    (next: T) => {
      if (!isControlled) setInner(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  return [current, set] as const;
}

/** boolean style controlled state: `open`/`defaultOpen`/`onOpenChange` */
export function useControllableOpen(opts: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return useControllableState<boolean>({
    value: opts.open,
    defaultValue: opts.defaultOpen ?? false,
    onChange: opts.onOpenChange,
  });
}
