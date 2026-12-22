import * as React from "react";
import { cn } from "../../utils/cn";
import { Label } from "../label/label";

export interface FormFieldProps extends React.ComponentProps<"div"> {
  /** Label text displayed above or beside the control. */
  label: React.ReactNode;
  /** Target control `id` wired to `<Label htmlFor>` for keyboard and screen-reader accessibility. */
  htmlFor?: string;
  /** Appends a semantic destructive asterisk marker when true. */
  required?: boolean;
  /** Supporting helper hint shown below the control when no error is present. */
  hint?: React.ReactNode;
  /** Validation error message rendered with semantic `role="alert"`. */
  error?: React.ReactNode;
  /** Label alignment layout (`vertical` stacked or `inline` side-by-side). */
  orientation?: "vertical" | "inline";
  /** Label override classes. */
  labelClassName?: string;
}

/**
 * Standardized accessible FormField wrapper binding Label, required indicator, control slot,
 * helper hint, and error message cleanly without tying to any specific form library.
 */
function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  orientation = "vertical",
  labelClassName,
  className,
  children,
  ...props
}: FormFieldProps) {
  return (
    <div
      data-slot="form-field"
      data-orientation={orientation}
      className={cn(
        orientation === "inline"
          ? "grid grid-cols-[minmax(120px,180px)_1fr] items-center gap-x-3 gap-y-1"
          : "space-y-[var(--density-field-gap,0.25rem)]",
        className
      )}
      {...props}
    >
      <Label
        htmlFor={htmlFor}
        className={cn("text-[length:var(--density-text-label,0.75rem)] font-medium text-foreground", labelClassName)}
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </Label>
      <div className={orientation === "inline" ? "min-w-0 space-y-1" : "contents"}>
        {children}
        {error ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        ) : (
          hint && <p className="text-[11px] text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  );
}

export { FormField };
