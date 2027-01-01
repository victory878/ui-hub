import * as React from "react";

type AnyProps = Record<string, unknown>;

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T) => {
    for (const r of refs) {
      if (!r) continue;
      if (typeof r === "function") r(node);
      else (r as React.MutableRefObject<T | null>).current = node;
    }
  };
}

function mergeProps(childProps: AnyProps, slotProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...childProps, ...slotProps };
  const slotClass = slotProps.className;
  if (slotClass) {
    merged.className = childProps.className ? `${childProps.className} ${slotClass}` : slotClass;
  }
  // event handlers: call child handler first, then slot handler
  for (const key of Object.keys(slotProps)) {
    if (/^on[A-Z]/.test(key) && typeof (childProps as AnyProps)[key] === "function") {
      const child = childProps[key] as (...a: unknown[]) => void;
      const slot = slotProps[key] as (...a: unknown[]) => void;
      merged[key] = (...args: unknown[]) => {
        child(...args);
        slot(...args);
      };
    }
  }
  if (slotProps.style || childProps.style) {
    merged.style = { ...(childProps.style as React.CSSProperties), ...(slotProps.style as React.CSSProperties) };
  }
  merged.ref = mergeRefs(
    (childProps as { ref?: React.Ref<unknown> }).ref as React.Ref<unknown>,
    (slotProps as { ref?: React.Ref<unknown> }).ref
  );
  return merged;
}

export interface SlotProps {
  children?: React.ReactNode;
  [key: string]: unknown;
}

/**
 * Renders its single child element, merging slot props onto it (asChild pattern).
 * If no child element is given, renders nothing.
 */
export const Slot = React.forwardRef<HTMLElement, SlotProps>(function Slot(props, ref) {
  const { children, ...rest } = props;
  if (!React.isValidElement(children)) return null;
  const child = children as React.ReactElement<AnyProps>;
  const childRef = (child.props as AnyProps).ref as React.Ref<unknown> | undefined;
  const merged = mergeProps(child.props as AnyProps, { ...rest, ref: mergeRefs(ref, childRef) });
  return React.cloneElement(child as React.ReactElement<AnyProps>, merged);
});

export function withDataAttributes(attrs: Record<string, string | number | boolean | undefined>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    const name = `data-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}`;
    out[name] = v === true ? "" : String(v);
  }
  return out;
}
