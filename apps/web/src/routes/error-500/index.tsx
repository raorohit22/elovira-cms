/**
 * @file index.tsx
 * @description Error Pages - 500 Server Error route orchestrator matching error-500.html.
 *
 * @module routes/error-500/index
 */

import { Error500View } from "@/features/errors/components/Error500View";

export default function Error500Page() {
  return <Error500View />;
}
