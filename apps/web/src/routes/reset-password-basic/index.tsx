/**
 * @file index.tsx
 * @description Authentication - Reset Password Basic route orchestrator matching reset-password-basic.html.
 *
 * @module routes/reset-password-basic/index
 */

import { AuthBasicLayout } from "@/features/auth/components/AuthLayouts";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordBasicPage() {
  return (
    <AuthBasicLayout>
      <ResetPasswordForm loginPath="/login-basic" />
    </AuthBasicLayout>
  );
}
