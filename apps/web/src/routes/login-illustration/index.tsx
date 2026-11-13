/**
 * @file index.tsx
 * @description Authentication - Login Illustration route orchestrator matching login-illustration.html.
 *
 * Implements:
 * - Standalone full-page split illustration layout
 * - Medical illustration banner on soft backdrop
 * - High-accessibility login form with validation and social SSO
 *
 * @module routes/login-illustration/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { LoginIllustrationView } from "@/features/auth/components/LoginIllustrationView";

export const Route = createFileRoute("/login-illustration/")({
  component: LoginIllustrationPage,
});

function LoginIllustrationPage() {
  return <LoginIllustrationView />;
}
