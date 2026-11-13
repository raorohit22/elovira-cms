/**
 * @file index.tsx
 * @description Legacy route redirect from /attendance to /hrm/attendance.
 *
 * @module routes/attendance/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/attendance/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/attendance" });
  },
});
