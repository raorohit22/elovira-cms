import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2Icon } from "lucide-react";
import { cn } from "../../utils/cn";

const spinnerVariants = cva("animate-spin text-primary shrink-0", {
  variants: {
    size: {
      xs: "size-3.5",
      sm: "size-4",
      md: "size-6",
      lg: "size-8",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export interface SpinnerProps
  extends React.ComponentProps<"svg">,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

/**
 * Accessible animated progress indicator spinner.
 */
function Spinner({ className, size, label = "Loading", ...props }: SpinnerProps) {
  return (
    <Loader2Icon
      role="status"
      aria-label={label}
      data-slot="spinner"
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    />
  );
}

export interface LoadingStateProps extends React.ComponentProps<"div"> {
  label?: string;
  size?: VariantProps<typeof spinnerVariants>["size"];
}

/**
 * Standardized centered inline loading block for tables, cards, and data panels.
 */
function LoadingState({
  label = "Loading...",
  size = "sm",
  className,
  ...props
}: LoadingStateProps) {
  return (
    <div
      data-slot="loading-state"
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground",
        className
      )}
      {...props}
    >
      <Spinner size={size} label={label} />
      <span>{label}</span>
    </div>
  );
}

export { Spinner, LoadingState };
