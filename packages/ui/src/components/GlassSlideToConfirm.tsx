import * as React from "react";
import { cn } from "@ui-hub/core";
import { useGlassMaterial } from "./glass-material";

export interface GlassSlideToConfirmProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onReset" | "onSelect"> {
  /** 默认提示文案 */
  label?: React.ReactNode;
  /** 确认后的文案 */
  confirmedLabel?: React.ReactNode;
  /** 异步确认中的文案 */
  loadingLabel?: React.ReactNode;
  /** 拖过阈值或键盘确认时触发；返回 Promise 时自动进入 loading 态 */
  onConfirm?: () => void | Promise<void>;
  onReset?: () => void;
  disabled?: boolean;
  /** 受控 loading（与内部 Promise 态取或） */
  loading?: boolean;
  /** 受控 confirmed（不传则内部维护） */
  confirmed?: boolean;
  /** 触发确认的拖拽阈值（0–1），默认 0.92 */
  threshold?: number;
  /** 确认后自动复位（ms） */
  resetAfterMs?: number;
  icon?: React.ReactNode;
  ariaLabel?: string;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/**
 * GlassSlideToConfirm —— 液态玻璃滑动确认。
 * - 指针拖拽（Pointer Events + setPointerCapture，触屏 / 鼠标 / 笔通用）；未达阈值松开回弹
 * - 键盘：ArrowRight/Up +5%、PageUp +20%、ArrowLeft/Down −5%、PageDown −20%、Home 归零、End 直接拉满、Enter/Space 确认
 * - 可访问性：thumb 是 role="slider" 的 button（aria-valuemin/max/now/valuetext）；
 *   状态用 aria-selected 式文案 + 色块 + 图标三重静态线索表达，不只靠动效；reduced-motion 下过渡时长归零
 * - 材质：.uh-glass（WebGL2 折射在预算内启用，否则 CSS 毛玻璃兜底，data-glass-mode 标出）
 */
export const GlassSlideToConfirm = React.forwardRef<HTMLDivElement, GlassSlideToConfirmProps>(
  function GlassSlideToConfirm(
    {
      label = "向右滑动确认",
      confirmedLabel = "已确认",
      loadingLabel = "处理中…",
      onConfirm,
      onReset,
      disabled = false,
      loading = false,
      confirmed,
      threshold = 0.92,
      resetAfterMs,
      icon,
      ariaLabel,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const thumbRef = React.useRef<HTMLButtonElement | null>(null);
    const glass = useGlassMaterial<HTMLDivElement>({ material: "glass", radius: 999 });
    const [progress, setProgressState] = React.useState(0);
    const progressRef = React.useRef(0);
    const [dragging, setDragging] = React.useState(false);
    const [busy, setBusy] = React.useState(false);
    const [innerConfirmed, setInnerConfirmed] = React.useState(false);
    const drag = React.useRef<{ startX: number; startPct: number; range: number } | null>(null);
    const resetTimer = React.useRef<number | undefined>(undefined);
    const baseId = React.useId();

    const isConfirmed = confirmed ?? innerConfirmed;
    const isLoading = loading || busy;
    const locked = disabled || isLoading;
    const safeThreshold = clamp01(threshold);

    const setProgress = React.useCallback((p: number) => {
      progressRef.current = p;
      setProgressState(p);
    }, []);

    React.useEffect(() => () => window.clearTimeout(resetTimer.current), []);

    const setRootRef = React.useMemo(
      () => (node: HTMLDivElement | null) => {
        rootRef.current = node;
        glass.ref(node);
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref, glass.ref]
    );

    const reset = React.useCallback(() => {
      window.clearTimeout(resetTimer.current);
      if (confirmed === undefined) setInnerConfirmed(false);
      setProgress(0);
      onReset?.();
    }, [confirmed, onReset, setProgress]);

    const confirm = React.useCallback(async () => {
      if (locked || isConfirmed) return;
      if (confirmed === undefined) setInnerConfirmed(true);
      setProgress(1);
      const result = onConfirm?.();
      if (result && typeof (result as Promise<void>).then === "function") {
        setBusy(true);
        try {
          await result;
        } catch {
          if (confirmed === undefined) setInnerConfirmed(false);
          setProgress(0);
        } finally {
          setBusy(false);
        }
      }
      if (resetAfterMs != null) {
        window.clearTimeout(resetTimer.current);
        resetTimer.current = window.setTimeout(reset, resetAfterMs);
      }
    }, [locked, isConfirmed, confirmed, onConfirm, resetAfterMs, reset, setProgress]);

    const range = () => {
      const rootW = rootRef.current?.clientWidth ?? 0;
      const thumbW = thumbRef.current?.offsetWidth ?? 0;
      return Math.max(1, rootW - thumbW);
    };

    const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (locked) return;
      if (isConfirmed) {
        reset();
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { startX: e.clientX, startPct: progressRef.current, range: range() };
      setDragging(true);
    };

    const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const d = drag.current;
      if (!d) return;
      const next = clamp01(d.startPct + (e.clientX - d.startX) / d.range);
      setProgress(next);
    };

    const endDrag = (e: React.PointerEvent<HTMLButtonElement>, commit: boolean) => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
      if (commit && progressRef.current >= safeThreshold) {
        void confirm();
      } else if (!isConfirmed) {
        setProgress(0);
      }
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (locked) return;
      const p = progressRef.current;
      const step = (v: number) => {
        e.preventDefault();
        setProgress(clamp01(v));
      };
      switch (e.key) {
        case "ArrowRight":
        case "ArrowUp":
          step(p + 0.05);
          break;
        case "PageUp":
          step(p + 0.2);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          step(p - 0.05);
          break;
        case "PageDown":
          step(p - 0.2);
          break;
        case "Home":
          step(0);
          break;
        case "End":
          e.preventDefault();
          setProgress(1);
          void confirm();
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          if (isConfirmed) reset();
          else void confirm();
          break;
        default:
          break;
      }
    };

    const state = isConfirmed ? "confirmed" : isLoading ? "loading" : dragging ? "dragging" : "idle";
    const percent = Math.round(progress * 100);
    const text = isConfirmed ? confirmedLabel : isLoading ? loadingLabel : label;

    return (
      <div
        {...rest}
        ref={setRootRef}
        className={cn("uh-glass-slide", glass.className, className)}
        data-slot="glass-slide-to-confirm"
        data-state={state}
        data-disabled={disabled || undefined}
        {...glass.attrs}
        style={{ ["--uh-slide-progress" as string]: progress, ...style }}
      >
        <span className="uh-glass-slide__fill" aria-hidden="true" />
        <span className="uh-glass-slide__label" data-slot="glass-slide-label" id={`${baseId}-label`}>
          {text}
        </span>
        <button
          ref={thumbRef}
          type="button"
          role="slider"
          className="uh-glass-slide__thumb"
          data-slot="glass-slide-thumb"
          aria-label={ariaLabel ?? (typeof label === "string" ? label : "滑动确认")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}%`}
          aria-describedby={`${baseId}-label`}
          aria-busy={isLoading || undefined}
          disabled={locked}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endDrag(e, true)}
          onPointerCancel={(e) => endDrag(e, false)}
          onKeyDown={onKeyDown}
        >
          <span aria-hidden="true">{isConfirmed ? "✓" : icon ?? "→"}</span>
        </button>
      </div>
    );
  }
);
