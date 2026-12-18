import * as React from "react";
import { AlertTriangleIcon, Trash2Icon } from "lucide-react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import { cn } from "../../utils/cn";
import { Button } from "../button/button";

function AlertDialog(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Root>
) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

function AlertDialogTrigger(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>
) {
  return (
    <AlertDialogPrimitive.Trigger
      data-slot="alert-dialog-trigger"
      {...props}
    />
  );
}

function AlertDialogPortal(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>
) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  );
}

function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        "animate-dialog-overlay fixed inset-0 z-[1050] bg-black/50",
        className
      )}
      {...props}
    />
  );
}

function AlertDialogContent({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "animate-modal-slide fixed top-1/2 left-1/2 z-[1055] grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg outline-none sm:max-w-md",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  );
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold text-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface ConfirmDialogProps {
  /** Controls visibility of the confirmation dialog. */
  isOpen: boolean;
  /** Invoked when dialog closes or user cancels. */
  onClose: () => void;
  /** Invoked when user confirms the action. */
  onConfirm: () => void;
  /** Primary heading text. */
  title?: React.ReactNode;
  /** Supporting warning or context text. */
  description?: React.ReactNode;
  /** Label shown on confirm CTA button. */
  confirmLabel?: string;
  /** Label shown when `isLoading` is true. */
  loadingLabel?: string;
  /** Label shown on cancel button. */
  cancelLabel?: string;
  /** Visual emphasis variant for confirm action & icon container. */
  variant?: "destructive" | "default";
  /** Optional custom icon inside top circular badge. */
  icon?: React.ReactNode;
  /** Disables action buttons and renders loading copy on confirm CTA. */
  isLoading?: boolean;
  /** Optional container override classes. */
  className?: string;
}

/**
 * Accessible AlertDialog confirmation prompt supporting destructive and standard actions.
 */
function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  loadingLabel = "Processing...",
  cancelLabel = "Cancel",
  variant = "destructive",
  icon,
  isLoading = false,
  className,
}: ConfirmDialogProps) {
  const isDestructive = variant === "destructive";
  const resolvedIcon =
    icon ??
    (isDestructive ? (
      <Trash2Icon className="size-7" />
    ) : (
      <AlertTriangleIcon className="size-7" />
    ));

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isLoading) {
          onClose();
        }
      }}
    >
      <AlertDialogContent className={cn("text-center sm:max-w-sm", className)}>
        <div
          className={cn(
            "mx-auto flex size-14 items-center justify-center rounded-full",
            isDestructive
              ? "bg-danger-subtle text-danger"
              : "bg-warning-subtle text-warning"
          )}
        >
          {resolvedIcon}
        </div>
        <div className="space-y-1.5">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </div>
        <div className="mt-2 flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 px-5"
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={isDestructive ? "destructive" : "default"}
            size="sm"
            className="h-9 px-5"
            loading={isLoading}
            onClick={onConfirm}
          >
            {isLoading ? loadingLabel : confirmLabel}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  ConfirmDialog,
};
