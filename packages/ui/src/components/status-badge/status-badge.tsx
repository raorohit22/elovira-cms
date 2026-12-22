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
  /** Optional explicit human label overriding formatted status text. */
  label?: string;
  /** Optional explicit semantic tone override; otherwise derived from `status`. */
  tone?: StatusTone;
  /** Renders a small circular status dot beside the label. */
  showDot?: boolean;
  /** Optional wrapper classes. */
  className?: string;
}

const UPPERCASE_STATUS_TOKENS = new Set(["IP", "MFA", "OTP", "ID", "API", "PDF", "CSV", "HTML", "SMS"]);

/** Converts raw machine tokens (`COMPLETED`, `PENDING_REVIEW`, `investigating`) into clean Title Case. */
function formatStatusBadgeLabel(rawStatus: string): string {
  const trimmed = rawStatus.trim();
  if (!trimmed) return "";

  const isMachineToken =
    trimmed.includes("_") ||
    trimmed.includes(":") ||
    trimmed === trimmed.toLowerCase() ||
    trimmed === trimmed.toUpperCase();

  if (!isMachineToken) {
    return trimmed;
  }

  return trimmed
    .replace(/[:._]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (UPPERCASE_STATUS_TOKENS.has(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/**
 * Semantic token-driven status indicator badge built cleanly over `Badge`.
 */
export function StatusBadge({
  status,
  label,
  tone,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const resolvedTone = tone ?? resolveStatusTone(status);
  const { dot } = semanticStatusClasses[resolvedTone];
  const displayLabel = label ?? formatStatusBadgeLabel(String(status));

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
      {displayLabel}
    </Badge>
  );
}
