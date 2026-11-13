/**
 * @file index.tsx
 * @description Nurse Help & Support route matching nurses-help-support.html.
 *
 * @module routes/nurse-help-support/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseHelpSupportView } from "@/features/nurse-portal/help/components/NurseHelpSupportView";

export const Route = createFileRoute("/nurse-help-support/")({
  component: NurseHelpSupportPage,
});

function NurseHelpSupportPage() {
  return <NurseHelpSupportView />;
}
