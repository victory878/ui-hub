import * as React from "react";
import { cn, useControllableOpen, useControllableState } from "@ui-hub/core";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  Skeleton,
  Spinner,
} from "@ui-hub/ui";
import type { Tone } from "@ui-hub/ui";

/* ------------------------------------------------------------------ */
/* PageState                                                           */
/* ------------------------------------------------------------------ */
export type PageStateTone = "neutral" | "loading" | "empty" | "error" | "forbidden" | "success";

const PAGE_STATE_GLYPH: Record<Exclude<PageStateTone, "loading">, string> = {
  neutral: "·",
  empty: "∅",
  error: "!",
  forbidden: "⊘",
  success: "✓",
};

export interface PageStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: PageStateTone;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  code?: React.ReactNode;
}

export function PageState({
  tone = "empty",
  title,
  description,
  icon,
  action,
  code,
  className,
  ...rest
}: PageStateProps) {
  const loading = tone === "loading";
  const glyph = icon ?? (loading ? <Spinner size={20} /> : PAGE_STATE_GLYPH[tone]);
  return (
    <div
      className={cn("uh-page-state", className)}
      data-slot="page-state"
      data-tone={tone}
      role={tone === "error" ? "alert" : "status"}
      aria-busy={loading || undefined}
      {...rest}
    >
      <div className="uh-page-state__icon" data-slot="page-state-icon" aria-hidden="true">
        {glyph}
      </div>
      {title != null ? (
        <div className="uh-page-state__title" data-slot="page-state-title">
          {title}
        </div>
      ) : null}
      {description != null ? (
        <div className="uh-page-state__desc" data-slot="page-state-desc">
          {description}
        </div>
      ) : null}
      {code != null ? (
        <code className="uh-page-state__code" data-slot="page-state-code">
          {code}
        </code>
      ) : null}
      {action ? (
        <div className="uh-page-state__action" data-slot="page-state-action">
          {action}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ConfirmDialog                                                       */
/* ------------------------------------------------------------------ */
export type ConfirmTone = "neutral" | "brand" | "danger";

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  loading?: boolean;
  confirmDisabled?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  className?: string;
}

export function ConfirmDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  confirmLabel = "确认",
  cancelLabel = "取消",
  tone = "danger",
  loading = false,
  confirmDisabled,
  onConfirm,
  onCancel,
  className,
}: ConfirmDialogProps) {
  const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
  const [busy, setBusy] = React.useState(false);
  const pending = busy || loading;

  async function handleConfirm() {
    if (pending) return;
    try {
      const result = onConfirm?.();
      if (result && typeof (result as Promise<void>).then === "function") {
        setBusy(true);
        await result;
        setBusy(false);
        setOpen(false);
      } else {
        setOpen(false);
      }
    } catch {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next) => {
        if (!next && pending) return;
        if (!next) onCancel?.();
        setOpen(next);
      }}
    >
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className={cn("uh-confirm-dialog", className)} data-slot="confirm-dialog" data-tone={tone}>
        <DialogTitle className="uh-dialog-title" data-slot="confirm-dialog-title">
          {title}
        </DialogTitle>
        {description != null ? (
          <DialogDescription className="uh-dialog-desc" data-slot="confirm-dialog-description">
            {description}
          </DialogDescription>
        ) : null}
        {children ? (
          <div className="uh-confirm-dialog__body" data-slot="confirm-dialog-body">
            {children}
          </div>
        ) : null}
        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            tone="neutral"
            disabled={pending}
            onClick={() => {
              onCancel?.();
              setOpen(false);
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="solid"
            tone={tone === "danger" ? "danger" : tone === "brand" ? "brand" : "neutral"}
            loading={pending}
            disabled={confirmDisabled || pending}
            data-slot="confirm-dialog-confirm"
            onClick={handleConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Detail                                                              */
/* ------------------------------------------------------------------ */
export interface DetailField {
  label: React.ReactNode;
  value: React.ReactNode;
  mono?: boolean;
  /** span of the field inside the 2-col grid; "full" = 通栏 */
  span?: 1 | 2 | "full";
}

export interface DetailProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: React.ReactNode;
  fields?: DetailField[];
  aside?: React.ReactNode;
  loading?: boolean;
}

export function Detail({
  title,
  description,
  actions,
  back,
  fields,
  aside,
  loading = false,
  children,
  className,
  ...rest
}: DetailProps) {
  return (
    <div className={cn("uh-detail", className)} data-slot="detail" aria-busy={loading || undefined} {...rest}>
      <div className="uh-detail__header" data-slot="detail-header">
        <div className="uh-detail__heading">
          {back ? (
            <div className="uh-detail__back" data-slot="detail-back">
              {back}
            </div>
          ) : null}
          {loading && title == null ? (
            <Skeleton width={200} height={22} />
          ) : title != null ? (
            <h2 className="uh-detail__title" data-slot="detail-title">
              {title}
            </h2>
          ) : null}
          {loading && description == null ? (
            <Skeleton width="70%" height={14} />
          ) : description != null ? (
            <p className="uh-detail__desc" data-slot="detail-description">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="uh-detail__actions" data-slot="detail-actions">
            {actions}
          </div>
        ) : null}
      </div>

      <div className="uh-detail__body" data-split={aside ? "true" : undefined}>
        <div className="uh-detail__main" data-slot="detail-body">
          {loading && !fields ? (
            <div className="uh-detail__skeleton">
              <Skeleton height={14} />
              <Skeleton height={14} width="82%" />
              <Skeleton height={14} width="64%" />
            </div>
          ) : null}
          {fields && fields.length > 0 && !loading ? (
            <dl className="uh-detail__fields" data-slot="detail-meta">
              {fields.map((field, i) => (
                <div
                  key={i}
                  className="uh-detail__field"
                  data-mono={field.mono || undefined}
                  data-span={field.span === 2 ? "2" : field.span === "full" ? "full" : undefined}
                >
                  <dt>{field.label}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
        </div>
        {aside ? (
          <div className="uh-detail__aside" data-slot="detail-aside">
            {aside}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FormShell                                                           */
/* ------------------------------------------------------------------ */
export interface FormShellProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  submitLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  actions?: React.ReactNode;
  loading?: boolean;
  error?: React.ReactNode;
  success?: React.ReactNode;
  columns?: 1 | 2;
}

export function FormShell({
  title,
  description,
  submitLabel = "保存",
  cancelLabel = "取消",
  onCancel,
  actions,
  loading = false,
  error,
  success,
  columns = 1,
  children,
  className,
  onSubmit,
  ...rest
}: FormShellProps) {
  return (
    <form
      className={cn("uh-form-shell", className)}
      data-slot="form-shell"
      aria-busy={loading || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (loading) return;
        onSubmit?.(e);
      }}
      {...rest}
    >
      {title != null || description != null ? (
        <header className="uh-form-shell__header" data-slot="form-shell-header">
          {title != null ? <h2 className="uh-form-shell__title">{title}</h2> : null}
          {description != null ? <p className="uh-form-shell__desc">{description}</p> : null}
        </header>
      ) : null}

      {error ? (
        <Alert tone="danger" title="提交失败" data-slot="form-shell-error">
          {error}
        </Alert>
      ) : null}
      {success ? (
        <Alert tone="success" data-slot="form-shell-success">
          {success}
        </Alert>
      ) : null}

      <div className="uh-form-shell__grid" data-slot="form-shell-body" data-columns={columns}>
        {children}
      </div>

      <footer className="uh-form-shell__footer" data-slot="form-shell-footer">
        {actions ?? (
          <>
            {onCancel ? (
              <Button type="button" variant="ghost" tone="neutral" onClick={onCancel} disabled={loading}>
                {cancelLabel}
              </Button>
            ) : null}
            <Button type="submit" variant="solid" tone="brand" loading={loading}>
              {submitLabel}
            </Button>
          </>
        )}
      </footer>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Queue                                                               */
/* ------------------------------------------------------------------ */
export interface QueueProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  stats?: React.ReactNode;
  filters?: React.ReactNode;
  /** main list / table */
  table?: React.ReactNode;
  /** right-hand detail pane */
  detail?: React.ReactNode;
  footer?: React.ReactNode;
  /** show the empty state instead of the table */
  empty?: boolean;
  emptyState?: React.ReactNode;
  bulkBar?: React.ReactNode;
}

export function Queue({
  title,
  description,
  actions,
  stats,
  filters,
  table,
  detail,
  footer,
  empty = false,
  emptyState,
  bulkBar,
  className,
  ...rest
}: QueueProps) {
  return (
    <div className={cn("uh-queue", className)} data-slot="queue" {...rest}>
      {title != null || description != null || actions ? (
        <header className="uh-queue__header" data-slot="queue-header">
          <div className="uh-queue__heading">
            {title != null ? <h2 className="uh-queue__title">{title}</h2> : null}
            {description != null ? <p className="uh-queue__desc">{description}</p> : null}
          </div>
          {actions ? (
            <div className="uh-queue__actions" data-slot="queue-actions">
              {actions}
            </div>
          ) : null}
        </header>
      ) : null}

      {stats ? (
        <div className="uh-queue__stats" data-slot="queue-stats">
          {stats}
        </div>
      ) : null}

      {filters ? (
        <div className="uh-queue__filters" data-slot="queue-filters">
          {filters}
        </div>
      ) : null}

      <div className="uh-queue__body" data-split={detail ? "true" : undefined}>
        <div className="uh-queue__list" data-slot="queue-list">
          {empty ? (
            <div className="uh-queue__empty">
              {emptyState ?? <EmptyState title="暂无条目" description="当前筛选条件下没有可显示的记录。" />}
            </div>
          ) : (
            table
          )}
        </div>
        {detail ? (
          <div className="uh-queue__detail" data-slot="queue-detail">
            {detail}
          </div>
        ) : null}
      </div>

      {bulkBar ? <div className="uh-queue__bulk">{bulkBar}</div> : null}

      {footer ? (
        <footer className="uh-queue__footer" data-slot="queue-footer">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WorkbenchPanel                                                      */
/* ------------------------------------------------------------------ */
export interface WorkbenchPanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  tone?: Tone;
  collapsible?: boolean;
  defaultOpen?: boolean;
  dense?: boolean;
}

export function WorkbenchPanel({
  title,
  subtitle,
  toolbar,
  footer,
  tone = "neutral",
  collapsible = false,
  defaultOpen = true,
  dense = false,
  children,
  className,
  ...rest
}: WorkbenchPanelProps) {
  const [open, setOpen] = useControllableState<boolean>({
    defaultValue: defaultOpen,
  });
  const expanded = collapsible ? open : true;

  return (
    <section
      className={cn("uh-workbench-panel", className)}
      data-slot="workbench-panel"
      data-tone={tone}
      data-dense={dense || undefined}
      data-collapsible={collapsible || undefined}
      data-state={expanded ? "open" : "closed"}
      {...rest}
    >
      <header className="uh-workbench-panel__header" data-slot="workbench-panel-header">
        <div className="uh-workbench-panel__heading">
          {collapsible ? (
            <button
              type="button"
              className="uh-workbench-panel__toggle"
              aria-expanded={expanded}
              aria-label={expanded ? "折叠面板" : "展开面板"}
              onClick={() => setOpen(!open)}
            >
              {expanded ? "▾" : "▸"}
            </button>
          ) : null}
          <div className="uh-workbench-panel__titles">
            {title != null ? (
              <h3 className="uh-workbench-panel__title" data-slot="workbench-panel-title">
                {title}
              </h3>
            ) : null}
            {subtitle != null ? (
              <p className="uh-workbench-panel__subtitle" data-slot="workbench-panel-subtitle">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        {toolbar ? (
          <div className="uh-workbench-panel__toolbar" data-slot="workbench-panel-actions">
            {toolbar}
          </div>
        ) : null}
      </header>
      {expanded ? (
        <div className="uh-workbench-panel__body" data-slot="workbench-panel-body">
          {children}
        </div>
      ) : null}
      {footer && expanded ? (
        <footer className="uh-workbench-panel__footer" data-slot="workbench-panel-footer">
          {footer}
        </footer>
      ) : null}
    </section>
  );
}
