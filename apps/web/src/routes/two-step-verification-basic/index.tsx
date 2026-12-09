/**
 * @file index.tsx
 * @description Authentication - 2 Step Verification Basic route orchestrator matching two-step-verification-basic.html.
 *
 * @module routes/two-step-verification-basic/index
 */

import { AuthBasicLayout } from "@/features/auth/components/AuthLayouts";
import { TwoStepVerificationForm } from "@/features/auth/components/TwoStepVerificationForm";

export default function TwoStepVerificationBasicPage() {
  return (
    <AuthBasicLayout>
      <TwoStepVerificationForm nextPath="/reset-password-basic" />
    </AuthBasicLayout>
  );
}
