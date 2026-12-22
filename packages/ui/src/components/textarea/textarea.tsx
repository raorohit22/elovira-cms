import * as React from "react";
import { cn } from "../../utils/cn";

/**
 * Auto-sizing multi-line text field primitive using semantic border and ring tokens.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-[var(--density-textarea-min-h,3.5rem)] w-full rounded-md border border-input bg-transparent px-[var(--density-input-px,0.625rem)] py-[var(--density-input-py,0.25rem)] text-[length:var(--density-text-body,0.8125rem)] shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-[length:var(--density-text-body,0.8125rem)] dark:bg-input/30 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
