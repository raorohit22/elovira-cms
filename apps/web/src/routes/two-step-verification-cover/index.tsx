/**
 * @file index.tsx
 * @description Authentication - 2 Step Verification Cover route orchestrator matching two-step-verification-cover.html.
 *
 * @module routes/two-step-verification-cover/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthCoverLayout } from "@/features/auth/components/AuthLayouts";
import { TwoStepVerificationForm } from "@/features/auth/components/TwoStepVerificationForm";

export const Route = createFileRoute("/two-step-verification-cover/")({
  component: TwoStepVerificationCoverPage,
});

function TwoStepVerificationCoverPage() {
  return (
    <AuthCoverLayout>
      <TwoStepVerificationForm nextPath="/reset-password-cover" />
    </AuthCoverLayout>
  );
}
