/**
 * @file index.tsx
 * @description Authentication - 2 Step Verification default route redirecting to /two-step-verification-cover.
 *
 * @module routes/two-step-verification/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/two-step-verification/")({
  component: () => <Navigate to="/two-step-verification-cover" replace />,
});
