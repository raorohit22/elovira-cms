/**
 * @file index.tsx
 * @description Authentication - Login default route redirecting to /login-cover.
 *
 * @module routes/login/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/login/")({
  component: () => <Navigate to="/login-cover" replace />,
});
