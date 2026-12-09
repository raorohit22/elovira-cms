/**
 * @file index.tsx
 * @description Nurse Heart Rate Monitoring route matching heart-rate.html.
 *
 * @module routes/nurse-heart-rate/index
 */

import { NurseHeartRateView } from "@/features/nurse-portal/vitals/components/NurseHeartRateView";

export default function NurseHeartRatePage() {
  return <NurseHeartRateView />;
}
