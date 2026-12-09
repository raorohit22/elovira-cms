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

import { LoginBasicView } from "@/features/auth/components/LoginBasicView";

export default function LoginBasicPage() {
  return <LoginBasicView />;
}
