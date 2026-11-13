/**
 * @file index.tsx
 * @description Authentication - Reset Password Illustration route orchestrator matching reset-password-illustration.html.
 *
 * @module routes/reset-password-illustration/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthIllustrationLayout } from "@/features/auth/components/AuthLayouts";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";
import resetIllustrationImg from "@/assets/img/auth/reset-illustration-img.png";

export const Route = createFileRoute("/reset-password-illustration/")({
  component: ResetPasswordIllustrationPage,
});

function ResetPasswordIllustrationPage() {
  return (
    <AuthIllustrationLayout
      illustrationSrc={resetIllustrationImg}
      illustrationAlt="Reset Password"
    >
      <ResetPasswordForm loginPath="/login-illustration" />
    </AuthIllustrationLayout>
  );
}
