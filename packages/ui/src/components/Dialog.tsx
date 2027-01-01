import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@ui-hub/core";
import { composeRefs, useGlassMaterial, type GlassMaterialProp } from "./glass-material";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /** 材质：solid（默认）| glass（液态玻璃，自动降级 CSS） */
  material?: GlassMaterialProp;
}

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(function DialogContent({ className, children, material = "solid", ...rest }, ref) {
  const glass = useGlassMaterial<HTMLDivElement>({ material, radius: 16 });
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="uh-dialog-overlay" data-slot="dialog-overlay" />
      <DialogPrimitive.Content
        ref={composeRefs<HTMLDivElement>(ref as React.Ref<HTMLDivElement> | undefined, glass.ref)}
        className={cn("uh-dialog-content", glass.className, className)}
        data-slot="dialog-content"
        {...glass.attrs}
        {...rest}
      >
        {children}
        <DialogPrimitive.Close
          className="uh-btn uh-dialog-close"
          data-slot="dialog-close"
          data-variant="ghost"
          data-size="icon"
          aria-label="关闭"
        >
          ×
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

export function DialogFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("uh-dialog-footer", className)} data-slot="dialog-footer" {...rest} />;
}
