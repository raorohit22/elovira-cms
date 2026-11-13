/**
 * @file index.tsx
 * @description Legacy route redirect from /designation to /hrm/designation.
 *
 * @module routes/designation/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/designation/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/designation" });
  },
});
