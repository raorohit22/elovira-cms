/**
 * @file index.tsx
 * @description Pharmacist messages route matching pharmacist-messages.html.
 *
 * @module routes/pharmacist-messages/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PharmacistMessagesView } from "@/features/pharmacist-portal/messages/components/PharmacistMessagesView";

export const Route = createFileRoute("/pharmacist-messages/")({
  component: PharmacistMessagesPage,
});

function PharmacistMessagesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Messages" />
      <PharmacistMessagesView />
    </div>
  );
}
