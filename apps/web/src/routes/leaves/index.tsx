/**
 * @file index.tsx
 * @description Legacy route redirect from /leaves to /hrm/leaves.
 *
 * @module routes/leaves/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/leaves/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/leaves" });
  },
});
