import * as React from "react";
import { cn } from "@ui-hub/core";

export type AvatarSize = "xs" | "sm" | "md" | "lg";
export type AvatarStatus = "online" | "offline" | "away" | "busy";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  tone?: "neutral" | "brand" | "info";
  status?: AvatarStatus;
  fallback?: React.ReactNode;
}

function initialsOf(name?: string) {
  if (!name) return "";
  const t = name.trim();
  if (!t) return "";
  if (/[\u3400-\u9fff]/.test(t)) return t.slice(0, 1);
  const parts = t.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, name, size = "md", tone = "neutral", status, fallback, className, ...rest },
  ref
) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    setFailed(false);
  }, [src]);
  const showImage = Boolean(src) && !failed;
  return (
    <span
      ref={ref}
      className={cn("uh-avatar", className)}
      data-slot="avatar"
      data-size={size}
      data-tone={tone}
      {...rest}
    >
      {showImage ? (
        <img
          className="uh-avatar__image"
          data-slot="avatar-image"
          src={src}
          alt={alt ?? name ?? ""}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="uh-avatar__fallback" data-slot="avatar-fallback" aria-label={alt ?? name}>
          {fallback ?? initialsOf(name)}
        </span>
      )}
      {status ? (
        <span className="uh-avatar__status" data-slot="avatar-status" data-status={status} aria-label={status} />
      ) : null}
    </span>
  );
});

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: AvatarSize;
}

export function AvatarGroup({ max = 4, size, className, children, ...rest }: AvatarGroupProps) {
  const items = React.Children.toArray(children);
  const shown = items.slice(0, max);
  const restCount = items.length - shown.length;
  return (
    <div className={cn("uh-avatar-group", className)} data-slot="avatar-group" {...rest}>
      {shown.map((child, i) => (
        <span key={i} className="uh-avatar-group__item">
          {React.isValidElement(child) && size
            ? React.cloneElement(child as React.ReactElement<{ size?: AvatarSize }>, {
                size: (child.props as { size?: AvatarSize }).size ?? size,
              })
            : child}
        </span>
      ))}
      {restCount > 0 ? (
        <span className="uh-avatar-group__more" data-slot="avatar-group-more">
          +{restCount}
        </span>
      ) : null}
    </div>
  );
}
