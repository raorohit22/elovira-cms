/**
 * @file index.tsx
 * @description Authentication - Forgot Password Cover route orchestrator matching forgot-password-cover.html.
 *
 * @module routes/forgot-password-cover/index
 */

import { AuthCoverLayout } from "@/features/auth/components/AuthLayouts";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordCoverPage() {
  return (
    <AuthCoverLayout>
      <ForgotPasswordForm
        loginPath="/login-cover"
        nextPath="/email-verification-cover"
      />
    </AuthCoverLayout>
  );
}
