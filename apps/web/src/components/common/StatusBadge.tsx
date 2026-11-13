import React from "react";
import { cn } from "@/lib/utils";

export type StatusVariant =
  | "Completed"
  | "Pending"
  | "Onhold"
  | "Inprogress"
  | "Paid"
  | "Unpaid"
  | "Partially Paid"
  | "Active"
  | "Inactive";

export interface StatusBadgeProps {
  /** The status string to display */
  status: StatusVariant | string;
  /** Whether to show a circular dot indicator */
  showDot?: boolean;
  /** Optional custom class name */
  className?: string;
}

/**
 * StatusBadge Component
 *
 * Enterprise reusable badge for entities across invoices, contacts, payments, and todos.
 * Provides consistent color coding and light/dark mode support according to theme design tokens.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showDot = true,
  className,
}) => {
  const getVariantStyles = (statusVal: string) => {
    switch (statusVal.toLowerCase()) {
      case "completed":
      case "paid":
      case "active":
        return {
          container:
            "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
          dot: "bg-emerald-500",
        };
      case "pending":
        return {
          container:
            "bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20",
          dot: "bg-sky-500",
        };
      case "onhold":
      case "unpaid":
      case "inactive":
        return {
          container:
            "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
          dot: "bg-rose-500",
        };
      case "inprogress":
      case "partially paid":
        return {
          container:
            "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
          dot: "bg-slate-500",
        };
      default:
        return {
          container:
            "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
          dot: "bg-slate-400",
        };
    }
  };

  const { container, dot } = getVariantStyles(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
        container,
        className
      )}
    >
      {showDot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", dot)}
          aria-hidden="true"
        />
      )}
      {status}
    </span>
  );
};
