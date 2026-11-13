/**
 * @file index.tsx
 * @description Nurse Heart Rate Monitoring route matching heart-rate.html.
 *
 * @module routes/nurse-heart-rate/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseHeartRateView } from "@/features/nurse-portal/vitals/components/NurseHeartRateView";

export const Route = createFileRoute("/nurse-heart-rate/")({
  component: NurseHeartRatePage,
});

function NurseHeartRatePage() {
  return <NurseHeartRateView />;
}
