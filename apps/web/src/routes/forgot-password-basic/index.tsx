/**
 * @file index.tsx
 * @description Authentication - Forgot Password Basic route orchestrator matching forgot-password-basic.html.
 *
 * @module routes/forgot-password-basic/index
 */

import { AuthBasicLayout } from "@/features/auth/components/AuthLayouts";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordBasicPage() {
  return (
    <AuthBasicLayout>
      <ForgotPasswordForm
        loginPath="/login-basic"
        nextPath="/email-verification-basic"
      />
    </AuthBasicLayout>
  );
}
