/**
 * @file index.tsx
 * @description Legacy route redirect from /holidays to /hrm/holidays.
 *
 * @module routes/holidays/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/holidays/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/holidays" });
  },
});
