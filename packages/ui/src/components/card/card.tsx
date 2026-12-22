import * as React from "react";
import { cn } from "../../utils/cn";

/** Surface card container backed by semantic card tokens. */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-[var(--density-card-gap,0.75rem)] rounded-xl border bg-card py-[var(--density-card-p,0.875rem)] text-card-foreground shadow-sm",
        className
      )}
      {...props}
    />
  );
}

/** Top header slot inside Card supporting optional trailing action alignment. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-[var(--density-card-header-gap,0.25rem)] px-[var(--density-card-p,0.875rem)] has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-[var(--density-card-p,0.875rem)]",
        className
      )}
      {...props}
    />
  );
}

/** Primary title slot inside CardHeader. */
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  );
}

/** Muted descriptive subtitle inside CardHeader. */
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Right-aligned header action slot inside CardHeader. */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  );
}

/** Main body slot of a Card. */
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-[var(--density-card-p,0.875rem)]", className)}
      {...props}
    />
  );
}

/** Bottom footer action/metadata slot of a Card. */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-[var(--density-card-p,0.875rem)] [.border-t]:pt-[var(--density-card-p,0.875rem)]", className)}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
