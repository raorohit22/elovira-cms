/**
 * @file index.tsx
 * @description Receptionist Messages route matching receptionist-messages.html.
 *
 * @module routes/receptionist-messages/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistMessagesView } from "@/features/receptionist-portal/messages/components/ReceptionistMessagesView";

export const Route = createFileRoute("/receptionist-messages/")({
  component: ReceptionistMessagesPage,
});

function ReceptionistMessagesPage() {
  return <ReceptionistMessagesView />;
}
