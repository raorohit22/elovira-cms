/**
 * @fileoverview Density-Aware Form Section, Multi-Column Grid & Sticky Action Bar Primitives
 * @module @elovira/ui/form-layout
 */

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export interface FormSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Section heading shown at the top of the group. */
  title: React.ReactNode;
  /** Optional muted subtitle for secondary clinical or operational instructions. */
  description?: React.ReactNode;
  /** Optional right-aligned header control or status pill. */
  badge?: React.ReactNode;
  /** Enables collapsing advanced or infrequent form groups cleanly. */
  collapsible?: boolean;
  /** Initial expanded state when `collapsible` is true. */
  defaultOpen?: boolean;
}

/**
 * Compact bordered form grouping primitive obeying global density CSS tokens.
 */
export function FormSection({
  title,
  description,
  badge,
  collapsible = false,
  defaultOpen = true,
  className,
  children,
  ...props
}: FormSectionProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <section
      data-slot="form-section"
      data-open={open ? "true" : "false"}
      className={cn(
        "rounded-lg border border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-[var(--density-card-p,0.875rem)] py-[calc(var(--density-card-p,0.875rem)*0.75)]",
          open && "border-b border-border/70"
        )}
      >
        {collapsible ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="flex flex-1 items-center gap-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
                !open && "-rotate-90"
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[length:var(--density-text-body,0.8125rem)] font-semibold leading-tight text-foreground">
                {title}
              </div>
              {description && (
                <p className="mt-0.5 text-[length:var(--density-text-label,0.75rem)] text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </button>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="text-[length:var(--density-text-body,0.8125rem)] font-semibold leading-tight text-foreground">
              {title}
            </div>
            {description && (
              <p className="mt-0.5 text-[length:var(--density-text-label,0.75rem)] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}
        {badge && <div className="shrink-0">{badge}</div>}
      </div>
      {open && (
        <div className="p-[var(--density-card-p,0.875rem)]">{children}</div>
      )}
    </section>
  );
}

const GRID_COL_CLASSES: Record<1 | 2 | 3 | 4, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export interface FormGridProps extends React.ComponentProps<"div"> {
  columns?: 1 | 2 | 3 | 4;
}

/** Multi-column form layout grid wired to global `--density-form-gap`. */
export function FormGrid({ columns = 2, className, ...props }: FormGridProps) {
  return (
    <div
      data-slot="form-grid"
      className={cn(
        "grid gap-[var(--density-form-gap,0.75rem)]",
        GRID_COL_CLASSES[columns],
        className
      )}
      {...props}
    />
  );
}

export interface StickyFormFooterProps extends React.ComponentProps<"div"> {
  /** Optional status or dirty-state indicator anchored on the left side. */
  statusText?: React.ReactNode;
}

/** Sticky bottom action bar keeping submit/cancel actions visible on dense scrolling forms. */
export function StickyFormFooter({
  statusText,
  className,
  children,
  ...props
}: StickyFormFooterProps) {
  return (
    <div
      data-slot="sticky-form-footer"
      className={cn(
        "sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-2 rounded-b-lg border-t border-border bg-card/95 px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)] backdrop-blur-sm",
        className
      )}
      {...props}
    >
      <div className="text-[length:var(--density-text-label,0.75rem)] text-muted-foreground">
        {statusText}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}
