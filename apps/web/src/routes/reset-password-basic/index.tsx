/**
 * @file index.tsx
 * @description Authentication - Reset Password Basic route orchestrator matching reset-password-basic.html.
 *
 * @module routes/reset-password-basic/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthBasicLayout } from "@/features/auth/components/AuthLayouts";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export const Route = createFileRoute("/reset-password-basic/")({
  component: ResetPasswordBasicPage,
});

function ResetPasswordBasicPage() {
  return (
    <AuthBasicLayout>
      <ResetPasswordForm loginPath="/login-basic" />
    </AuthBasicLayout>
  );
}
