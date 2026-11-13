/**
 * @file index.tsx
 * @description Legacy route redirect from /leave-type to /hrm/leaves/types.
 *
 * @module routes/leave-type/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/leave-type/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/leaves/types" });
  },
});
