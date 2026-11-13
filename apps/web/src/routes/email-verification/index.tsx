/**
 * @file index.tsx
 * @description Authentication - Email Verification default route redirecting to /email-verification-cover.
 *
 * @module routes/email-verification/index
 */

import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/email-verification/")({
  component: () => <Navigate to="/email-verification-cover" replace />,
});
