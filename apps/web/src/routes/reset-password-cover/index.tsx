/**
 * @file index.tsx
 * @description Authentication - Reset Password Cover route orchestrator matching reset-password-cover.html.
 *
 * @module routes/reset-password-cover/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthCoverLayout } from "@/features/auth/components/AuthLayouts";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export const Route = createFileRoute("/reset-password-cover/")({
  component: ResetPasswordCoverPage,
});

function ResetPasswordCoverPage() {
  return (
    <AuthCoverLayout>
      <ResetPasswordForm loginPath="/login-cover" />
    </AuthCoverLayout>
  );
}
