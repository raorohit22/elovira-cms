import * as React from "react";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "../../utils/cn";

/** Supported width/layout presets for the shared Modal primitive. */
export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

const CENTERED_MODAL_BASE =
  "animate-modal-slide fixed top-1/2 left-1/2 z-[1055] flex w-[calc(100%-2rem)] flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-lg outline-none";

const MODAL_SIZE_CLASS_MAP: Record<ModalSize, string> = {
  // Unprefixed max-w guarantees Tailwind className overrides (e.g. max-w-3xl) merge cleanly.
  sm: `${CENTERED_MODAL_BASE} max-h-[90vh] max-w-[500px]`,
  md: `${CENTERED_MODAL_BASE} max-h-[90vh] max-w-[680px]`,
  lg: `${CENTERED_MODAL_BASE} max-h-[92vh] max-w-[960px]`,
  xl: `${CENTERED_MODAL_BASE} max-h-[94vh] max-w-[1280px]`,
  // Full-screen workspace avoids animate-modal-slide's translate(-50%, -50%) shift.
  full: "animate-dialog-overlay fixed inset-0 top-0 left-0 z-[1055] flex h-dvh w-screen max-w-none max-h-none translate-x-0 translate-y-0 flex-col overflow-hidden rounded-none border-0 bg-card text-card-foreground shadow-none outline-none",
};

/** Resolves the DialogContent class list for a given Modal size preset and optional override. */
export function getModalContentClasses(size: ModalSize = "sm", className?: string): string {
  return cn(MODAL_SIZE_CLASS_MAP[size], className);
}

export interface ModalProps {
  /** Optional header title; renders a screen-reader fallback title when omitted. */
  title?: React.ReactNode;
  /** Controlled visibility flag. */
  isOpen: boolean;
  /** Callback invoked with `false` when the modal requests dismissal. */
  onClose: (isOpen: boolean) => void;
  /** Modal body contents. */
  children: React.ReactNode;
  /** Preset dialog geometry (`full` renders a complete viewport workspace). */
  size?: ModalSize;
  /** Additional classes applied to the modal surface container. */
  className?: string;
  /** Additional classes applied to the modal header row. */
  headerClassName?: string;
  /** Additional classes applied to the modal title heading. */
  titleClassName?: string;
  /** Additional classes applied to the scrollable body container. */
  bodyClassName?: string;
  /** Whether to show the top-right dismiss icon when a header is displayed. */
  showCloseIcon?: boolean;
}

/**
 * Composed accessible Modal facade backed by Radix DialogPrimitive.
 * Preserves legacy `isOpen`/`onClose` ergonomics while providing focus trapping,
 * ARIA modal labeling, Escape dismissal, and semantic surface tokens.
 */
export function Modal({
  title,
  isOpen,
  onClose,
  children,
  size = "sm",
  className,
  headerClassName,
  titleClassName,
  bodyClassName,
  showCloseIcon = true,
}: ModalProps) {
  const isLightTitle =
    typeof titleClassName === "string" && titleClassName.includes("text-white");

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        onClose(false);
      }
    },
    [onClose]
  );

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal data-slot="modal-portal">
        <DialogPrimitive.Overlay
          data-slot="modal-overlay"
          className="animate-dialog-overlay fixed inset-0 z-[1050] bg-black/50"
        />
        <DialogPrimitive.Content
          data-slot="modal-content"
          data-modal-size={size}
          className={getModalContentClasses(size, className)}
        >
          {title ? (
            <div
              data-slot="modal-header"
              className={cn(
                "flex shrink-0 items-center justify-between border-b border-border",
                size === "full"
                  ? "px-[var(--density-modal-p,1.25rem)] py-3"
                  : "px-[var(--density-modal-p,1rem)] py-2.5",
                headerClassName
              )}
            >
              <DialogPrimitive.Title
                data-slot="modal-title"
                className={cn(
                  "m-0 text-[1.125rem] leading-none font-medium",
                  titleClassName
                )}
              >
                {title}
              </DialogPrimitive.Title>
              {showCloseIcon && (
                <DialogPrimitive.Close
                  type="button"
                  data-slot="modal-close"
                  aria-label="Close"
                  className={cn(
                    "rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none",
                    isLightTitle
                      ? "text-white"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <XIcon className="h-5 w-5" />
                </DialogPrimitive.Close>
              )}
            </div>
          ) : (
            <DialogPrimitive.Title className="sr-only">
              Dialog
            </DialogPrimitive.Title>
          )}
          <DialogPrimitive.Description className="sr-only">
            Interactive dialog window
          </DialogPrimitive.Description>
          <div
            data-slot="modal-body"
            className={cn("relative min-h-0 flex-auto overflow-y-auto p-[var(--density-modal-p,1rem)]", bodyClassName)}
          >
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
