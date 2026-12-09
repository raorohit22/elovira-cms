/**
 * @file index.tsx
 * @description Authentication - Register Basic route orchestrator matching register-basic.html.
 *
 * Implements:
 * - Standalone full-page centered basic card layout with decorative background graphics
 * - High-accessibility registration form with validation and social SSO
 *
 * @module routes/register-basic/index
 */

import { RegisterBasicView } from "@/features/auth/components/RegisterBasicView";

export default function RegisterBasicPage() {
  return <RegisterBasicView />;
}
