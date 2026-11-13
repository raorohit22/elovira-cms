/**
 * @file index.tsx
 * @description Authentication - Reset Password default route redirecting to /reset-password-cover.
 *
 * @module routes/reset-password/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/reset-password/")({
  component: () => <Navigate to="/reset-password-cover" replace />,
});
