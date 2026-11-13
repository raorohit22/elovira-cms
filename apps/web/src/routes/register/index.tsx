/**
 * @file index.tsx
 * @description Authentication - Register default route redirecting to /register-cover.
 *
 * @module routes/register/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/register/")({
  component: () => <Navigate to="/register-cover" replace />,
});
