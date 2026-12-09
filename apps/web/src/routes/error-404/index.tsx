/**
 * @file index.tsx
 * @description Error Pages - 404 Page Not Found route orchestrator matching error-404.html.
 *
 * @module routes/error-404/index
 */

import { Error404View } from "@/features/errors/components/Error404View";

export default function Error404Page() {
  return <Error404View />;
}
