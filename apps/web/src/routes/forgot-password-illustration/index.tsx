/**
 * @file index.tsx
 * @description Authentication - Forgot Password Illustration route orchestrator matching forgot-password-illustration.html.
 *
 * @module routes/forgot-password-illustration/index
 */

import { AuthIllustrationLayout } from "@/features/auth/components/AuthLayouts";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";
import forgotIllustrationImg from "@/assets/img/auth/forgot-illustration-img.png";

export default function ForgotPasswordIllustrationPage() {
  return (
    <AuthIllustrationLayout
      illustrationSrc={forgotIllustrationImg}
      illustrationAlt="Forgot Password"
    >
      <ForgotPasswordForm
        loginPath="/login-illustration"
        nextPath="/email-verification-illustration"
      />
    </AuthIllustrationLayout>
  );
}
