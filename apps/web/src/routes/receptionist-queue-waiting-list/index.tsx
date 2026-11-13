/**
 * @file index.tsx
 * @description Receptionist Waiting List route matching receptionist-queue-waiting-list.html.
 *
 * @module routes/receptionist-queue-waiting-list/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistWaitingList } from "@/features/receptionist-portal/queue/components/ReceptionistWaitingList";

export const Route = createFileRoute("/receptionist-queue-waiting-list/")({
  component: ReceptionistQueueWaitingListPage,
});

function ReceptionistQueueWaitingListPage() {
  return <ReceptionistWaitingList />;
}
