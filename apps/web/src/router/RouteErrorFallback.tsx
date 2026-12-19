import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@elovira/ui";
import { isStaleChunkError } from "./chunk-recovery";

/**
 * Root router error boundary handling unhandled chunk failures and route errors gracefully.
 */
export function RouteErrorFallback() {
  const error = useRouteError();
  let message = "An unexpected navigation error occurred while loading this page.";

  if (isStaleChunkError(error)) {
    message = "A newer build of Elovira is available. Reload this page to load the updated view.";
  } else if (isRouteErrorResponse(error)) {
    message = error.statusText || `HTTP ${error.status}`;
  } else if (error instanceof Error && error.message) {
    message = error.message;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6 text-foreground">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-subtle text-danger">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="mb-2 text-lg font-semibold text-foreground">
          Unable to Load View
        </h2>
        <p className="mb-6 text-sm text-muted-foreground">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="h-4 w-4" />
            Reload Page
          </Button>
          <Button asChild>
            <Link to="/">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
