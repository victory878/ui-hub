import * as React from "react";
import { cn } from "@ui-hub/core";
import { composeRefs, useGlassMaterial } from "./glass-material";

export interface GlassActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "size" | "label"> {
  /** 无障碍名称；未扩展（图标态）时作为 aria-label，扩展时作为可见文字 */
  label: React.ReactNode;
  icon?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  tone?: "neutral" | "brand" | "danger";
  /** true = 图标 + 文字胶囊；false = 圆形玻璃按钮 */
  extended?: boolean;
  loading?: boolean;
}

/**
 * GlassActionButton —— 液态玻璃动作按钮（圆形图标 / 扩展胶囊）。
 * - 材质：.uh-glass（WebGL2 折射在预算内启用，否则 CSS 毛玻璃兜底）
 * - loading 时图标位换成 Spinner 且 aria-busy；禁用态 opacity + not-allowed
 * - 扩展态文字与图标同时呈现，未扩展态用 aria-label 保底；focus-visible 独立焦点环
 */
export const GlassActionButton = React.forwardRef<HTMLButtonElement, GlassActionButtonProps>(
  function GlassActionButton(
    {
      label,
      icon,
      size = "md",
      tone = "neutral",
      extended = false,
      loading = false,
      disabled,
      className,
      type = "button",
      ...rest
    },
    ref
  ) {
    const glass = useGlassMaterial<HTMLButtonElement>({ material: "glass", radius: 999 });
    const iconOnlyName = typeof label === "string" ? label : undefined;
    return (
      <button
        {...rest}
        ref={composeRefs<HTMLButtonElement>(ref, glass.ref)}
        type={type}
        className={cn("uh-glass-action", glass.className, className)}
        data-slot="glass-action-button"
        data-size={size}
        data-tone={tone}
        data-extended={extended || undefined}
        data-state={loading ? "loading" : disabled ? "disabled" : "idle"}
        {...glass.attrs}
        aria-label={extended ? rest["aria-label"] : rest["aria-label"] ?? iconOnlyName}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
      >
        <span className="uh-glass-action__icon" aria-hidden={extended ? undefined : true}>
          {loading ? <span className="uh-spinner" style={{ width: 16, height: 16 }} aria-hidden="true" /> : icon}
        </span>
        {extended ? <span className="uh-glass-action__label">{label}</span> : null}
      </button>
    );
  }
);
