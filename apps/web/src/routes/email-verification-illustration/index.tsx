/**
 * @file index.tsx
 * @description Authentication - Email Verification Illustration route orchestrator matching email-verification-illustration.html.
 *
 * @module routes/email-verification-illustration/index
 */

import { AuthIllustrationLayout } from "@/features/auth/components/AuthLayouts";
import { EmailVerificationCard } from "@/features/auth/components/EmailVerificationCard";
import emailIllustrationImg from "@/assets/img/auth/email-verification-illustration-img.png";

export default function EmailVerificationIllustrationPage() {
  return (
    <AuthIllustrationLayout
      illustrationSrc={emailIllustrationImg}
      illustrationAlt="Email Verification"
    >
      <EmailVerificationCard
        resetPath="/two-step-verification-illustration"
        loginPath="/login-illustration"
      />
    </AuthIllustrationLayout>
  );
}
