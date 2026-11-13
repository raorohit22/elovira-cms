/**
 * @file index.tsx
 * @description Authentication - Forgot Password default route redirecting to /forgot-password-cover.
 *
 * @module routes/forgot-password/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/forgot-password/")({
  component: () => <Navigate to="/forgot-password-cover" replace />,
});
