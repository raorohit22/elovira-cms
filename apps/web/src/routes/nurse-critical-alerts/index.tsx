/**
 * @file index.tsx
 * @description Nurse Critical Alerts route matching critical-alerts.html.
 *
 * @module routes/nurse-critical-alerts/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NurseCriticalAlertsView } from "@/features/nurse-portal/critical-alerts/components/NurseCriticalAlertsView";

export const Route = createFileRoute("/nurse-critical-alerts/")({
  component: NurseCriticalAlertsPage,
});

function NurseCriticalAlertsPage() {
  return <NurseCriticalAlertsView />;
}
