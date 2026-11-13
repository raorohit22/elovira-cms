/**
 * @file index.tsx
 * @description Legacy route redirect from /payroll to /hrm/payroll.
 *
 * @module routes/payroll/index
 */

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/payroll/")({
  beforeLoad: () => {
    throw redirect({ to: "/hrm/payroll" });
  },
});
