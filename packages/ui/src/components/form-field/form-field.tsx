import * as React from "react";
import { cn } from "../../utils/cn";
import { Label } from "../label/label";

export interface FormFieldProps extends React.ComponentProps<"div"> {
  /** Label text displayed above the control. */
  label: React.ReactNode;
  /** Target control `id` wired to `<Label htmlFor>` for keyboard and screen-reader accessibility. */
  htmlFor?: string;
  /** Appends a semantic destructive asterisk marker when true. */
  required?: boolean;
  /** Supporting helper hint shown below the control when no error is present. */
  hint?: React.ReactNode;
  /** Validation error message rendered with semantic `role="alert"`. */
  error?: React.ReactNode;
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
  labelClassName,
  className,
  children,
  ...props
}: FormFieldProps) {
  return (
    <div
      data-slot="form-field"
      className={cn("space-y-1.5", className)}
      {...props}
    >
      <Label
        htmlFor={htmlFor}
        className={cn("text-xs font-medium text-foreground", labelClassName)}
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export { FormField };
