/**
 * @file index.tsx
 * @description Authentication - Email Verification Cover route orchestrator matching email-verification-cover.html.
 *
 * @module routes/email-verification-cover/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthCoverLayout } from "@/features/auth/components/AuthLayouts";
import { EmailVerificationCard } from "@/features/auth/components/EmailVerificationCard";

export const Route = createFileRoute("/email-verification-cover/")({
  component: EmailVerificationCoverPage,
});

function EmailVerificationCoverPage() {
  return (
    <AuthCoverLayout>
      <EmailVerificationCard
        resetPath="/two-step-verification-cover"
        loginPath="/login-cover"
      />
    </AuthCoverLayout>
  );
}
