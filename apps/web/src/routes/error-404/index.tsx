/**
 * @file index.tsx
 * @description Error Pages - 404 Page Not Found route orchestrator matching error-404.html.
 *
 * @module routes/error-404/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { Error404View } from "@/features/errors/components/Error404View";

export const Route = createFileRoute("/error-404/")({
  component: Error404Page,
});

function Error404Page() {
  return <Error404View />;
}
