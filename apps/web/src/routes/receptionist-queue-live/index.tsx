/**
 * @file index.tsx
 * @description Receptionist Live Queue route matching receptionist-queue-live.html.
 *
 * @module routes/receptionist-queue-live/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistLiveQueue } from "@/features/receptionist-portal/queue/components/ReceptionistLiveQueue";

export const Route = createFileRoute("/receptionist-queue-live/")({
  component: ReceptionistQueueLivePage,
});

function ReceptionistQueueLivePage() {
  return <ReceptionistLiveQueue />;
}
