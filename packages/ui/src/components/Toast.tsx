import * as React from "react";
import { cn } from "@ui-hub/core";
import { useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";
export type ToastPosition = "bottom-right" | "top-right" | "top-center" | "bottom-center";

export interface ToastInput {
  id?: string;
  message: React.ReactNode;
  description?: React.ReactNode;
  tone?: ToastTone;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  /** ms; 0 keeps the toast until dismissed */
  duration?: number;
  dismissible?: boolean;
  /** 材质：默认继承 ToastProvider；"glass" 为液态玻璃浮条（自动降级 CSS） */
  material?: GlassMaterialProp;
}

export interface ToastItem {
  id: string;
  message: React.ReactNode;
  description?: React.ReactNode;
  tone: ToastTone;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  duration: number;
  dismissible: boolean;
  closing?: boolean;
  material?: GlassMaterialProp;
}

interface ToastContextValue {
  toasts: ToastItem[];
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  material: GlassMaterialProp;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Viewport (rendered by ToastProvider, or mounted manually)            */
/* ------------------------------------------------------------------ */
export interface ToasterProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: ToastPosition;
  closeLabel?: string;
}

interface ToastRowProps {
  t: ToastItem;
  material: GlassMaterialProp;
  closeLabel: string;
  onDismiss: (id: string) => void;
}

function ToastRow({ t, material, closeLabel, onDismiss }: ToastRowProps) {
  const glass = useGlassMaterial<HTMLDivElement>({ material, radius: 14 });
  return (
    <div
      className={cn("uh-toast", glass.className)}
      data-slot="toast"
      data-tone={t.tone}
      data-state={t.closing ? "closed" : "open"}
      data-material={material !== "solid" ? material : undefined}
      role="status"
      {...glass.attrs}
    >
      {t.icon ? (
        <span className="uh-toast__icon" data-slot="toast-icon" aria-hidden="true">
          {t.icon}
        </span>
      ) : (
        <span className="uh-toast__dot" aria-hidden="true" />
      )}
      <div className="uh-toast__text">
        <div className="uh-toast__message" data-slot="toast-message">
          {t.message}
        </div>
        {t.description ? <div className="uh-toast__desc">{t.description}</div> : null}
      </div>
      {t.action ? (
        <button
          type="button"
          className="uh-btn"
          data-variant="link"
          data-size="sm"
          data-slot="toast-action"
          onClick={() => {
            t.action?.onClick();
            onDismiss(t.id);
          }}
        >
          {t.action.label}
        </button>
      ) : null}
      {t.dismissible ? (
        <button
          type="button"
          className="uh-btn uh-toast__close"
          data-variant="ghost"
          data-size="icon"
          data-slot="toast-close"
          aria-label={closeLabel}
          onClick={() => onDismiss(t.id)}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}

export const Toaster = React.forwardRef<HTMLDivElement, ToasterProps>(function Toaster(
  { position = "bottom-right", closeLabel = "关闭通知", className, ...rest },
  ref
) {
  const { toasts, dismiss, material: ctxMaterial } = useToast();
  return (
    <div
      ref={ref}
      className={cn("uh-toaster", className)}
      data-slot="toaster"
      data-position={position}
      aria-live="polite"
      aria-atomic="false"
      {...rest}
    >
      {toasts.map((t) => (
        <ToastRow key={t.id} t={t} material={t.material ?? ctxMaterial} closeLabel={closeLabel} onDismiss={dismiss} />
      ))}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */
export interface ToastProviderProps {
  children?: React.ReactNode;
  position?: ToastPosition;
  /** max visible toasts, oldest dropped first */
  limit?: number;
  /** default duration in ms for toasts without their own */
  duration?: number;
  className?: string;
  /** 默认材质：solid（默认）| glass（液态玻璃浮条） */
  material?: GlassMaterialProp;
}

export function ToastProvider({
  children,
  position = "bottom-right",
  limit = 4,
  duration = 4000,
  className,
  material = "solid",
}: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const counter = React.useRef(0);
  const timers = React.useRef(new Map<string, number>());

  const clearTimer = React.useCallback((id: string) => {
    const tm = timers.current.get(id);
    if (tm !== undefined) {
      window.clearTimeout(tm);
      timers.current.delete(id);
    }
  }, []);

  const remove = React.useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    [clearTimer]
  );

  const dismiss = React.useCallback(
    (id: string) => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
      clearTimer(id);
      timers.current.set(
        id,
        window.setTimeout(() => remove(id), 200)
      );
    },
    [clearTimer, remove]
  );

  const toast = React.useCallback(
    (input: ToastInput) => {
      const id = input.id ?? `uh-toast-${++counter.current}`;
      const item: ToastItem = {
        id,
        message: input.message,
        description: input.description,
        tone: input.tone ?? "neutral",
        icon: input.icon,
        action: input.action,
        duration: input.duration ?? duration,
        dismissible: input.dismissible ?? true,
        material: input.material,
      };
      clearTimer(id);
      setToasts((prev) => [...prev.filter((t) => t.id !== id), item].slice(-limit));
      if (item.duration > 0) {
        timers.current.set(
          id,
          window.setTimeout(() => dismiss(id), item.duration)
        );
      }
      return id;
    },
    [clearTimer, dismiss, duration, limit]
  );

  React.useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((tm) => window.clearTimeout(tm));
      map.clear();
    };
  }, []);

  const value = React.useMemo(() => ({ toasts, toast, dismiss, material }), [toasts, toast, dismiss, material]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster position={position} className={className} />
    </ToastContext.Provider>
  );
}
