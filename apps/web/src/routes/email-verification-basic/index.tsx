/**
 * @file index.tsx
 * @description Authentication - Email Verification Basic route orchestrator matching email-verification-basic.html.
 *
 * @module routes/email-verification-basic/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthBasicLayout } from "@/features/auth/components/AuthLayouts";
import { EmailVerificationCard } from "@/features/auth/components/EmailVerificationCard";

export const Route = createFileRoute("/email-verification-basic/")({
  component: EmailVerificationBasicPage,
});

function EmailVerificationBasicPage() {
  return (
    <AuthBasicLayout>
      <EmailVerificationCard
        resetPath="/two-step-verification-basic"
        loginPath="/login-basic"
      />
    </AuthBasicLayout>
  );
}
