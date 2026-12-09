/**
 * @file index.tsx
 * @description Authentication - Email Verification Cover route orchestrator matching email-verification-cover.html.
 *
 * @module routes/email-verification-cover/index
 */

import { AuthCoverLayout } from "@/features/auth/components/AuthLayouts";
import { EmailVerificationCard } from "@/features/auth/components/EmailVerificationCard";

export default function EmailVerificationCoverPage() {
  return (
    <AuthCoverLayout>
      <EmailVerificationCard
        resetPath="/two-step-verification-cover"
        loginPath="/login-cover"
      />
    </AuthCoverLayout>
  );
}
