/**
 * @file index.tsx
 * @description Authentication - Login Basic route orchestrator matching login-basic.html.
 *
 * Implements:
 * - Standalone full-page centered basic card layout with decorative background graphics
 * - High-accessibility login form with validation and social SSO
 *
 * @module routes/login-basic/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { LoginBasicView } from "@/features/auth/components/LoginBasicView";

export const Route = createFileRoute("/login-basic/")({
  component: LoginBasicPage,
});

function LoginBasicPage() {
  return <LoginBasicView />;
}
