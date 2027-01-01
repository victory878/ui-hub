import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@ui-hub/core";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(function DialogContent({ className, children, ...rest }, ref) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="uh-dialog-overlay" data-slot="dialog-overlay" />
      <DialogPrimitive.Content ref={ref} className={cn("uh-dialog-content", className)} data-slot="dialog-content" {...rest}>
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
