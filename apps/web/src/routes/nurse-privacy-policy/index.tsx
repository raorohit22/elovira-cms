/**
 * @file index.tsx
 * @description Nurse Privacy Policy route matching nurses-privacy-policy.html.
 *
 * @module routes/nurse-privacy-policy/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NursePrivacyPolicyView } from "@/features/nurse-portal/privacy/components/NursePrivacyPolicyView";

export const Route = createFileRoute("/nurse-privacy-policy/")({
  component: NursePrivacyPolicyPage,
});

function NursePrivacyPolicyPage() {
  return <NursePrivacyPolicyView />;
}
