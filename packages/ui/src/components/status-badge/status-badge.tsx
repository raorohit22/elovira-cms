import {
  resolveStatusTone,
  semanticStatusClasses,
  type StatusTone,
} from "@elovira/design-tokens";
import { cn } from "../../utils/cn";
import { Badge } from "../badge/badge";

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
  /** Human-readable status text or workflow state label. */
  status: StatusVariant | string;
  /** Optional explicit semantic tone override; otherwise derived from `status`. */
  tone?: StatusTone;
  /** Renders a small circular status dot beside the label. */
  showDot?: boolean;
  /** Optional wrapper classes. */
  className?: string;
}

/**
 * Semantic token-driven status indicator badge built cleanly over `Badge`.
 */
export function StatusBadge({
  status,
  tone,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const resolvedTone = tone ?? resolveStatusTone(status);
  const { dot } = semanticStatusClasses[resolvedTone];

  return (
    <Badge
      variant={resolvedTone}
      data-slot="status-badge"
      data-tone={resolvedTone}
      className={cn("gap-1.5 px-2.5 py-0.5", className)}
    >
      {showDot && (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dot)}
          aria-hidden="true"
        />
      )}
      {status}
    </Badge>
  );
}
