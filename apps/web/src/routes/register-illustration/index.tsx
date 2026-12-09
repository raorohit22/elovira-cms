/**
 * @file index.tsx
 * @description Authentication - Register Illustration route orchestrator matching register-illustration.html.
 *
 * Implements:
 * - Standalone full-page split illustration layout
 * - Medical illustration banner on soft backdrop
 * - High-accessibility registration form with validation and social SSO
 *
 * @module routes/register-illustration/index
 */

import { RegisterIllustrationView } from "@/features/auth/components/RegisterIllustrationView";

export default function RegisterIllustrationPage() {
  return <RegisterIllustrationView />;
}
