import * as React from "react";
import { cn } from "../../utils/cn";

/**
 * Tokenized loading placeholder block pulsing gently during async content hydration.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

export { Skeleton };
