/**
 * @file index.tsx
 * @description Authentication - Register Cover route orchestrator matching register-cover.html.
 *
 * Implements:
 * - Standalone full-page split cover layout
 * - Brand narrative and doctor hero illustration
 * - High-accessibility registration form with validation and social SSO
 *
 * @module routes/register-cover/index
 */

import { RegisterCoverView } from "@/features/auth/components/RegisterCoverView";

export default function RegisterCoverPage() {
  return <RegisterCoverView />;
}
