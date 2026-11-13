/**
 * @file index.tsx
 * @description Authentication - 2 Step Verification Illustration route orchestrator matching two-step-verification-illustration.html.
 *
 * @module routes/two-step-verification-illustration/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { AuthIllustrationLayout } from "@/features/auth/components/AuthLayouts";
import { TwoStepVerificationForm } from "@/features/auth/components/TwoStepVerificationForm";
import twoStepIllustrationImg from "@/assets/img/auth/twostep-verification-illustration-img.png";

export const Route = createFileRoute("/two-step-verification-illustration/")({
  component: TwoStepVerificationIllustrationPage,
});

function TwoStepVerificationIllustrationPage() {
  return (
    <AuthIllustrationLayout
      illustrationSrc={twoStepIllustrationImg}
      illustrationAlt="Two Step Verification"
    >
      <TwoStepVerificationForm nextPath="/reset-password-illustration" />
    </AuthIllustrationLayout>
  );
}
