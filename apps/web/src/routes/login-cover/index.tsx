/**
 * @file index.tsx
 * @description Authentication - Login Cover route orchestrator matching login-cover.html.
 *
 * Implements:
 * - Standalone full-page split cover layout
 * - Brand narrative and doctor hero illustration
 * - High-accessibility login form with validation and social SSO
 *
 * @module routes/login-cover/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { LoginCoverView } from "@/features/auth/components/LoginCoverView";

export const Route = createFileRoute("/login-cover/")({
  component: LoginCoverPage,
});

function LoginCoverPage() {
  return <LoginCoverView />;
}
