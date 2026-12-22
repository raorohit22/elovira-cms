import * as React from "react";
import { cn } from "../../utils/cn";

/**
 * Styled form text input primitive wired to semantic input, ring, and destructive design tokens.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-[var(--density-input-h,2rem)] w-full min-w-0 rounded-md border border-input bg-transparent px-[var(--density-input-px,0.625rem)] py-[var(--density-input-py,0.25rem)] text-[length:var(--density-text-body,0.8125rem)] shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-[length:var(--density-text-body,0.8125rem)] dark:bg-input/30",
        "focus-visible:border-ring focus-visible:ring-[2px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  );
}

export { Input };
