/**
 * @file index.tsx
 * @description Nurse Live Queue route matching nurses-queue-live.html.
 *
 * @module routes/nurse-queue-live/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseLiveQueue } from "@/features/nurse-portal/queue/components/NurseLiveQueue";

export const Route = createFileRoute("/nurse-queue-live/")({
  component: NurseLiveQueuePage,
});

function NurseLiveQueuePage() {
  return <NurseLiveQueue />;
}
