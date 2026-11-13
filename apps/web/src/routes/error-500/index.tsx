/**
 * @file index.tsx
 * @description Error Pages - 500 Server Error route orchestrator matching error-500.html.
 *
 * @module routes/error-500/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { Error500View } from "@/features/errors/components/Error500View";

export const Route = createFileRoute("/error-500/")({
  component: Error500Page,
});

function Error500Page() {
  return <Error500View />;
}
